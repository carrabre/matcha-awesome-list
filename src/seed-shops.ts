import { eq, or, inArray } from "drizzle-orm";
import { db } from "../db/index.js";
import { tags, resources, tagResources } from "../db/schema.js";

async function main() {
  console.log("Starting shop hierarchy update...");

  // Find shop-related tag IDs
  const shopTags = db
    .select()
    .from(tags)
    .where(or(eq(tags.slug, "shops"), eq(tags.slug, "online"), eq(tags.slug, "physical")))
    .all();

  const shopTagIds = shopTags.map((t) => t.id);

  if (shopTagIds.length === 0) {
    console.log("No shop tags found to delete");
  } else {
    console.log(`Found ${shopTagIds.length} shop tags to delete`);

    // Get all resources linked to shop tags
    const shopResourceLinks = db
      .select()
      .from(tagResources)
      .where(inArray(tagResources.tagId, shopTagIds))
      .all();

    const shopResourceIds = shopResourceLinks.map((tr) => tr.resourceId);

    // Delete tag_resources links for shop tags only
    if (shopTagIds.length > 0) {
      db.delete(tagResources).where(inArray(tagResources.tagId, shopTagIds)).run();
      console.log(`Deleted tag-resource links for shop tags`);
    }

    // For each resource, check if it's still linked to other tags
    // Only delete resources that are ONLY linked to shop tags
    if (shopResourceIds.length > 0) {
      for (const resourceId of shopResourceIds) {
        const remainingLinks = db
          .select()
          .from(tagResources)
          .where(eq(tagResources.resourceId, resourceId))
          .all();

        if (remainingLinks.length === 0) {
          db.delete(resources).where(eq(resources.id, resourceId)).run();
          console.log(`Deleted orphaned resource: ${resourceId}`);
        }
      }
    }

    // Delete tags
    db.delete(tags).where(inArray(tags.id, shopTagIds)).run();
    console.log(`Deleted ${shopTagIds.length} shop tags`);
  }

  // Create new shop hierarchy
  const shopsTag = db
    .insert(tags)
    .values({
      slug: "shops",
      label: "Shops",
      description: "Online matcha shops organized by business model",
      parentId: null,
    })
    .returning()
    .get();
  console.log("Created Shops tag");

  const directTag = db
    .insert(tags)
    .values({
      slug: "direct",
      label: "Direct",
      description: "Mono-brand shops where the producer sells their own products",
      parentId: shopsTag.id,
    })
    .returning()
    .get();
  console.log("Created Direct tag");

  const retailersTag = db
    .insert(tags)
    .values({
      slug: "retailers",
      label: "Retailers",
      description: "Curated multi-brand shops with a single seller",
      parentId: shopsTag.id,
    })
    .returning()
    .get();
  console.log("Created Retailers tag");

  const marketplacesTag = db
    .insert(tags)
    .values({
      slug: "marketplaces",
      label: "Marketplaces",
      description: "Platforms where multiple independent sellers list products",
      parentId: shopsTag.id,
    })
    .returning()
    .get();
  console.log("Created Marketplaces tag");

  // Direct shops (producer's own store)
  const directShops = [
    {
      slug: "ippodo-tea-shop",
      label: "Ippodo Tea Shop",
      url: "https://ippodo-tea.co.jp/en",
      description: "Official Ippodo online store",
    },
    {
      slug: "marukyu-koyamaen-online",
      label: "Marukyu Koyamaen Shop",
      url: "https://www.marukyu-koyamaen.co.jp/english/shop/",
      description: "Direct from Marukyu",
    },
    {
      slug: "aiya-online",
      label: "Aiya Shop",
      url: "https://www.aiya-america.com",
      description: "Direct from Aiya",
    },
    {
      slug: "horii-shichimeien-shop",
      label: "Horii Shichimeien",
      url: "https://www.horii-shichimeien.co.jp",
      description: "Direct purchase",
    },
    {
      slug: "nakamura-tokichi-shop",
      label: "Nakamura Tokichi",
      url: "https://shop.tokichi.jp",
      description: "Uji tea house shop",
    },
  ];

  for (const shop of directShops) {
    // Check if resource already exists
    const existing = db
      .select()
      .from(resources)
      .where(eq(resources.slug, shop.slug))
      .get();

    let resourceId: string;
    if (existing) {
      resourceId = existing.id;
      console.log(`Using existing resource: ${shop.label}`);
    } else {
      const resource = db.insert(resources).values(shop).returning().get();
      resourceId = resource.id;
      console.log(`Created resource: ${shop.label}`);
    }

    db.insert(tagResources)
      .values({
        tagId: directTag.id,
        resourceId: resourceId,
        main: true,
      })
      .run();
  }
  console.log(`Added ${directShops.length} direct shops`);

  // Retailers (curated multi-brand)
  const retailerShops = [
    {
      slug: "breakaway-matcha",
      label: "Breakaway Matcha",
      url: "https://breakawaymatcha.com",
      description: "Curated premium matcha",
    },
    {
      slug: "kettl",
      label: "Kettl",
      url: "https://kettl.co",
      description: "Brooklyn-based Japanese tea importer",
    },
    {
      slug: "sazen-tea",
      label: "Sazen Tea",
      url: "https://www.sazentea.com",
      description: "Curated Japanese teas and teaware",
    },
    {
      slug: "hibiki-an",
      label: "Hibiki-An",
      url: "https://www.hibiki-an.com",
      description: "Premium Uji matcha selection",
    },
    {
      slug: "o-cha",
      label: "O-Cha",
      url: "https://www.o-cha.com",
      description: "Japanese green tea specialist",
    },
    {
      slug: "ippodo-usa",
      label: "Ippodo USA",
      url: "https://ippodotea.com",
      description: "US retailer for Ippodo products",
    },
    {
      slug: "matchaful",
      label: "Matchaful",
      url: "https://matchaful.com",
      description: "NYC-based matcha retailer",
    },
    {
      slug: "encha",
      label: "Encha",
      url: "https://www.encha.com",
      description: "Organic matcha retailer",
    },
  ];

  for (const shop of retailerShops) {
    const resource = db.insert(resources).values(shop).returning().get();
    db.insert(tagResources)
      .values({
        tagId: retailersTag.id,
        resourceId: resource.id,
        main: true,
      })
      .run();
  }
  console.log(`Added ${retailerShops.length} retailer shops`);

  // Marketplaces (multi-seller platforms)
  const marketplaceShops = [
    {
      slug: "yunomi",
      label: "Yunomi",
      url: "https://yunomi.life",
      description: "Japanese tea marketplace with many sellers",
    },
    {
      slug: "amazon-japan-tea",
      label: "Amazon Japan Tea",
      url: "https://www.amazon.co.jp/-/en/b?node=71588051",
      description: "Japanese tea section",
    },
  ];

  for (const shop of marketplaceShops) {
    const resource = db.insert(resources).values(shop).returning().get();
    db.insert(tagResources)
      .values({
        tagId: marketplacesTag.id,
        resourceId: resource.id,
        main: true,
      })
      .run();
  }
  console.log(`Added ${marketplaceShops.length} marketplace shops`);

  console.log("Shop hierarchy update complete!");
}

main();
