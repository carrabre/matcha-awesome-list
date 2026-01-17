import { db } from "../db/index.js";
import { resources, tags, tagResources } from "../db/schema.js";
import { eq, and } from "drizzle-orm";

const learningTagId = "d652b91c-d743-4c56-8ed5-fd152d73cc0e";
const articlesTagId = "c230473d-ac86-45f8-9f34-1efd7555479b";
const videosTagId = "e69430b9-c84d-416f-ad7a-e55483a8d91a";
const booksTagId = "674c0943-6579-4a3d-bc5b-13edf824fbdc";

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function addResource(label: string, url: string, description: string | null, tagId: string) {
  const slug = slugify(label);

  // Check if resource already exists by URL
  const existing = db.select().from(resources).where(eq(resources.url, url)).get();

  if (existing) {
    console.log(`Skipping duplicate: ${label}`);

    // Check if it's linked to the tag
    const linkExists = db
      .select()
      .from(tagResources)
      .where(and(eq(tagResources.resourceId, existing.id), eq(tagResources.tagId, tagId)))
      .get();

    if (!linkExists) {
      db.insert(tagResources).values({
        tagId,
        resourceId: existing.id,
      }).run();
      console.log(`Linked existing resource to tag: ${label}`);
    }
    return;
  }

  // Insert new resource
  const result = db.insert(resources).values({
    slug,
    label,
    description,
    url,
  }).returning().get();

  // Link to tag
  db.insert(tagResources).values({
    tagId,
    resourceId: result.id,
  }).run();

  console.log(`Added: ${label}`);
}

async function main() {
  console.log("Seeding Learning category resources...\n");

  // Articles
  console.log("Adding Articles...");
  await addResource(
    "Perfect Daily Grind Matcha",
    "https://perfectdailygrind.com/tag/matcha/",
    "Coffee and tea publication with matcha articles",
    articlesTagId
  );

  await addResource(
    "T Ching Matcha Articles",
    "https://www.tching.com/tag/matcha/",
    "Tea culture and education articles",
    articlesTagId
  );

  await addResource(
    "World of Tea Matcha",
    "https://worldoftea.org/what-is-matcha/",
    "Comprehensive matcha guide",
    articlesTagId
  );

  await addResource(
    "My Japanese Green Tea",
    "https://www.myjapanesegreentea.com/matcha",
    "Japanese green tea education",
    articlesTagId
  );

  // Videos
  console.log("\nAdding Videos...");
  await addResource(
    "Naoki Matcha",
    "https://www.youtube.com/@naokimatcha",
    "Matcha preparation guides",
    videosTagId
  );

  await addResource(
    "Tyas Sōsen",
    "https://www.youtube.com/@TyasSosen",
    "Tea ceremony and matcha",
    videosTagId
  );

  await addResource(
    "Yunomi",
    "https://www.youtube.com/@YunomiJapan",
    "Japanese tea education",
    videosTagId
  );

  // Books
  console.log("\nAdding Books...");
  await addResource(
    "The Japanese Tea Garden",
    "https://www.amazon.com/dp/1611720419",
    "Tea culture and gardens",
    booksTagId
  );

  await addResource(
    "Cha-No-Yu",
    "https://www.amazon.com/dp/0804834075",
    "Tea ceremony classic by Sadler",
    booksTagId
  );

  console.log("\n✓ Learning category seeding complete!");
}

main();
