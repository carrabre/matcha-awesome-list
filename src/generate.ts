import { readFileSync, writeFileSync } from "fs";
import { eq, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { tags, resources, tagResources } from "../db/schema.js";

type Tag = typeof tags.$inferSelect;
type Resource = typeof resources.$inferSelect;

interface TreeNode {
  tag: Tag;
  children: TreeNode[];
  resources: Resource[];
}

function buildTree(parentId: string | null): TreeNode[] {
  const condition = parentId === null ? isNull(tags.parentId) : eq(tags.parentId, parentId);
  const childTags = db.select().from(tags).where(condition).all();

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
      resources: tagResourceLinks.map((r) => r.resource),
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
          const desc = r.description ? ` - ${r.description}` : "";
          lines.push(`- [${r.label}](${r.url})${desc}`);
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
  const content = renderContent(tree);

  const template = readFileSync("template.md", "utf-8");
  const readme = template
    .replace("{{TOC}}", toc)
    .replace("{{RESOURCES}}", content);

  writeFileSync("README.md", readme);
  console.log("README.md generated");
}

main();
