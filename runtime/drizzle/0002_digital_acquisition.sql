CREATE TABLE `acquisition_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`published_on` text NOT NULL,
	`headline` text NOT NULL,
	`report_json` text NOT NULL
);
