require('dotenv').config();
const mongoose = require('mongoose');
const Listing  = require('./models/Listing');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected');

  // Approve listings with no status field
  const r1 = await Listing.updateMany(
    { status: { $exists: false } },
    { $set: { status: 'approved' } }
  );
  console.log('Fixed missing status:', r1.modifiedCount, 'listings');

  // Approve listings with null status
  const r2 = await Listing.updateMany(
    { status: null },
    { $set: { status: 'approved' } }
  );
  console.log('Fixed null status:', r2.modifiedCount, 'listings');

  // Approve listings that are pending (seeded ones)
  const r3 = await Listing.updateMany(
    { status: 'pending' },
    { $set: { status: 'approved' } }
  );
  console.log('Fixed pending status:', r3.modifiedCount, 'listings');

  const total = await Listing.countDocuments({ status: 'approved' });
  console.log('✅ Total approved listings now:', total);

  process.exit(0);
};

run().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});