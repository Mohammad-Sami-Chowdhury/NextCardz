// createAdmin.js - Run this to create/reset admin
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => {
  console.error('❌ Connection failed:', err);
  process.exit(1);
});

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  avatar: String
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const createAdmin = async () => {
  try {
    const email = 'admin@nextcardz.com';
    const password = 'next240107';
    const name = 'admin';

    console.log('\n🔍 Checking for existing admin...');
    
    // Delete existing admin if exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      await User.deleteOne({ email });
      console.log('🗑️  Deleted existing admin');
    }

    // Hash password manually
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('\n🔐 Password hashed successfully');

    // Create new admin
    const admin = await User.create({
      name: name,
      email: email,
      password: hashedPassword,
      role: 'admin',
      avatar: null
    });


    // Test password verification
    const isMatch = await bcrypt.compare(password, admin.password);
    console.log('🧪 Password verification test:', isMatch ? '✅ PASSED' : '❌ FAILED');

    // Fetch and display the created user
    const savedUser = await User.findOne({ email }).select('+password');
    console.log('\n📊 Saved user details:');
    console.log('   ID:', savedUser._id);
    console.log('   Email:', savedUser.email);
    console.log('   Role:', savedUser.role);
    console.log('   Password hash length:', savedUser.password.length);

    console.log('\n✨ Now try logging in via Postman!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
};

createAdmin();