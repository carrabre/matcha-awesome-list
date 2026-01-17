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
