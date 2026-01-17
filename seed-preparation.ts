import { db } from "./db/index.js";
import { tags, resources, tagResources } from "./db/schema.js";
import { eq } from "drizzle-orm";

// Get Traditional and Modern tag IDs
const traditional = db.select().from(tags).where(eq(tags.slug, "traditional")).get();
const modern = db.select().from(tags).where(eq(tags.slug, "modern")).get();

if (!traditional || !modern) {
  throw new Error("Traditional or Modern subcategory not found");
}

// Traditional preparation resources
const traditionalResources = [
  {
    slug: "omotesenke",
    label: "Omotesenke",
    description: "Another major tea ceremony school",
    url: "https://www.omotesenke.jp",
  },
  {
    slug: "ippodo-matcha-howto",
    label: "How to Make Matcha (Ippodo)",
    description: "Traditional preparation guide",
    url: "https://ippodo-tea.co.jp/en/tea/matcha/howto",
  },
  {
    slug: "japanese-tea-ceremony-basics",
    label: "Japanese Tea Ceremony Basics",
    description: "Cultural overview",
    url: "https://www.japan-guide.com/e/e2096.html",
  },
  {
    slug: "koicha-vs-usucha",
    label: "Koicha vs Usucha",
    description: "Thick vs thin matcha",
    url: "https://www.teavivre.com/info/koicha-vs-usucha.html",
  },
];

// Modern preparation resources
const modernResources = [
  {
    slug: "matcha-latte-recipe",
    label: "Matcha Latte Recipe",
    description: "Popular latte guide",
    url: "https://minimalistbaker.com/how-to-make-a-matcha-latte/",
  },
  {
    slug: "matcha-smoothie-recipes",
    label: "Matcha Smoothie Recipes",
    description: "Smoothie variations",
    url: "https://www.loveandlemons.com/matcha-smoothie/",
  },
  {
    slug: "matcha-desserts",
    label: "Matcha Desserts",
    description: "Japanese desserts",
    url: "https://www.chopstickchronicles.com/category/matcha-recipes/",
  },
  {
    slug: "iced-matcha",
    label: "Iced Matcha",
    description: "Cold matcha drinks",
    url: "https://pickuplines.com/iced-matcha-latte/",
  },
  {
    slug: "matcha-baking",
    label: "Matcha Baking",
    description: "Baking with matcha",
    url: "https://www.kingarthurbaking.com/recipes/matcha",
  },
];

// Insert traditional resources
console.log("Adding traditional preparation resources...");
for (const resourceData of traditionalResources) {
  const resource = db.insert(resources).values(resourceData).returning().get();
  db.insert(tagResources).values({
    tagId: traditional.id,
    resourceId: resource.id,
  }).run();
  console.log(`✓ Added: ${resource.label}`);
}

// Insert modern resources
console.log("\nAdding modern preparation resources...");
for (const resourceData of modernResources) {
  const resource = db.insert(resources).values(resourceData).returning().get();
  db.insert(tagResources).values({
    tagId: modern.id,
    resourceId: resource.id,
  }).run();
  console.log(`✓ Added: ${resource.label}`);
}

console.log("\n✅ Preparation category expanded successfully!");
