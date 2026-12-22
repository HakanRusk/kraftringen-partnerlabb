CREATE TABLE `market_reports` (
	`period_start` text NOT NULL,
	`revision` integer NOT NULL,
	`published_on` text NOT NULL,
	`public_json` text NOT NULL,
	`private_json` text,
	PRIMARY KEY(`period_start`, `revision`)
);
