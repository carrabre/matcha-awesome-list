import { sqliteTable, AnySQLiteColumn, uniqueIndex, text, foreignKey, integer } from "drizzle-orm/sqlite-core"
  import { sql } from "drizzle-orm"

export const resources = sqliteTable("resources", {
	id: text().primaryKey().notNull(),
	slug: text().notNull(),
	label: text().notNull(),
	description: text(),
	url: text().notNull(),
},
(table) => [
	uniqueIndex("resources_url_unique").on(table.url),
	uniqueIndex("resources_slug_unique").on(table.slug),
]);

export const tagResources = sqliteTable("tag_resources", {
	id: text().primaryKey().notNull(),
	tagId: text("tag_id").notNull().references(() => tags.id),
	resourceId: text("resource_id").notNull().references(() => resources.id),
	main: integer().default(false),
});

export const tags = sqliteTable("tags", {
	id: text().primaryKey().notNull(),
	slug: text().notNull(),
	label: text().notNull(),
	description: text(),
	icon: text(),
	parentId: text("parent_id"),
},
(table) => [
	uniqueIndex("tags_slug_unique").on(table.slug),
	foreignKey(() => ({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "tags_parent_id_tags_id_fk"
		})),
]);

