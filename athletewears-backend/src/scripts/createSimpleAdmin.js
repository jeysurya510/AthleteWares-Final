const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const createSimpleAdmin = async () => {
  try {
    // Connect to MongoDB
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/athletewears';
    console.log(`🔗 Connecting to: ${uri}`);
    
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');
    
    // Get User model
    const User = mongoose.model('User', new mongoose.Schema({
      name: String,
      email: String,
      password: String,
      role: String,
      phone: String,
      isEmailVerified: Boolean,
      isActive: Boolean
    }));
    
    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const staffPassword = await bcrypt.hash('Staff@123', salt);
    const editorPassword = await bcrypt.hash('Editor@123', salt);
    
    // Create users directly in MongoDB (bypassing Mongoose hooks)
    const db = mongoose.connection.db;
    
    // Check if users already exist
    const existingAdmin = await db.collection('users').findOne({ email: 'admin@athletewears.com' });
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);
    } else {
      // Insert admin user
      await db.collection('users').insertOne({
        name: 'Super Admin',
        email: 'admin@athletewears.com',
        password: adminPassword,
        role: 'admin',
        phone: '9876543210',
        isEmailVerified: true,
        isActive: true,
        preferences: {
          language: 'en',
          currency: 'INR',
          newsletter: false
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✅ Admin user created');
    }
    
    // Check staff user
    const existingStaff = await db.collection('users').findOne({ email: 'staff@athletewears.com' });
    if (!existingStaff) {
      await db.collection('users').insertOne({
        name: 'Staff User',
        email: 'staff@athletewears.com',
        password: staffPassword,
        role: 'staff',
        phone: '9876543211',
        isEmailVerified: true,
        isActive: true,
        preferences: {
          language: 'en',
          currency: 'INR',
          newsletter: false
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✅ Staff user created');
    }
    
    // Check editor user
    const existingEditor = await db.collection('users').findOne({ email: 'editor@athletewears.com' });
    if (!existingEditor) {
      await db.collection('users').insertOne({
        name: 'Editor User',
        email: 'editor@athletewears.com',
        password: editorPassword,
        role: 'editor',
        phone: '9876543212',
        isEmailVerified: true,
        isActive: true,
        preferences: {
          language: 'en',
          currency: 'INR',
          newsletter: false
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✅ Editor user created');
    }
    
    // List all admin users
    const adminUsers = await db.collection('users').find({
      role: { $in: ['admin', 'staff', 'editor'] }
    }).toArray();
    
    console.log('\n👑 Admin Users in database:');
    adminUsers.forEach(user => {
      console.log(`   - ${user.email} (${user.role})`);
    });
    
    console.log('\n🔐 Test Credentials:');
    console.log('   Admin: admin@athletewears.com / Admin@123');
    console.log('   Staff: staff@athletewears.com / Staff@123');
    console.log('   Editor: editor@athletewears.com / Editor@123');
    
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

createSimpleAdmin();