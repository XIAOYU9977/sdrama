CREATE TABLE `watchHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`mediaType` enum('drama','movie','series') NOT NULL,
	`mediaId` int NOT NULL,
	`title` text NOT NULL,
	`coverUrl` varchar(500),
	`episodeIndex` int NOT NULL DEFAULT 1,
	`progressSeconds` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `watchHistory_id` PRIMARY KEY(`id`)
);
