import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const workspaces = sqliteTable("workspaces", {
  key: text("key").primaryKey(),
  owner: text("owner").notNull(),
  revision: integer("revision").notNull(),
  body: text("body").notNull(),
});
export const organizations = sqliteTable("organizations", {
  id: text("id").primaryKey(),
  owner: text("owner").notNull(),
  name: text("name").notNull(),
});
export const parts = sqliteTable("workspace_parts", {
  key: text("key").primaryKey(),
  workspace: text("workspace").notNull(),
  sequence: integer("sequence").notNull(),
  body: text("body").notNull(),
});
