-- Create "studio_palette_schemes" table
CREATE TABLE `studio_palette_schemes` (
  `id` text NOT NULL,
  `slot_index` integer NOT NULL,
  `name` text NOT NULL,
  `description` text NOT NULL DEFAULT '',
  `source_palette_id` text NOT NULL,
  `year` integer NOT NULL,
  `theme` text NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
);
-- Create index "studio_palette_schemes_slot_index_key" to table: "studio_palette_schemes"
CREATE UNIQUE INDEX `studio_palette_schemes_slot_index_key` ON `studio_palette_schemes` (`slot_index`);
-- Create index "studio_palette_scheme_slot_idx" to table: "studio_palette_schemes"
CREATE INDEX `studio_palette_scheme_slot_idx` ON `studio_palette_schemes` (`slot_index`);
-- Create "studio_palette_scheme_colors" table
CREATE TABLE `studio_palette_scheme_colors` (
  `scheme_id` text NOT NULL,
  `position` integer NOT NULL,
  `name` text NOT NULL,
  `code` text NULL,
  `hex` text NOT NULL,
  `r` real NOT NULL,
  `g` real NOT NULL,
  `b` real NOT NULL,
  `a` real NOT NULL,
  PRIMARY KEY (`scheme_id`, `position`),
  CONSTRAINT `studio_palette_scheme_colors_scheme_id_fkey` FOREIGN KEY (`scheme_id`) REFERENCES `studio_palette_schemes` (`id`) ON UPDATE CASCADE ON DELETE CASCADE
);
