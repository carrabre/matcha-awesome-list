<inherit>~/.claude/CLAUDE.md</inherit>

<rules>
<rule>Search libraries before writing code</rule>
<rule>Check if it exists in codebase</rule>
<rule>One word names for files (leverage clean nested folders), no redundancy with parent</rule>
<rule>MECE • DRY • SOLID • KISS • ONE-WAY</rule>
<rule>No fallbacks, no backwards compatibility, one way only</rule>
<rule>Edit existing files, never create variants</rule>
<rule>All credentials in .env, never hardcode</rule>
<rule>NO seed files - use Drizzle MCP for reads, inline tsx for writes</rule>
</rules>

<project>
<name>Matcha Awesome List</name>
<description>An awesome list of all the best matcha resources</description>
</project>

<stack>
<item>SQLite (data.db) + Drizzle ORM + better-sqlite3</item>
<item>Drizzle MCP for database queries (reads only)</item>
<item>tsx for inline mutations (no script files)</item>
</stack>

<database>
<schema>
tags: id, slug, label, description, icon, parent_id
resources: id, slug, label, description, url
tag_resources: id, tag_id, resource_id, main (junction)
</schema>

<reads>Use mcp__drizzle__execute_query for SELECT queries</reads>
<writes>
Use inline tsx for mutations (INSERT/UPDATE/DELETE):
npx tsx -e "import Database from 'better-sqlite3'; const db = new Database('data.db'); db.prepare('...').run();"
</writes>

<generate>npm run generate - builds README.md from template.md + database</generate>
</database>
