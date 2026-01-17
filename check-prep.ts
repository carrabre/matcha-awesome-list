import { db } from "./db/index.js";
import { tags, resources, tagResources } from "./db/schema.js";
import { eq } from "drizzle-orm";

// Find Preparation tag
const prep = db.select().from(tags).where(eq(tags.slug, "preparation")).get();
console.log("Preparation tag:", prep);

if (prep) {
  // Find children of Preparation
  const children = db.select().from(tags).where(eq(tags.parentId, prep.id)).all();
  console.log("\nSubcategories:", children);

  // Find resources for each subcategory
  for (const child of children) {
    const resourceLinks = db
      .select({ resource: resources })
      .from(tagResources)
      .innerJoin(resources, eq(tagResources.resourceId, resources.id))
      .where(eq(tagResources.tagId, child.id))
      .all();

    console.log(`\n${child.label} resources:`, resourceLinks.map(r => r.resource.label));
  }
}
