CREATE TABLE `dish_images` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`dish_id` integer NOT NULL,
	`file_path` text NOT NULL,
	FOREIGN KEY (`dish_id`) REFERENCES `dishes`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "dish_images_position_nonnegative" CHECK( >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `dish_images_dish_file_unique` ON `dish_images` (`dish_id`,`file_path`);--> statement-breakpoint
DROP TABLE `restaurants`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'staff' NOT NULL,
	CONSTRAINT "users_role_check" CHECK("__new_users"."role" in ('admin', 'manager', 'staff'))
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "name", "email", "password_hash", "role") SELECT "id", "name", "email", "password_hash", "role" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `__new_dishes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`price_cents` integer NOT NULL,
	CONSTRAINT "dishes_price_cents_nonnegative" CHECK("__new_dishes"."price_cents" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_dishes`("id", "name", "description", "price_cents") SELECT "id", "name", "description", "price_cents" FROM `dishes`;--> statement-breakpoint
DROP TABLE `dishes`;--> statement-breakpoint
ALTER TABLE `__new_dishes` RENAME TO `dishes`;--> statement-breakpoint
CREATE TABLE `__new_menus` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_menus`("id", "name", "description", "created_at") SELECT "id", "name", "description", "created_at" FROM `menus`;--> statement-breakpoint
DROP TABLE `menus`;--> statement-breakpoint
ALTER TABLE `__new_menus` RENAME TO `menus`;--> statement-breakpoint
CREATE TABLE `__new_categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_categories`("id", "name", "description") SELECT "id", "name", "description" FROM `categories`;--> statement-breakpoint
DROP TABLE `categories`;--> statement-breakpoint
ALTER TABLE `__new_categories` RENAME TO `categories`;--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE TABLE `__new_menu_dishes` (
	`menu_id` integer NOT NULL,
	`dish_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`menu_id`, `dish_id`),
	FOREIGN KEY (`menu_id`) REFERENCES `menus`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`dish_id`) REFERENCES `dishes`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "menu_dishes_position_nonnegative" CHECK("__new_menu_dishes"."position" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_menu_dishes`("menu_id", "dish_id", "position") SELECT "menu_id", "dish_id", "position" FROM `menu_dishes`;--> statement-breakpoint
DROP TABLE `menu_dishes`;--> statement-breakpoint
ALTER TABLE `__new_menu_dishes` RENAME TO `menu_dishes`;--> statement-breakpoint
CREATE INDEX `menu_dishes_dish_id_idx` ON `menu_dishes` (`dish_id`);--> statement-breakpoint
CREATE TABLE `__new_dish_categories` (
	`dish_id` integer NOT NULL,
	`category_id` integer NOT NULL,
	PRIMARY KEY(`dish_id`, `category_id`),
	FOREIGN KEY (`dish_id`) REFERENCES `dishes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_dish_categories`("dish_id", "category_id") SELECT "dish_id", "category_id" FROM `dish_categories`;--> statement-breakpoint
DROP TABLE `dish_categories`;--> statement-breakpoint
ALTER TABLE `__new_dish_categories` RENAME TO `dish_categories`;--> statement-breakpoint
CREATE INDEX `dish_categories_category_id_idx` ON `dish_categories` (`category_id`);--> statement-breakpoint
CREATE TABLE `__new_dish_allergens` (
	`dish_id` integer NOT NULL,
	`allergen_id` integer NOT NULL,
	PRIMARY KEY(`dish_id`, `allergen_id`),
	FOREIGN KEY (`dish_id`) REFERENCES `dishes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`allergen_id`) REFERENCES `allergens`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_dish_allergens`("dish_id", "allergen_id") SELECT "dish_id", "allergen_id" FROM `dish_allergens`;--> statement-breakpoint
DROP TABLE `dish_allergens`;--> statement-breakpoint
ALTER TABLE `__new_dish_allergens` RENAME TO `dish_allergens`;--> statement-breakpoint
CREATE INDEX `dish_allergens_allergen_id_idx` ON `dish_allergens` (`allergen_id`);