import bcrypt from 'bcrypt';
import pool, { withTransaction } from '../config/db.js';

const DEMO_PASSWORD = 'Password@123';

async function seedDatabase() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await withTransaction(async (conn) => {
    const categories = [
      ['Electronics', 'electronics', 'Phones, laptops, headphones, chargers, and calculators', 'laptop'],
      ['Bags & Wallets', 'bags-wallets', 'Backpacks, purses, wallets, and pouches', 'briefcase'],
      ['IDs & Cards', 'ids-cards', 'Student IDs, transit passes, bank cards, and badges', 'credit-card'],
      ['Keys', 'keys', 'Dorm keys, car keys, keyrings, and fobs', 'key'],
      ['Books & Notes', 'books-notes', 'Textbooks, lab manuals, and notebooks', 'book-open'],
      ['Accessories', 'accessories', 'Glasses, watches, jewelry, and bottles', 'watch'],
      ['Other', 'other', 'Clothing, umbrellas, and miscellaneous belongings', 'package'],
    ];

    for (const [name, slug, description, icon] of categories) {
      await conn.execute(
        `INSERT INTO categories (name, slug, description, icon)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE description = VALUES(description), icon = VALUES(icon)`,
        [name, slug, description, icon]
      );
    }

    const users = [
      ['Campus Admin', 'admin@findback.edu', passwordHash, 'admin', '+1-555-0100', 'Campus Security & Operations'],
      ['Aarav Sharma', 'aarav.student@findback.edu', passwordHash, 'student', '+1-555-0101', 'Computer Science'],
      ['Maya Lin', 'maya.student@findback.edu', passwordHash, 'student', '+1-555-0102', 'Mechanical Engineering'],
      ['Jordan Vance', 'jordan.finder@findback.edu', passwordHash, 'finder', '+1-555-0103', 'Main Library Helpdesk'],
    ];

    for (const [fullName, email, hash, role, phone, dept] of users) {
      await conn.execute(
        `INSERT INTO users (full_name, email, password_hash, role, phone, department_or_community)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), role = VALUES(role)`,
        [fullName, email, hash, role, phone, dept]
      );
    }

    const [[existingItemsCount]] = await conn.execute('SELECT COUNT(*) AS count FROM items');
    if (existingItemsCount.count > 0) {
      console.log('[DB Seed] Categories and demo users synced; items already exist, skipping sample items.');
      return;
    }

    const [[aarav]] = await conn.execute('SELECT id FROM users WHERE email = ?', ['aarav.student@findback.edu']);
    const [[maya]] = await conn.execute('SELECT id FROM users WHERE email = ?', ['maya.student@findback.edu']);
    const [[jordan]] = await conn.execute('SELECT id FROM users WHERE email = ?', ['jordan.finder@findback.edu']);

    const [catRows] = await conn.execute('SELECT id, slug FROM categories');
    const catMap = Object.fromEntries(catRows.map((c) => [c.slug, c.id]));

    const [foundBackpackRes] = await conn.execute(
      `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
       VALUES (?, ?, 'found', ?, ?, ?, ?, ?, 'matched')`,
      [
        jordan.id,
        catMap['bags-wallets'],
        'Dark Blue Backpack with TI-84 Calculator',
        'Found a dark blue canvas backpack left near Science Block Lecture Hall 3 with notebooks and a graphing calculator inside.',
        'Science Block · Corridor Desk',
        '2026-11-28',
        'What sticker or initials are written on the inside flap of the backpack?',
      ]
    );

    const [lostBackpackRes] = await conn.execute(
      `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
       VALUES (?, ?, 'lost', ?, ?, ?, ?, NULL, 'matched')`,
      [
        aarav.id,
        catMap['bags-wallets'],
        'Navy Herschel Classic Backpack',
        'Navy blue backpack containing spiral engineering notebooks, TI-84 calculator, and a steel water bottle.',
        'Science Block · Lecture Hall 3',
        '2026-11-28',
      ]
    );

    const [foundHeadphonesRes] = await conn.execute(
      `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
       VALUES (?, ?, 'found', ?, ?, ?, ?, ?, 'open')`,
      [
        jordan.id,
        catMap['electronics'],
        'Sony WH-1000XM5 Headphones',
        'Matte black wireless headphones inside a grey hard-shell zip case found near desk 24B.',
        'Main Library · 2nd Floor Study Hall',
        '2026-11-29',
        'What color USB-C cable or adapter is stored inside the zip pocket?',
      ]
    );

    await conn.execute(
      `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
       VALUES (?, ?, 'found', ?, ?, ?, ?, ?, 'open')`,
      [
        jordan.id,
        catMap['ids-cards'],
        'University Student ID & Transit Card',
        'Blue lanyard with campus access card and metro pass handed to North Cafeteria desk.',
        'North Cafeteria Entrance',
        '2026-11-30',
        'What is the last 4 digits of the student ID printed on the front?',
      ]
    );

    await conn.execute(
      `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
       VALUES (?, ?, 'lost', ?, ?, ?, ?, NULL, 'open')`,
      [
        maya.id,
        catMap['keys'],
        'Silver Keyring with Dorm Fob',
        'Three brass keys attached to a dark blue rubber fob and small carabiner near locker pavilion.',
        'Athletic Track & Locker Pavilion',
        '2026-11-27',
      ]
    );

    await conn.execute(
      `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, verification_question, status)
       VALUES (?, ?, 'found', ?, ?, ?, ?, ?, 'returned')`,
      [
        jordan.id,
        catMap['accessories'],
        'Ray-Ban Clubmaster Glasses Case',
        'Black leather fold case found on the Bus Bay 2 waiting bench and returned after verification.',
        'Bus Bay 2 · West Campus Gate',
        '2026-11-26',
        'What color cleaning cloth is inside the case?',
      ]
    );

    const [claimRes] = await conn.execute(
      `INSERT INTO claims (item_id, claimant_id, verification_answer, proof_notes, status)
       VALUES (?, ?, ?, ?, 'pending')`,
      [
        foundBackpackRes.insertId,
        aarav.id,
        'There is a silver Robotics Club sticker and initials A.S. in black marker.',
        'My TI-84 also has a blue battery cover.',
      ]
    );

    await conn.execute(
      `INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id, is_read)
       VALUES
       (?, 'claim_received', 'New ownership claim received', 'Aarav Sharma submitted a claim for Dark Blue Backpack with TI-84 Calculator.', 'claim', ?, 0),
       (?, 'possible_match', 'Possible match found', 'Your lost report matched a found item near Science Block.', 'item', ?, 0)`,
      [jordan.id, claimRes.insertId, aarav.id, lostBackpackRes.insertId]
    );

    const [convRes] = await conn.execute(
      `INSERT INTO conversations (item_id, claim_id, initiator_id, recipient_id)
       VALUES (?, ?, ?, ?)`,
      [foundBackpackRes.insertId, claimRes.insertId, aarav.id, jordan.id]
    );

    await conn.execute(
      `INSERT INTO messages (conversation_id, sender_id, body, is_read)
       VALUES
       (?, ?, 'Hi Jordan, I submitted a claim for the blue backpack from Science Block!', 1),
       (?, ?, 'Hi Aarav, thanks! Reviewing your verification answer shortly.', 0)`,
      [convRes.insertId, aarav.id, convRes.insertId, jordan.id]
    );

    // Reference unused variable gracefully
    void foundHeadphonesRes;
  });

  console.log('[DB Seed] Sample data inserted successfully. Demo password: Password@123');
}

seedDatabase()
  .then(() => pool.end())
  .catch((error) => {
    console.error('[DB Seed] Failed:', error.message);
    process.exit(1);
  });
