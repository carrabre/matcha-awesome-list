import normalizeUrl from "normalize-url";
import { db } from "./index.js";
import { tags, resources, tagResources } from "./schema.js";
import { eq } from "drizzle-orm";

/**
 * Normalize URL for consistent storage
 */
export function cleanUrl(url: string): string {
  return normalizeUrl(url, {
    stripWWW: false,
    removeTrailingSlash: true,
    removeSingleSlash: false,
    removeQueryParameters: [/^utm_\w+/i, "ref", "source"],
    sortQueryParameters: true,
  });
}

/**
 * Get or create a tag by slug
 */
export function getOrCreateTag(slug: string, label: string, description?: string, parentSlug?: string) {
  const existing = db.select().from(tags).where(eq(tags.slug, slug)).get();
  if (existing) return existing;

  let parentId: string | undefined;
  if (parentSlug) {
    const parent = db.select().from(tags).where(eq(tags.slug, parentSlug)).get();
    parentId = parent?.id;
  }

  const [created] = db.insert(tags).values({ slug, label, description, parentId }).returning().all();
  return created;
}

/**
 * Add resource if URL doesn't exist, returns resource (existing or new)
 */
export function addResource(slug: string, label: string, url: string, description?: string) {
  const cleanedUrl = cleanUrl(url);

  // Check if URL already exists
  const existing = db.select().from(resources).where(eq(resources.url, cleanedUrl)).get();
  if (existing) {
    console.log(`  ⏭️  Skipping duplicate URL: ${cleanedUrl}`);
    return existing;
  }

  // Check if slug exists, append number if so
  let finalSlug = slug;
  let counter = 1;
  while (db.select().from(resources).where(eq(resources.slug, finalSlug)).get()) {
    finalSlug = `${slug}-${counter++}`;
  }

  const [created] = db.insert(resources).values({
    slug: finalSlug,
    label,
    url: cleanedUrl,
    description,
  }).returning().all();

  console.log(`  ✅ Added: ${label}`);
  return created;
}

/**
 * Link resource to tag (idempotent)
 */
export function linkToTag(resourceId: string, tagSlug: string, main = true) {
  const tag = db.select().from(tags).where(eq(tags.slug, tagSlug)).get();
  if (!tag) {
    console.log(`  ⚠️  Tag not found: ${tagSlug}`);
    return;
  }

  // Check if link exists
  const existing = db.select().from(tagResources)
    .where(eq(tagResources.tagId, tag.id))
    .all()
    .find(tr => tr.resourceId === resourceId);

  if (existing) return;

  db.insert(tagResources).values({ tagId: tag.id, resourceId, main }).run();
}

/**
 * Add resource and link to tag in one call
 */
export function addToCategory(
  tagSlug: string,
  slug: string,
  label: string,
  url: string,
  description?: string
) {
  const resource = addResource(slug, label, url, description);
  linkToTag(resource.id, tagSlug);
  return resource;
}
