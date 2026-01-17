# Awesome List Generator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** TypeScript project to manage an awesome list with SQLite database and automatic README generation.

**Architecture:** Drizzle ORM with better-sqlite3 for data storage. Three tables: `tags` (hierarchical via `parent_id`), `resources`, and `tag_resources` (simple junction). Generation script queries tree, renders markdown.

**Tech Stack:** TypeScript, Drizzle ORM, better-sqlite3, tsx

---

## Task 1: Project Initialization

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.gitignore`

**Step 1: Create package.json**

```json
{
  "name": "awesome-list",
  "type": "module",
  "scripts": {
    "generate": "tsx src/generate.ts",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio"
  }
}
```

**Step 2: Install dependencies**

Run: `npm install drizzle-orm better-sqlite3 && npm install -D typescript tsx drizzle-kit @types/better-sqlite3`

**Step 3: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src", "db"]
}
```

**Step 4: Create .gitignore**

```
node_modules
data.db
dist
```

**Step 5: Commit**

```bash
git add package.json tsconfig.json .gitignore
git commit -m "init: project setup with drizzle"
```

---

## Task 2: Drizzle Configuration

**Files:**
- Create: `drizzle.config.ts`

**Step 1: Create drizzle.config.ts**

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./db/schema.ts",
  dbCredentials: {
    url: "./data.db",
  },
});
```

**Step 2: Commit**

```bash
git add drizzle.config.ts
git commit -m "config: add drizzle configuration"
```

---

## Task 3: Database Schema

**Files:**
- Create: `db/schema.ts`

**Step 1: Create db/schema.ts with tags table**

```typescript
import { sqliteTable, text, integer, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import { randomUUID } from "crypto";

export const tags = sqliteTable("tags", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  description: text("description"),
  parentId: text("parent_id").references((): AnySQLiteColumn => tags.id),
});
```

**Step 2: Add resources table**

```typescript
export const resources = sqliteTable("resources", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  description: text("description"),
  url: text("url").notNull(),
});
```

**Step 3: Add tag_resources junction table**

```typescript
export const tagResources = sqliteTable("tag_resources", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  tagId: text("tag_id").notNull().references(() => tags.id),
  resourceId: text("resource_id").notNull().references(() => resources.id),
  main: integer("main", { mode: "boolean" }).default(false),
});
```

**Step 4: Commit**

```bash
git add db/schema.ts
git commit -m "schema: add tags, resources, tag_resources tables"
```

---

## Task 4: Database Connection

**Files:**
- Create: `db/index.ts`

**Step 1: Create db/index.ts**

```typescript
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";

const sqlite = new Database("data.db");
export const db = drizzle(sqlite, { schema });
```

**Step 2: Push schema to database**

Run: `npm run db:push`
Expected: Tables created successfully

**Step 3: Commit**

```bash
git add db/index.ts
git commit -m "db: add connection module"
```

---

## Task 5: Template File

**Files:**
- Create: `template.md`

**Step 1: Create template.md**

```markdown
# Awesome Matcha [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

> A curated list of matcha resources.

## Contents

{{TOC}}

---

{{RESOURCES}}

---

## Contributing

