-- FindBack Smart Lost & Found Platform
-- Sample Seed Data (Demo password for all seeded users: Password@123)

USE findback_db;

INSERT INTO categories (name, slug, description, icon) VALUES
  ('Electronics', 'electronics', 'Phones, laptops, headphones, chargers, and calculators', 'laptop'),
  ('Bags & Wallets', 'bags-wallets', 'Backpacks, purses, wallets, and pouches', 'briefcase'),
  ('IDs & Cards', 'ids-cards', 'Student IDs, transit passes, bank cards, and badges', 'credit-card'),
  ('Keys', 'keys', 'Dorm keys, car keys, keyrings, and fobs', 'key'),
  ('Books & Notes', 'books-notes', 'Textbooks, lab manuals, and notebooks', 'book-open'),
  ('Accessories', 'accessories', 'Glasses, watches, jewelry, and bottles', 'watch'),
  ('Other', 'other', 'Clothing, umbrellas, and miscellaneous belongings', 'package')
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  icon = VALUES(icon);

INSERT INTO users (full_name, email, password_hash, role, phone, department_or_community) VALUES
  ('Campus Admin', 'admin@findback.edu', '$2b$10$ntSab4qQCQASCOTyceOzDOUyAJJt.6vgYUGPK99ICeA2XdyozaOvS', 'admin', '+1-555-0100', 'Campus Security & Operations'),
  ('Aarav Sharma', 'aarav.student@findback.edu', '$2b$10$ntSab4qQCQASCOTyceOzDOUyAJJt.6vgYUGPK99ICeA2XdyozaOvS', 'student', '+1-555-0101', 'Computer Science'),
  ('Maya Lin', 'maya.student@findback.edu', '$2b$10$ntSab4qQCQASCOTyceOzDOUyAJJt.6vgYUGPK99ICeA2XdyozaOvS', 'student', '+1-555-0102', 'Mechanical Engineering'),
  ('Jordan Vance', 'jordan.finder@findback.edu', '$2b$10$ntSab4qQCQASCOTyceOzDOUyAJJt.6vgYUGPK99ICeA2XdyozaOvS', 'finder', '+1-555-0103', 'Main Library Helpdesk')
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  role = VALUES(role);

INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
SELECT u.id, c.id, 'found',
  'Dark Blue Backpack with TI-84 Calculator',
  'Found a dark blue canvas backpack left near Science Block Lecture Hall 3 with notebooks and a graphing calculator inside.',
  'Science Block · Corridor Desk',
  '2026-11-28',
  'What sticker or initials are written on the inside flap of the backpack?',
  'matched'
FROM users u, categories c
WHERE u.email = 'jordan.finder@findback.edu' AND c.slug = 'bags-wallets'
LIMIT 1;

INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
SELECT u.id, c.id, 'lost',
  'Navy Herschel Classic Backpack',
  'Navy blue backpack containing spiral engineering notebooks, TI-84 calculator, and a steel water bottle.',
  'Science Block · Lecture Hall 3',
  '2026-11-28',
  NULL,
  'matched'
FROM users u, categories c
WHERE u.email = 'aarav.student@findback.edu' AND c.slug = 'bags-wallets'
LIMIT 1;

INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
SELECT u.id, c.id, 'found',
  'Sony WH-1000XM5 Headphones',
  'Matte black wireless headphones inside a grey hard-shell zip case found near desk 24B.',
  'Main Library · 2nd Floor Study Hall',
  '2026-11-29',
  'What color USB-C cable or adapter is stored inside the zip pocket?',
  'open'
FROM users u, categories c
WHERE u.email = 'jordan.finder@findback.edu' AND c.slug = 'electronics'
LIMIT 1;

INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
SELECT u.id, c.id, 'lost',
  'Silver Keyring with Dorm Fob',
  'Three brass keys attached to a dark blue rubber fob and small carabiner near locker pavilion.',
  'Athletic Track & Locker Pavilion',
  '2026-11-27',
  NULL,
  'open'
FROM users u, categories c
WHERE u.email = 'maya.student@findback.edu' AND c.slug = 'keys'
LIMIT 1;
