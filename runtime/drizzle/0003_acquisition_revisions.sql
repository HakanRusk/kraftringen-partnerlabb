CREATE TABLE `acquisition_revisions` (
	`report_id` text NOT NULL,
	`revision` integer NOT NULL,
	`revised_on` text NOT NULL,
	`reason` text NOT NULL,
	`headline` text NOT NULL,
	`report_json` text NOT NULL,
	PRIMARY KEY(`report_id`, `revision`),
	FOREIGN KEY (`report_id`) REFERENCES `acquisition_reports`(`id`) ON UPDATE no action ON DELETE no action
);