Contributions welcome! Read the [contribution guidelines](CONTRIBUTING.md) first.
```

**Step 2: Commit**

```bash
git add template.md
git commit -m "template: add README template"
```

---

## Task 6: Generation Script - Tree Building

**Files:**
- Create: `src/generate.ts`

**Step 1: Create src/generate.ts with imports and types**

```typescript
import { readFileSync, writeFileSync } from "fs";
import { eq, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { tags, resources, tagResources } from "../db/schema.js";

type Tag = typeof tags.$inferSelect;
type Resource = typeof resources.$inferSelect;

interface TreeNode {
  tag: Tag;
  children: TreeNode[];
  resources: Resource[];
}
```

**Step 2: Add tree building function**

```typescript
function buildTree(parentId: string | null): TreeNode[] {
  const condition = parentId === null ? isNull(tags.parentId) : eq(tags.parentId, parentId);
  const childTags = db.select().from(tags).where(condition).all();

  return childTags.map((tag) => {
    const tagResourceLinks = db
      .select({ resource: resources })
      .from(tagResources)
      .innerJoin(resources, eq(tagResources.resourceId, resources.id))
      .where(eq(tagResources.tagId, tag.id))
      .all();

    return {
      tag,
      children: buildTree(tag.id),
      resources: tagResourceLinks.map((r) => r.resource),
    };
  });
}
```

**Step 3: Commit**

```bash
git add src/generate.ts
git commit -m "generate: add tree building"
```

---

## Task 7: Generation Script - Rendering

**Files:**
- Modify: `src/generate.ts`

**Step 1: Add TOC generation function**

```typescript
function generateToc(nodes: TreeNode[], depth = 0): string {
  return nodes
    .map((node) => {
      const indent = "  ".repeat(depth);
      const line = `${indent}- [${node.tag.label}](#${node.tag.slug})`;
      const childToc = generateToc(node.children, depth + 1);
      return childToc ? `${line}\n${childToc}` : line;
    })
    .join("\n");
}
```

**Step 2: Add content rendering function**

```typescript
function renderContent(nodes: TreeNode[], depth = 2): string {
  return nodes
    .map((node) => {
      const heading = "#".repeat(depth);
      const lines = [`${heading} ${node.tag.label}`];

      if (node.tag.description) {
        lines.push("", node.tag.description);
      }

      if (node.resources.length > 0) {
        lines.push("");
        node.resources.forEach((r) => {
          const desc = r.description ? ` - ${r.description}` : "";
          lines.push(`- [${r.label}](${r.url})${desc}`);
        });
      }

      const childContent = renderContent(node.children, depth + 1);
      if (childContent) {
        lines.push("", childContent);
      }

      return lines.join("\n");
    })
    .join("\n\n");
}
```

**Step 3: Commit**

```bash
git add src/generate.ts
git commit -m "generate: add toc and content rendering"
```

---

## Task 8: Generation Script - Main

**Files:**
- Modify: `src/generate.ts`

**Step 1: Add main function**

```typescript
function main() {
  const tree = buildTree(null);
  const toc = generateToc(tree);
  const content = renderContent(tree);

  const template = readFileSync("template.md", "utf-8");
  const readme = template
    .replace("{{TOC}}", toc)
    .replace("{{RESOURCES}}", content);

  writeFileSync("README.md", readme);
  console.log("README.md generated");
}

main();
```

**Step 2: Run generation**

Run: `npm run generate`
Expected: "README.md generated" (empty content is fine - no data yet)

**Step 3: Commit**

```bash
git add src/generate.ts
git commit -m "generate: complete generation script"
```

---

## Task 9: Verification with Sample Data

**Step 1: Open Drizzle Studio**

Run: `npm run db:studio`

**Step 2: Add sample data via Studio UI**

Add tags:
- `{ slug: "shops", label: "Shops", description: "Where to buy matcha" }`
- `{ slug: "brands", label: "Brands", description: "Matcha producers" }`

Add resource:
- `{ slug: "ippodo", label: "Ippodo Tea", url: "https://ippodo-tea.co.jp", description: "Kyoto-based tea house since 1717" }`

Add tag_resource:
- Link "ippodo" resource to "brands" tag with `main: true`

**Step 3: Regenerate README**

Run: `npm run generate`
Expected: README.md contains "## Shops", "## Brands", and Ippodo link under Brands

**Step 4: Final commit**

```bash
git add README.md
git commit -m "docs: generate initial README"
```

---

## Summary

| Task | Description | Commits |
|------|-------------|---------|
| 1 | Project setup | 1 |
| 2 | Drizzle config | 1 |
| 3 | Database schema | 1 |
| 4 | DB connection | 1 |
| 5 | Template | 1 |
| 6 | Tree building | 1 |
| 7 | Rendering | 1 |
| 8 | Main function | 1 |
| 9 | Verification | 1 |

**Total: 9 tasks, 9 commits**
