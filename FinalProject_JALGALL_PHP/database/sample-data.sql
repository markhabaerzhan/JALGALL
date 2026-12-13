-- Sample data. api/db.php loads it ONLY when the database is empty,
-- so the changes you make in the admin panel are kept after a restart.
-- The apartments are the same as on the Practice 5 pages.

INSERT IGNORE INTO neighborhoods (id, name, description) VALUES
(1, 'Samal',  'Quiet residential microdistricts next to Dostyk Ave and the Esentai river.'),
(2, 'Koktem', 'Green area near Al-Farabi Ave with parks, schools and universities.'),
(3, 'Dostyk', 'Business district along Dostyk Ave, close to the mountains and Medeu.'),
(4, 'Tastak', 'Affordable area in the west of the city with good bus connections.');

INSERT IGNORE INTO apartments
(id, title, neighborhood_id, address, rooms, bathrooms, area, floor, price, image, description, amenities, laundry, parking, pets, agent, available) VALUES
(1, 'Alatau Loft', 1, 'Samal-2 microdistrict, bld. 15, apt. 4B', 2, 1, 82, 4, 850000, 'img/listing-1.jpg',
 'A bright corner-unit loft with exposed brick along the living room wall and floor-to-ceiling windows. The kitchen was renovated in 2024 with quartz counters and a gas range. Move-in ready.\nThe building has a resident lounge on the ground floor and a small gym. Quiet block, five minutes'' walk to the Samal bus stop.',
 'In-unit washer & dryer\nCentral air conditioning\nDishwasher\nPrivate balcony\nBike storage\nElevator building\nPet friendly\nAssigned parking (+35 000 ₸/mo)',
 1, 1, 1, 'Dana Whitfield', 1),
(2, 'Koktem Studio', 2, 'Koktem-1 microdistrict, bld. 21, apt. 12', 0, 1, 48, 3, 520000, 'img/listing-2.jpg',
 'A cozy studio for one person or a couple. Furnished, with fast internet and a big window to the park.',
 'In-unit washer\nFurnished\nFast internet\nElevator building',
 1, 0, 0, 'Aliya Sarsenova', 1),
(3, 'Dostyk Tower 12B', 3, 'Dostyk Ave, 132, apt. 12B', 3, 2, 115, 12, 980000, 'img/listing-3.jpg',
 'A large family apartment on the 12th floor with a view of the mountains.',
 'Mountain view\nUnderground parking\nDishwasher\nTwo bathrooms\nConcierge',
 0, 1, 0, 'Timur Akhmetov', 1),
(4, 'Tastak Flat 3C', 4, 'Tole Bi St, 286, apt. 3C', 1, 1, 59, 3, 650000, 'img/listing-4.jpg',
 'A one-bedroom flat with a new renovation, a balcony and a supermarket in the building.',
 'In-unit washer\nBalcony\nSupermarket in the building\nPet friendly',
 1, 0, 1, 'Aliya Sarsenova', 1),
(5, 'Samal Court 2A', 1, 'Samal-1 microdistrict, bld. 8, apt. 2A', 2, 2, 89, 2, 900000, 'img/listing-5.jpg',
 'Two bedrooms and two bathrooms in a quiet courtyard.',
 'Quiet courtyard\nTwo bathrooms\nParking space\nPet friendly',
 0, 1, 1, 'Dana Whitfield', 1),
(6, 'Baiterek Loft 5', 2, 'Timiryazev St, 42, apt. 5', 1, 1, 66, 5, 600000, 'img/listing-6.jpg',
 'A loft-style apartment near Al-Farabi University with high ceilings and a big kitchen.',
 'High ceilings\nBig kitchen\nIn-unit washer',
 1, 0, 0, 'Timur Akhmetov', 0);

-- password for both demo users: demo1234 (stored as a password_hash, never as plain text)
INSERT IGNORE INTO users (id, username, email, password_hash, birth_year, about, photo) VALUES
(1, 'aigerim_s', 'aigerim@mail.kz', '$2y$12$OpYPNuJ4auz032e3Qz/mpOeuhcUOVVZXCt5PB/3YoN1uVFS7jsAZO', 2001,
 'I am a master student at Al-Farabi University and I am looking for a quiet apartment close to the campus. I like reading, cooking and long walks in the mountains with my friends on the weekends.', NULL),
(2, 'nurlan.ab', 'nurlan@mail.kz', '$2y$12$OpYPNuJ4auz032e3Qz/mpOeuhcUOVVZXCt5PB/3YoN1uVFS7jsAZO', 1998,
 'I work as a software engineer in the Dostyk business district. My family of four needs a large apartment with two bathrooms, a parking place and a good school nearby for our children.', NULL);

INSERT IGNORE INTO bookings (id, apartment_id, user_id, phone, tour_date, comment, status) VALUES
(1, 1, 1, '+7 (701) 245-18-36', '2027-01-10', 'I would like to see the apartment on Saturday.', 'confirmed'),
(2, 3, 2, '+7 (707) 318-42-75', '2027-02-01', 'Family of four, no pets.', 'new');

INSERT IGNORE INTO messages (id, first_name, last_name, email, phone, apartment_id, move_in, text) VALUES
(1, 'Dinara', 'Zhaksylykova', 'dinara@inbox.kz', '+7 (747) 512-09-64', 2, '2027-03-01', 'Is the studio available for students?'),
(2, 'Yerlan', 'Tokhtarov', 'yerlan@mail.kz', NULL, NULL, NULL, 'Do you have apartments in the Medeu district?');

-- administrator for the admin panel: login admin, password admin123
INSERT IGNORE INTO admins (id, username, password_hash) VALUES
(1, 'admin', '$2y$12$ID2adxtbeLjNP/STm/0NzuqJu0lWgM9hD7zRbX.aLPw.YwmqGvPUi');
