require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/User');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Must use .select('+password') because of select: false
  const user = await User.findOne({ email: 'admin@odyssey.com' }).select('+password');

  if (!user) {
    console.log('❌ Admin not found in DB');
    process.exit(1);
  }

  console.log('✅ Admin found:', user.email, '| Role:', user.role);
  console.log('   Password hash exists:', !!user.password);

  const match = await bcrypt.compare('Admin@Odyssey2025', user.password);
  console.log('🔑 Password match:', match ? '✅ CORRECT' : '❌ WRONG');

  process.exit(0);
};

run().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});