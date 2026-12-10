import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import db, { FOOD_CATEGORIES } from './db.js';

const DEFAULT_PASSWORD = 'password123';

function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

const seedUsers = [
  {
    name: 'Green Hearth Bistro',
    email: 'donor1@surplusfood.local',
    role: 'donor',
    phone: '+1-555-0101',
    area: 'Downtown',
  },
  {
    name: 'Golden Crust Bakery',
    email: 'donor2@surplusfood.local',
    role: 'donor',
    phone: '+1-555-0102',
    area: 'Midtown',
  },
  {
    name: 'Harbor Fresh Market',
    email: 'donor3@surplusfood.local',
    role: 'donor',
    phone: '+1-555-0103',
    area: 'Harbor District',
  },
  {
    name: 'Eastside Community Kitchen',
    email: 'receiver1@surplusfood.local',
    role: 'receiver',
    phone: '+1-555-0201',
    area: 'Eastside',
  },
  {
    name: 'Northgate Food Pantry',
    email: 'receiver2@surplusfood.local',
    role: 'receiver',
    phone: '+1-555-0202',
    area: 'Northgate',
  },
];

function buildListings(donorIds, receiverIds) {
  const [bistroId, bakeryId, marketId] = donorIds;
  const [eastsideId, northgateId] = receiverIds;

  return [
    // Expiring in ~1 hour
    {
      donor_id: bistroId,
      title: 'Roasted Vegetable Pasta Trays',
      category: 'Cooked Meals',
      quantity: '18 portions',
      area: 'Downtown',
      expiry_time: hoursFromNow(1),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(3),
    },
    {
      donor_id: bakeryId,
      title: 'Warm Rosemary Focaccia Loaves',
      category: 'Bakery',
      quantity: '12 loaves',
      area: 'Midtown',
      expiry_time: hoursFromNow(1),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(2),
    },
    {
      donor_id: bistroId,
      title: 'Lentil & Spinach Soup Containers',
      category: 'Cooked Meals',
      quantity: '24 bowls',
      area: 'Downtown',
      expiry_time: hoursFromNow(1.25),
      status: 'claimed',
      claimed_by: eastsideId,
      created_at: hoursAgo(4),
    },
    {
      donor_id: marketId,
      title: 'Fresh Berry Yogurt Parfaits',
      category: 'Dairy',
      quantity: '15 cups',
      area: 'Harbor District',
      expiry_time: hoursFromNow(1),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(2),
    },

    // Expiring in ~5 hours
    {
      donor_id: bistroId,
      title: 'Herb Grilled Chicken & Rice Boxes',
      category: 'Cooked Meals',
      quantity: '20 boxes',
      area: 'West End',
      expiry_time: hoursFromNow(5),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(1.5),
    },
    {
      donor_id: bakeryId,
      title: 'Assorted Sourdough & Baguettes',
      category: 'Bakery',
      quantity: '25 pieces',
      area: 'Midtown',
      expiry_time: hoursFromNow(5),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(2),
    },
    {
      donor_id: marketId,
      title: 'Ripe Bananas & Red Apples Crate',
      category: 'Fruits and Vegetables',
      quantity: '14 kg',
      area: 'Harbor District',
      expiry_time: hoursFromNow(5),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(3),
    },
    {
      donor_id: marketId,
      title: 'Baby Spinach & Kale Salad Bags',
      category: 'Fruits and Vegetables',
      quantity: '16 bags',
      area: 'Eastside',
      expiry_time: hoursFromNow(5.5),
      status: 'claimed',
      claimed_by: northgateId,
      created_at: hoursAgo(3),
    },
    {
      donor_id: bakeryId,
      title: 'Whole Grain Dinner Rolls',
      category: 'Bakery',
      quantity: '40 rolls',
      area: 'Northgate',
      expiry_time: hoursFromNow(4.5),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(1),
    },
    {
      donor_id: bistroId,
      title: 'Vegetable Curry & Basmati Trays',
      category: 'Cooked Meals',
      quantity: '16 portions',
      area: 'Downtown',
      expiry_time: hoursFromNow(5),
      status: 'collected',
      claimed_by: eastsideId,
      created_at: hoursAgo(6),
    },

    // Expiring tomorrow (~18–30 hours)
    {
      donor_id: marketId,
      title: 'Organic Whole Milk Cartons (1L)',
      category: 'Dairy',
      quantity: '24 cartons',
      area: 'Harbor District',
      expiry_time: hoursFromNow(22),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(1),
    },
    {
      donor_id: marketId,
      title: 'Cheddar & Mozzarella Cheese Blocks',
      category: 'Dairy',
      quantity: '10 kg',
      area: 'West End',
      expiry_time: hoursFromNow(28),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(2),
    },
    {
      donor_id: marketId,
      title: 'Plain Greek Yogurt Tubs',
      category: 'Dairy',
      quantity: '18 tubs',
      area: 'Midtown',
      expiry_time: hoursFromNow(24),
      status: 'claimed',
      claimed_by: eastsideId,
      created_at: hoursAgo(4),
    },
    {
      donor_id: marketId,
      title: 'Heirloom Tomatoes & Bell Peppers',
      category: 'Fruits and Vegetables',
      quantity: '12 kg',
      area: 'Harbor District',
      expiry_time: hoursFromNow(20),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(1.5),
    },
    {
      donor_id: marketId,
      title: 'Carrots, Potatoes & Onions Sacks',
      category: 'Fruits and Vegetables',
      quantity: '30 kg',
      area: 'Northgate',
      expiry_time: hoursFromNow(30),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(5),
    },
    {
      donor_id: bakeryId,
      title: 'Cinnamon Brioche & Croissants',
      category: 'Bakery',
      quantity: '30 pastries',
      area: 'Midtown',
      expiry_time: hoursFromNow(18),
      status: 'collected',
      claimed_by: northgateId,
      created_at: hoursAgo(8),
    },
    {
      donor_id: marketId,
      title: 'Canned Chickpeas & Black Beans Cases',
      category: 'Packaged Food',
      quantity: '48 cans',
      area: 'Eastside',
      expiry_time: hoursFromNow(26),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(2),
    },
    {
      donor_id: marketId,
      title: 'Whole Wheat Pasta & Tomato Sauce Packs',
      category: 'Packaged Food',
      quantity: '25 packs',
      area: 'Downtown',
      expiry_time: hoursFromNow(29),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(3),
    },
    {
      donor_id: bistroId,
      title: 'Sealed Oat Granola & Nut Bars',
      category: 'Packaged Food',
      quantity: '60 bars',
      area: 'West End',
      expiry_time: hoursFromNow(24),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(1),
    },
    {
      donor_id: marketId,
      title: 'Basmati Rice Bags (2kg)',
      category: 'Packaged Food',
      quantity: '20 bags',
      area: 'Northgate',
      expiry_time: hoursFromNow(27),
      status: 'available',
      claimed_by: null,
      created_at: hoursAgo(2.5),
    },
  ];
}

