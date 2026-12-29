CREATE TABLE `workspaces` (
	`key` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`revision` integer NOT NULL,
	`body` text NOT NULL
);
