const User = require('../models/User');

// Creates the admin account once, using values from .env
const seedAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set, skipping admin seed');
    return;
  }
  const exists = await User.findOne({ email });
  if (exists) return;

  await User.create({
    name: process.env.ADMIN_NAME || 'QuickFix Admin',
    email,
    password,
    role: 'admin',
    isApproved: true,
  });
  console.log(`Admin created: ${email}`);
};

module.exports = seedAdmin;