export function seedDatabase() {
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password, role, phone, area)
    VALUES (@name, @email, @password, @role, @phone, @area)
  `);

  const insertListing = db.prepare(`
    INSERT INTO food_listings (
      donor_id, title, category, quantity, area, expiry_time, status, claimed_by, created_at
    )
    VALUES (
      @donor_id, @title, @category, @quantity, @area, @expiry_time, @status, @claimed_by, @created_at
    )
  `);

  const preparedUsers = seedUsers.map((user) => ({
    ...user,
    password: bcrypt.hashSync(DEFAULT_PASSWORD, 10),
  }));

  const runSeed = db.transaction(() => {
    db.prepare('DELETE FROM food_listings').run();
    db.prepare('DELETE FROM users').run();

    const hasSequence = db
      .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'sqlite_sequence'")
      .get();
    if (hasSequence) {
      db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('users', 'food_listings')").run();
    }

    const donorIds = [];
    const receiverIds = [];

    for (const user of preparedUsers) {
      const result = insertUser.run(user);
      const id = Number(result.lastInsertRowid);
      if (user.role === 'donor') {
        donorIds.push(id);
      } else {
        receiverIds.push(id);
      }
    }

    const listings = buildListings(donorIds, receiverIds);
    for (const listing of listings) {
      if (!FOOD_CATEGORIES.includes(listing.category)) {
        throw new Error(`Invalid category: ${listing.category}`);
      }
      insertListing.run(listing);
    }
  });

  runSeed();

  const userSummary = db
    .prepare('SELECT role, COUNT(*) AS count FROM users GROUP BY role ORDER BY role')
    .all();
  const listingSummary = db
    .prepare('SELECT status, COUNT(*) AS count FROM food_listings GROUP BY status ORDER BY status')
    .all();
  const categorySummary = db
    .prepare('SELECT category, COUNT(*) AS count FROM food_listings GROUP BY category ORDER BY category')
    .all();

  console.log('Seed completed successfully.');
  console.log('Users:', userSummary);
  console.log('Listings by status:', listingSummary);
  console.log('Listings by category:', categorySummary);
}

/**
 * Seeds the database automatically on startup when no users exist yet.
 */
export function seedIfEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if ((row?.count ?? 0) === 0) {
    console.log('Database has no users; running initial demo seed...');
    seedDatabase();
    return true;
  }
  return false;
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  seedDatabase();
}
