PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_dishes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`price_cents` integer NOT NULL,
	`showcased` boolean DEFAULT false NOT NULL,
	`category_id` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "dishes_price_cents_nonnegative" CHECK("__new_dishes"."price_cents" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_dishes`("id", "name", "description", "price_cents", "showcased", "category_id") SELECT "id", "name", "description", "price_cents", "showcased", "category_id" FROM `dishes`;--> statement-breakpoint
DROP TABLE `dishes`;--> statement-breakpoint
ALTER TABLE `__new_dishes` RENAME TO `dishes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;