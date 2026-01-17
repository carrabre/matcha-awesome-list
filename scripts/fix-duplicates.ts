import { db } from "../db/index.js";
import { resources, tagResources } from "../db/schema.js";
import { eq } from "drizzle-orm";

// Duplicates to remove (keeping the better URL)
const slugsToRemove = [
  "encha-brand",      // keep encha (encha.com/)
  "golde-brand",      // keep golde (golde.co - main site)
  "kettl-1",          // keep kettl (kettl.co)
  "matchaful-1",      // keep matchaful (matchaful.com)
  "sazen-tea-1",      // keep sazen-tea (sazentea.com)
  "teapristine",      // keep tea-pristine (teapristine.com/)
];

console.log("Removing duplicate entries...");

for (const slug of slugsToRemove) {
  const resource = db.select().from(resources).where(eq(resources.slug, slug)).get();
  if (resource) {
    // Delete tag links first
    db.delete(tagResources).where(eq(tagResources.resourceId, resource.id)).run();
    // Delete resource
    db.delete(resources).where(eq(resources.slug, slug)).run();
    console.log(`  🗑️  Removed: ${slug} (${resource.url})`);
  }
}

console.log("\nDone!");
