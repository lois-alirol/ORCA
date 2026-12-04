DROP TABLE `dish_categories`;--> statement-breakpoint
ALTER TABLE `dishes` ADD `category_id` integer NOT NULL REFERENCES categories(id);