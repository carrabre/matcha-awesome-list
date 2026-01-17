import { sqliteTable, text, integer, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import { randomUUID } from "crypto";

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
