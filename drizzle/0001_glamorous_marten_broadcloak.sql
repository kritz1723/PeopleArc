CREATE TABLE `organizations` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workspace_parts` (
	`key` text PRIMARY KEY NOT NULL,
	`workspace` text NOT NULL,
	`sequence` integer NOT NULL,
	`body` text NOT NULL
);
