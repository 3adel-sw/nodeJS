CREATE TABLE `events` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(150) NOT NULL,
    `capacity` INTEGER NOT NULL,
    `attendee_count` INTEGER NOT NULL DEFAULT 0,
    `public_id` VARCHAR(32) NOT NULL,
    `organizer_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `event_attendees` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `event_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE UNIQUE INDEX `events_public_id_key` ON `events`(`public_id`);
CREATE INDEX `events_organizer_id_idx` ON `events`(`organizer_id`);
CREATE UNIQUE INDEX `event_attendees_event_id_email_key` ON `event_attendees`(`event_id`, `email`);

ALTER TABLE `events`
    ADD CONSTRAINT `events_organizer_id_fkey`
    FOREIGN KEY (`organizer_id`) REFERENCES `users`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `event_attendees`
    ADD CONSTRAINT `event_attendees_event_id_fkey`
    FOREIGN KEY (`event_id`) REFERENCES `events`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;
