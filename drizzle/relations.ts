import { relations } from "drizzle-orm/relations";
import { resources, tagResources, tags } from "./schema";

export const tagResourcesRelations = relations(tagResources, ({one}) => ({
	resource: one(resources, {
		fields: [tagResources.resourceId],
		references: [resources.id]
	}),
	tag: one(tags, {
		fields: [tagResources.tagId],
		references: [tags.id]
	}),
}));

export const resourcesRelations = relations(resources, ({many}) => ({
	tagResources: many(tagResources),
}));

export const tagsRelations = relations(tags, ({one, many}) => ({
	tagResources: many(tagResources),
	tag: one(tags, {
		fields: [tags.parentId],
		references: [tags.id],
		relationName: "tags_parentId_tags_id"
	}),
	tags: many(tags, {
		relationName: "tags_parentId_tags_id"
	}),
}));