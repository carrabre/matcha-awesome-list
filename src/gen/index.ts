import { readFileSync, writeFileSync } from "fs";
import { execSync } from "child_process";
import { eq, isNull, isNotNull } from "drizzle-orm";
import { db, tags, resources, tagResources } from "../db/index.js";

function getRepoSlug(): string {
  try {
    const remote = execSync("git remote get-url origin", { encoding: "utf-8" }).trim();
    const match = remote.match(/github\.com[:/](.+?)(?:\.git)?$/);
    return match ? match[1] : "username/awesome-matcha";
  } catch {
    return "username/awesome-matcha";
  }
}

type Tag = typeof tags.$inferSelect;
type Resource = typeof resources.$inferSelect;

interface TreeNode {
  tag: Tag;
  children: TreeNode[];
  resources: Resource[];
}

function buildTree(parentId: string | null): TreeNode[] {
  const condition = parentId === null ? isNull(tags.parentId) : eq(tags.parentId, parentId);
  const childTags = db.select().from(tags).where(condition).all()
    .sort((a, b) => a.label.localeCompare(b.label));

  return childTags.map((tag) => {
    const tagResourceLinks = db
      .select({ resource: resources })
      .from(tagResources)
      .innerJoin(resources, eq(tagResources.resourceId, resources.id))
      .where(eq(tagResources.tagId, tag.id))
      .all();

    return {
      tag,
      children: buildTree(tag.id),
      resources: tagResourceLinks.map((r) => r.resource)
        .sort((a, b) => a.label.localeCompare(b.label)),
    };
  });
}

function generateToc(nodes: TreeNode[], depth = 0): string {
  return nodes
    .map((node) => {
      const indent = "  ".repeat(depth);
      const line = `${indent}- [${node.tag.label}](#${node.tag.slug})`;
      const childToc = generateToc(node.children, depth + 1);
      return childToc ? `${line}\n${childToc}` : line;
    })
    .join("\n");
}

function generateLegend(): string {
  const iconTags = db.select().from(tags).where(isNotNull(tags.icon)).all();
  if (iconTags.length === 0) return "";
  const rows = iconTags.map((t) => `| ${t.icon} | ${t.label} |`).join("\n");
  return `| Icon | Meaning |\n|:----:|---------|\n${rows}`;
}

function getResourceIcons(resourceId: string): string[] {
  const resourceTags = db
    .select({ icon: tags.icon })
    .from(tagResources)
    .innerJoin(tags, eq(tagResources.tagId, tags.id))
    .where(eq(tagResources.resourceId, resourceId))
    .all();
  return resourceTags.map((t) => t.icon).filter((icon): icon is string => icon !== null);
}

function renderContent(nodes: TreeNode[], depth = 2): string {
  return nodes
    .map((node) => {
      const heading = "#".repeat(depth);
      const lines = [`${heading} ${node.tag.label}`];

      if (node.tag.description) {
        lines.push("", node.tag.description);
      }

      if (node.resources.length > 0) {
        lines.push("");
        node.resources.forEach((r) => {
          const icons = getResourceIcons(r.id);
          const iconStr = icons.length > 0 ? ` ${icons.join(" ")}` : "";
          const desc = r.description ? ` - ${r.description}` : "";
          lines.push(`- [${r.label}](${r.url})${iconStr}${desc}`);
        });
      }

      const childContent = renderContent(node.children, depth + 1);
      if (childContent) {
        lines.push("", childContent);
      }

      return lines.join("\n");
    })
    .join("\n\n");
}

function main() {
  const tree = buildTree(null);
  const toc = generateToc(tree);
  const legend = generateLegend();
  const content = renderContent(tree);
  const repo = getRepoSlug();
  const count = db.select().from(resources).all().length;

  const template = readFileSync(new URL("template.md", import.meta.url), "utf-8");
  const readme = template
    .replace(/\{\{REPO\}\}/g, repo)
    .replace(/\{\{COUNT\}\}/g, String(count))
    .replace("{{TOC}}", toc)
    .replace("{{LEGEND}}", legend)
    .replace("{{RESOURCES}}", content);

  writeFileSync("README.md", readme);
  console.log(`README.md generated (repo: ${repo}, ${count} resources)`);
}

main();
