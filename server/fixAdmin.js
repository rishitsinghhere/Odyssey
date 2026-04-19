require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Remove any broken admin accounts
  await User.deleteMany({ email: 'admin@odyssey.com' });
  console.log('🗑️  Cleared old admin');

  // Hash password manually — bypasses any pre-save hook issues
  const hashedPassword = await bcrypt.hash('Admin@Odyssey2025', 10);

  // Insert directly
  await User.collection.insertOne({
    name:      'Odyssey Admin',
    email:     'admin@odyssey.com',
    password:  hashedPassword,
    role:      'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log('✅ Admin created successfully');
  console.log('   Email:    admin@odyssey.com');
  console.log('   Password: Admin@Odyssey2025');
  console.log('   Role:     admin');

  // Verify it works
  const found = await User.findOne({ email: 'admin@odyssey.com' });
  const match = await bcrypt.compare('Admin@Odyssey2025', found.password);
  console.log('🔑 Password check:', match ? '✅ WORKS' : '❌ STILL BROKEN');

  process.exit(0);
};

run().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});