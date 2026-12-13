import { pgTable, text, integer, timestamp, jsonb, date } from "drizzle-orm/pg-core";

// Postcards shown in "Memories I've Made" inside the Instagram section.
// Photos live in Netlify Blobs (store "memories"); rows reference them by key.
export const memories = pgTable("memories", {
  id: text().primaryKey(),
  imageKey: text("image_key").notNull(),
  imageType: text("image_type").notNull().default("image/jpeg"),
  imageWidth: integer("image_width"),
  imageHeight: integer("image_height"),
  caption: text().notNull().default(""),
  location: text().notNull().default(""),
  memoryDate: date("memory_date", { mode: "string" }),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Small editable site documents, e.g. "facts" (personal facts) and "spotify" (embed settings).
export const siteSettings = pgTable("site_settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
