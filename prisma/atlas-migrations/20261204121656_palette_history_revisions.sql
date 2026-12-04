-- Disable the enforcement of foreign-keys constraints
PRAGMA foreign_keys = off;
-- Create "new_studio_palette_schemes" table
CREATE TABLE `new_studio_palette_schemes` (
  `id` text NOT NULL,
  `scheme_key` text NULL,
  `slot_index` integer NULL,
  `name` text NOT NULL,
  `description` text NOT NULL DEFAULT '',
  `source_palette_id` text NOT NULL,
  `year` integer NOT NULL,
  `theme` text NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
);
-- Copy rows from old table "studio_palette_schemes" to new temporary table "new_studio_palette_schemes"
INSERT INTO `new_studio_palette_schemes` (`id`, `slot_index`, `name`, `description`, `source_palette_id`, `year`, `theme`, `created_at`, `updated_at`) SELECT `id`, `slot_index`, `name`, `description`, `source_palette_id`, `year`, `theme`, `created_at`, `updated_at` FROM `studio_palette_schemes`;
-- Drop "studio_palette_schemes" table after copying rows
DROP TABLE `studio_palette_schemes`;
-- Rename temporary table "new_studio_palette_schemes" to "studio_palette_schemes"
ALTER TABLE `new_studio_palette_schemes` RENAME TO `studio_palette_schemes`;
-- Create index "studio_palette_schemes_slot_index_key" to table: "studio_palette_schemes"
CREATE UNIQUE INDEX `studio_palette_schemes_slot_index_key` ON `studio_palette_schemes` (`slot_index`);
-- Create index "studio_palette_scheme_slot_idx" to table: "studio_palette_schemes"
CREATE INDEX `studio_palette_scheme_slot_idx` ON `studio_palette_schemes` (`slot_index`);
-- Create index "studio_palette_scheme_created_idx" to table: "studio_palette_schemes"
CREATE INDEX `studio_palette_scheme_created_idx` ON `studio_palette_schemes` (`created_at`);
-- Enable back the enforcement of foreign-keys constraints
PRAGMA foreign_keys = on;
