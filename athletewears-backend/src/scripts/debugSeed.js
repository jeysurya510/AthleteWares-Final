const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const debugSeed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Check collections
    const collections = await db.listCollections().toArray();
    console.log('\n📁 Collections in database:');
    collections.forEach(col => console.log(`   - ${col.name}`));
    
    // Count documents
    console.log('\n📊 Document counts:');
    
    if (collections.some(c => c.name === 'categories')) {
      const categoryCount = await db.collection('categories').countDocuments();
      console.log(`   Categories: ${categoryCount}`);
    }
    
    if (collections.some(c => c.name === 'products')) {
      const productCount = await db.collection('products').countDocuments();
      console.log(`   Products: ${productCount}`);
    }
    
    if (collections.some(c => c.name === 'users')) {
      const userCount = await db.collection('users').countDocuments();
      console.log(`   Users: ${userCount}`);
      
      // Check admin users
      const adminUsers = await db.collection('users').find({
        role: { $in: ['admin', 'staff', 'editor'] }
      }).toArray();
      
      console.log(`\n👑 Admin users (${adminUsers.length}):`);
      adminUsers.forEach(user => {
        console.log(`   - ${user.email} (${user.role})`);
      });
    }
    
    // Sample data
    console.log('\n🎯 Sample data:');
    
    if (collections.some(c => c.name === 'categories')) {
      const sampleCategories = await db.collection('categories').find({}).limit(3).toArray();
      console.log('   Sample categories:');
      sampleCategories.forEach(cat => {
        console.log(`     - ${cat.name} (${cat.gender}) - ${cat.slug}`);
      });
    }
    
    if (collections.some(c => c.name === 'products')) {
      const sampleProducts = await db.collection('products').find({}).limit(2).toArray();
      console.log('   Sample products:');
      sampleProducts.forEach(prod => {
        console.log(`     - ${prod.name} - ₹${prod.price}`);
        console.log(`       Variants: ${prod.variants?.length || 0}`);
      });
    }
    
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

debugSeed();