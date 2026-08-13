const { query, initSchema } = require('./db');
const { hashPassword } = require('../utils/auth');

async function seed() {
  console.log('🌱 Starting RateHub Database Seeding...');
  await initSchema();

  // Clean existing tables in correct order
  console.log('🧹 Clearing previous records...');
  await query('DELETE FROM ratings');
  await query('DELETE FROM stores');
  await query('DELETE FROM users');

  // Shared hashed passwords
  const adminPassHash = await hashPassword('Admin@12345');
  const ownerPassHash = await hashPassword('Owner@12345');
  const userPassHash = await hashPassword('User@12345');

  console.log('👤 Seeding Users...');
  
  // 1. Users (Names between 20 and 60 chars)
  const usersToInsert = [
    // Admin
    {
      name: 'System Administrator Officer', // 28 chars
      email: 'admin@ratehub.com',
      password_hash: adminPassHash,
      address: 'Suite 900, 100 Financial Center Blvd, New York, NY 10005',
      role: 'admin',
    },
    // Store Owners
    {
      name: 'Dr. Sarah Elizabeth Jenkins', // 27 chars
      email: 'sarah.apex@ratehub.com',
      password_hash: ownerPassHash,
      address: '742 Evergreen Terrace, Suite 100, Springfield, OR 97477',
      role: 'owner',
    },
    {
      name: 'Marcus Aurelius Sterling', // 24 chars
      email: 'marcus.tech@ratehub.com',
      password_hash: ownerPassHash,
      address: '450 Innovation Parkway, Tech District, Austin, TX 78701',
      role: 'owner',
    },
    {
      name: 'Elena Rostova-Bloomfield', // 24 chars
      email: 'elena.bloom@ratehub.com',
      password_hash: ownerPassHash,
      address: '1288 Artisan Market Way, Downtown, Seattle, WA 98101',
      role: 'owner',
    },
    {
      name: 'Benjamin Harrison Vance', // 23 chars
      email: 'benjamin.owner@ratehub.com',
      password_hash: ownerPassHash,
      address: '220 Harbor View Road, Fisherman Wharf, San Francisco, CA 94133',
      role: 'owner',
    },
    // Normal Users
    {
      name: 'Alexander Wright-Montgomery', // 27 chars
      email: 'alexander.wright@ratehub.com',
      password_hash: userPassHash,
      address: '320 Oak Ridge Avenue, Apartment 4B, Boston, MA 02108',
      role: 'user',
    },
    {
      name: 'Sophia Marie Rodriguez-Cruz', // 27 chars
      email: 'sophia.rodriguez@ratehub.com',
      password_hash: userPassHash,
      address: '512 Sunset Boulevard, Unit 12, Los Angeles, CA 90028',
      role: 'user',
    },
    {
      name: 'Jonathan Edward Campbell', // 24 chars
      email: 'jonathan.campbell@ratehub.com',
      password_hash: userPassHash,
      address: '884 Pine Meadow Drive, Chicago, IL 60611',
      role: 'user',
    },
    {
      name: 'Emily Charlotte Davies-Lee', // 26 chars
      email: 'emily.davies@ratehub.com',
      password_hash: userPassHash,
      address: '1050 Maplewood Street, Denver, CO 80202',
      role: 'user',
    },
    {
      name: 'Michael Brandon Richardson', // 26 chars
      email: 'michael.richardson@ratehub.com',
      password_hash: userPassHash,
      address: '674 Highland Avenue, Atlanta, GA 30308',
      role: 'user',
    },
    {
      name: 'Victoria Grace Kensington', // 25 chars
      email: 'victoria.grace@ratehub.com',
      password_hash: userPassHash,
      address: '900 Ocean Drive, Penthouse 3, Miami, FL 33139',
      role: 'user',
    },
  ];

  const createdUsers = [];
  for (const u of usersToInsert) {
    const res = await query(
      `INSERT INTO users (name, email, password_hash, address, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, email, role`,
      [u.name, u.email, u.password_hash, u.address, u.role]
    );
    let userRow = res.rows[0];
    if (!userRow && res.lastID) {
      const fetched = await query('SELECT id, name, email, role FROM users WHERE id = $1', [res.lastID]);
      userRow = fetched.rows[0];
    }
    createdUsers.push(userRow);
  }

  console.log(`✅ Seeded ${createdUsers.length} Users.`);

  const ownerSarah = createdUsers.find((u) => u.email === 'sarah.apex@ratehub.com');
  const ownerMarcus = createdUsers.find((u) => u.email === 'marcus.tech@ratehub.com');
  const ownerElena = createdUsers.find((u) => u.email === 'elena.bloom@ratehub.com');
  const ownerBenjamin = createdUsers.find((u) => u.email === 'benjamin.owner@ratehub.com');

  console.log('🏪 Seeding Stores...');
  
  // 2. Stores
  const storesToInsert = [
    {
      name: 'Apex Gourmet Bistro & Artisan Cafe',
      email: 'contact@apexbistro.com',
      address: '742 Evergreen Terrace, Suite 100, Springfield, OR 97477',
      owner_id: ownerSarah?.id,
    },
    {
      name: 'NovaTech Electronics & Gadget Hub',
      email: 'support@novatechelectronics.com',
      address: '450 Innovation Parkway, Tech District, Austin, TX 78701',
      owner_id: ownerMarcus?.id,
    },
    {
      name: 'Botanica Organic Herb & Wellness Co',
      email: 'hello@botanicawellness.com',
      address: '1288 Artisan Market Way, Downtown, Seattle, WA 98101',
      owner_id: ownerElena?.id,
    },
    {
      name: 'Harbor Mist Seafood & Coastal Grill',
      email: 'reservations@harbormistgrill.com',
      address: '220 Harbor View Road, Fisherman Wharf, San Francisco, CA 94133',
      owner_id: ownerBenjamin?.id,
    },
    {
      name: 'Urban Thread Luxury Apparel & Tailors',
      email: 'concierge@urbanthreadstyle.com',
      address: '580 Michigan Avenue, Magnificent Mile, Chicago, IL 60611',
      owner_id: null, // Unassigned store demonstration
    },
  ];

  const createdStores = [];
  for (const s of storesToInsert) {
    const res = await query(
      `INSERT INTO stores (name, email, address, owner_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, email`,
      [s.name, s.email, s.address, s.owner_id]
    );
    let storeRow = res.rows[0];
    if (!storeRow && res.lastID) {
      const fetched = await query('SELECT id, name, email FROM stores WHERE id = $1', [res.lastID]);
      storeRow = fetched.rows[0];
    }
    createdStores.push(storeRow);
  }

  console.log(`✅ Seeded ${createdStores.length} Stores.`);

  console.log('⭐ Seeding Ratings & Reviews...');
  
  // 3. Ratings (user_id, store_id, rating, comment)
  const normalUsers = createdUsers.filter((u) => u.role === 'user');
  
  const sampleRatings = [
    // Store 1: Apex Bistro (High ratings: 5, 5, 4, 5, 4 -> ~4.6)
    { userIdx: 0, storeIdx: 0, rating: 5, comment: 'Exceptional artisanal espresso and the pastry selection is out of this world!' },
    { userIdx: 1, storeIdx: 0, rating: 5, comment: 'Cozy atmosphere, very attentive staff, and the truffle risotto is a masterpiece.' },
    { userIdx: 2, storeIdx: 0, rating: 4, comment: 'Great ambience for casual meetings. Service was slightly slow during lunch peak.' },
    { userIdx: 3, storeIdx: 0, rating: 5, comment: 'Consistently top-tier coffee roast. The sourdough sandwiches are delicious.' },
    { userIdx: 4, storeIdx: 0, rating: 4, comment: 'Loved the acoustic music evening. Will definitely be bringing friends here.' },

    // Store 2: NovaTech Electronics (Ratings: 5, 4, 3, 5, 4 -> ~4.2)
    { userIdx: 0, storeIdx: 1, rating: 5, comment: 'Super knowledgeable technicians! Fixed my laptop battery issue in under an hour.' },
    { userIdx: 1, storeIdx: 1, rating: 4, comment: 'Huge inventory of custom PC parts. Prices are very competitive with online retailers.' },
    { userIdx: 2, storeIdx: 1, rating: 3, comment: 'Good product range, but parking at this location can be tricky on weekends.' },
    { userIdx: 3, storeIdx: 1, rating: 5, comment: 'Bought my ultra-wide monitor here. Excellent warranty service and helpful demos.' },
    { userIdx: 5, storeIdx: 1, rating: 4, comment: 'Clean modern layout. Tech staff was patient answering all my cable questions.' },

    // Store 3: Botanica Organic (Ratings: 5, 5, 4, 5, 5 -> ~4.8)
    { userIdx: 0, storeIdx: 2, rating: 5, comment: 'Purest organic essential oils and herbal teas in town. Very peaceful environment.' },
    { userIdx: 1, storeIdx: 2, rating: 5, comment: 'The personalized wellness consultation was wonderful. Highly recommend Elena!' },
    { userIdx: 2, storeIdx: 2, rating: 4, comment: 'Fresh herbal bouquets and natural soaps. Packaging is 100% eco-friendly.' },
    { userIdx: 4, storeIdx: 2, rating: 5, comment: 'My go-to spot for organic skincare and loose-leaf chamomile tea.' },
    { userIdx: 5, storeIdx: 2, rating: 5, comment: 'Beautiful interior, soothing aromas, and genuine passion from the owner.' },

    // Store 4: Harbor Mist Seafood (Ratings: 4, 4, 3, 5 -> ~4.0)
    { userIdx: 1, storeIdx: 3, rating: 4, comment: 'Fresh catch of the day was cooked to perfection. Sunset views over the bay are stunning.' },
    { userIdx: 2, storeIdx: 3, rating: 4, comment: 'Clam chowder bread bowl was hearty and rich. Outdoor heated patio is great.' },
    { userIdx: 3, storeIdx: 3, rating: 3, comment: 'Good seafood, but reservation wait time was 25 minutes past our booking.' },
    { userIdx: 5, storeIdx: 3, rating: 5, comment: 'Grilled sea bass with lemon herb butter was divine. Best wine pairing advice.' },

    // Store 5: Urban Thread Luxury (Ratings: 5, 4, 4 -> ~4.3)
    { userIdx: 0, storeIdx: 4, rating: 5, comment: 'Bespoke tailoring service is second to none. The fit on my suit is flawless.' },
    { userIdx: 3, storeIdx: 4, rating: 4, comment: 'Premium fabric selection and complimentary champagne while browsing.' },
    { userIdx: 4, storeIdx: 4, rating: 4, comment: 'Sophisticated boutique aesthetic. Quality matches high-end European standards.' },
  ];

  let insertedRatingsCount = 0;
  for (const r of sampleRatings) {
    const user = normalUsers[r.userIdx];
    const store = createdStores[r.storeIdx];
    if (user && store) {
      await query(
        `INSERT INTO ratings (user_id, store_id, rating, comment, created_at, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (user_id, store_id) DO NOTHING`,
        [user.id, store.id, r.rating, r.comment]
      );
      insertedRatingsCount++;
    }
  }

  console.log(`✅ Seeded ${insertedRatingsCount} Ratings.`);
  console.log('\n=============================================================');
  console.log('🎉 RateHub Database Seed Complete!');
  console.log('=============================================================');
  console.log('🔑 DEMO ACCOUNTS FOR EVALUATOR:');
  console.log('-------------------------------------------------------------');
  console.log('👑 Admin:        admin@ratehub.com            / Admin@12345');
  console.log('🏪 Store Owner:  sarah.apex@ratehub.com       / Owner@12345  (Apex Bistro)');
  console.log('🏪 Store Owner:  marcus.tech@ratehub.com      / Owner@12345  (NovaTech)');
  console.log('🏪 Store Owner:  elena.bloom@ratehub.com      / Owner@12345  (Botanica)');
  console.log('👤 Normal User:  alexander.wright@ratehub.com / User@12345');
  console.log('👤 Normal User:  sophia.rodriguez@ratehub.com / User@12345');
  console.log('=============================================================\n');
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Seeding error:', err);
      process.exit(1);
    });
}

module.exports = { seed };
