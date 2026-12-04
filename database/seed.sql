USE cortevas_hotel;

INSERT IGNORE INTO rooms
(number, floor, name, rate_num, size, bed, view, max_guests, status, photo, description, perks)
VALUES
('301', 'Floor 3', 'Deluxe Room', 3200000, '42 m²', 'King Bed', 'Garden View', 2, 'Available', '/cortevas_room_deluxe_960x540.jpeg', 'Warm teak accents, hand-woven Indonesian textiles, and serene views overlooking the courtyard tropical garden.', JSON_ARRAY('Breakfast for 2', 'Rain Shower', 'Nespresso Bar', 'High-Speed Wi-Fi')),
('402', 'Floor 4', 'Executive Suite', 6300000, '68 m²', 'King + Lounge', 'City Skyline', 3, 'Occupied', '/cortevas_room_executive_suite_960x540.jpeg', 'Expansive corner suite with separate living parlor, marble soaking tub, and executive lounge privileges.', JSON_ARRAY('Executive Lounge', 'Soaking Tub', 'Evening Canapés', 'Late Check-out')),
('801', 'Floor 8', 'Presidential Suite', 14000000, '120 m²', '2 King Suites', 'Pool Terrace', 4, 'Reserved', '/cortevas_room_presidential_suite_960x540.jpeg', 'Our flagship penthouse residence featuring private terrace dining, dedicated butler service, and panoramic skyline vistas.', JSON_ARRAY('24/7 Private Butler', 'Airport Chauffeur', 'Private Terrace', 'Spa Credit')),
('305', 'Floor 3', 'Grand Deluxe', 4200000, '48 m²', 'King / Twin', 'Pool View', 2, 'Cleaning', '/cortevas_room_deluxe_960x540.jpeg', 'Sunlit pool-facing room designed with bespoke brass fixtures, ergonomic daybed, and artisanal bath amenities.', JSON_ARRAY('Breakfast for 2', 'Pool Terrace View', 'Welcome Jamu', 'Smart TV')),
('605', 'Floor 6', 'Junior Suite', 5500000, '54 m²', 'King Bed', 'City View', 2, 'Occupied', '/cortevas_room_junior_suite_960x540.jpeg', 'Thoughtfully zoned open-plan suite with curated artwork, plush seating lounge, and golden-hour city views.', JSON_ARRAY('Breakfast for 2', 'Lounge Seating', 'Welcome Wine', 'Turndown Service')),
('406', 'Floor 4', 'Grand Deluxe', 4200000, '48 m²', 'King Bed', 'Garden View', 2, 'Maintenance', '/cortevas_room_deluxe_960x540.jpeg', 'Quiet garden-wing sanctuary ideal for restorative business or weekend retreats.', JSON_ARRAY('Breakfast for 2', 'Garden Balcony', 'Pillow Menu', 'High-Speed Wi-Fi')),
('608', 'Floor 6', 'Junior Suite', 5500000, '54 m²', 'King Bed', 'City Skyline', 3, 'Available', '/cortevas_room_junior_suite_960x540.jpeg', 'Elevated sixth-floor suite offering floor-to-ceiling twilight views, spacious work alcove, and artisan tea bar.', JSON_ARRAY('Breakfast for 2', 'Bathtub', 'Evening Turndown', 'Fitness & Spa')),
('502', 'Floor 5', 'Executive Suite', 6300000, '68 m²', 'King + Lounge', 'Pool Terrace', 3, 'Available', '/cortevas_room_executive_suite_960x540.jpeg', 'Refined residential suite with private dining nook, walk-in dressing closet, and curated Nusantara minibar.', JSON_ARRAY('Executive Lounge', 'Private Bar', 'Late Check-out', 'Spa Access')),
('218', 'Floor 2', 'Deluxe Room', 3200000, '42 m²', 'King Bed', 'Garden View', 2, 'Reserved', '/cortevas_room_deluxe_960x540.jpeg', 'A calm garden-view deluxe suite finished with woven Indonesian textiles.', JSON_ARRAY('Breakfast for 2', 'Rain Shower', 'Nespresso Bar', 'High-Speed Wi-Fi')),
('512', 'Floor 5', 'Deluxe Room', 3200000, '42 m²', 'King Bed', 'City View', 2, 'Available', '/cortevas_room_deluxe_960x540.jpeg', 'A bright deluxe suite with a quiet city outlook.', JSON_ARRAY('Breakfast for 2', 'Rain Shower', 'Nespresso Bar', 'High-Speed Wi-Fi'));

INSERT IGNORE INTO reservations
(id, guest_name, email, phone, room_number, room_type, check_in, check_out, guest_count, amount_num, status, arrival, source, vip, notes)
VALUES
('CV-2841', 'Nadia Putri', 'nadia.putri@email.com', '+62 812-8840-2100', '402', 'Executive Suite', '2026-12-03', '2026-12-06', 2, 18900000, 'Confirmed', '10:30 AM', 'Direct booking', TRUE, 'Prefers high-floor quiet wing & chamomile tea service on arrival.'),
('CV-2839', 'Michael Tan', 'michael.tan@email.com', '+62 811-2349-908', '305', 'Grand Deluxe', '2026-12-03', '2026-12-05', 1, 8400000, 'Confirmed', '11:00 AM', 'Corporate', FALSE, 'Early airport transfer requested from Soekarno-Hatta Terminal 3.'),
('CV-2837', 'Siti Rahmawati', 'siti.r@email.com', '+62 813-7701-5521', '218', 'Deluxe Room', '2026-12-03', '2026-12-07', 2, 12800000, 'Confirmed', '12:15 PM', 'Booking.com', TRUE, 'Celebrating 5th anniversary — complimentary rose petal setup.'),
('CV-2833', 'Daniel Wijaya', 'daniel.w@email.com', '+62 818-9920-4410', '801', 'Presidential Suite', '2026-12-03', '2026-12-08', 3, 70000000, 'Confirmed', '02:00 PM', 'Direct booking', TRUE, 'Private butler welcome & evening dining reservation at Soraia.'),
('CV-2828', 'Grace Lim', 'grace.l@email.com', '+65 9182 4401', '605', 'Junior Suite', '2026-12-02', '2026-12-04', 2, 11000000, 'Checked in', 'Yesterday', 'Agoda', FALSE, NULL),
('CV-2825', 'Arif Setiawan', 'arif.s@email.com', '+62 812-3004-8122', '406', 'Grand Deluxe', '2026-12-01', '2026-12-03', 2, 8400000, 'Checked out', 'Yesterday', 'Direct booking', FALSE, NULL);

INSERT IGNORE INTO housekeeping_tasks
(id, room_number, room_name, task, assigned, due_time, priority, done)
VALUES
('HK-01', '305', 'Grand Deluxe', 'Full room turnover & sanitization', 'Maya S.', 'Due 10:45 AM', 'High', FALSE),
('HK-02', '218', 'Deluxe Room', 'Anniversary floral & turndown setup', 'Lina P.', 'Due 11:15 AM', 'Normal', FALSE),
('HK-03', '406', 'Grand Deluxe', 'Smart thermostat & AC calibration', 'Budi K.', 'Due 12:00 PM', 'Attention', FALSE),
('HK-04', '512', 'Deluxe Room', 'Deep refresh & linen replacement', 'Sari W.', 'Due 01:30 PM', 'Normal', TRUE);
