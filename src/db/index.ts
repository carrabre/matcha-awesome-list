import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { sqliteTable, text, integer, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import normalizeUrl from "normalize-url";

// Schema
export const tags = sqliteTable("tags", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  description: text("description"),
  icon: text("icon"),
  parentId: text("parent_id").references((): AnySQLiteColumn => tags.id),
});

export const resources = sqliteTable("resources", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  description: text("description"),
  url: text("url").notNull().unique(),
});

export const tagResources = sqliteTable("tag_resources", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  tagId: text("tag_id").notNull().references(() => tags.id),
  resourceId: text("resource_id").notNull().references(() => resources.id),
  main: integer("main", { mode: "boolean" }).default(false),
});

// Connection
const sqlite = new Database("data.db");
export const db = drizzle(sqlite, { schema: { tags, resources, tagResources } });

// Helpers
export function cleanUrl(url: string): string {
  return normalizeUrl(url, {
    stripWWW: false,
    removeTrailingSlash: true,
    removeSingleSlash: false,
    removeQueryParameters: [/^utm_\w+/i, "ref", "source"],
    sortQueryParameters: true,
  });
}

export function getOrCreateTag(slug: string, label: string, description?: string, parentSlug?: string) {
  const existing = db.select().from(tags).where(eq(tags.slug, slug)).get();
  if (existing) return existing;

  let parentId: string | undefined;
  if (parentSlug) {
    const parent = db.select().from(tags).where(eq(tags.slug, parentSlug)).get();
    parentId = parent?.id;
  }

  return db.insert(tags).values({ slug, label, description, parentId }).returning().get();
}

export function addResource(slug: string, label: string, url: string, description?: string) {
  const cleanedUrl = cleanUrl(url);
  const existing = db.select().from(resources).where(eq(resources.url, cleanedUrl)).get();
  if (existing) return existing;

  let finalSlug = slug;
  let counter = 1;
  while (db.select().from(resources).where(eq(resources.slug, finalSlug)).get()) {
    finalSlug = `${slug}-${counter++}`;
  }

  return db.insert(resources).values({ slug: finalSlug, label, url: cleanedUrl, description }).returning().get();
}

export function linkToTag(resourceId: string, tagSlug: string, main = true) {
  const tag = db.select().from(tags).where(eq(tags.slug, tagSlug)).get();
  if (!tag) return;

  const existing = db.select().from(tagResources)
    .where(eq(tagResources.tagId, tag.id))
    .all()
    .find(tr => tr.resourceId === resourceId);
  if (existing) return;

  db.insert(tagResources).values({ tagId: tag.id, resourceId, main }).run();
}

export function addToCategory(tagSlug: string, slug: string, label: string, url: string, description?: string) {
  const resource = addResource(slug, label, url, description);
  linkToTag(resource.id, tagSlug);
  return resource;
}
