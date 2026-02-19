const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const resetCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Drop categories collection
    await db.collection('categories').drop();
    console.log('🗑️  Categories collection dropped');
    
    // Drop products collection too (since they reference categories)
    await db.collection('products').drop();
    console.log('🗑️  Products collection dropped');
    
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
    console.log('\n✅ Ready for fresh seed!');
    console.log('   Run: npm run seed');
    
  } catch (error) {
    if (error.codeName === 'NamespaceNotFound') {
      console.log('ℹ️  Collections already dropped or not found');
      console.log('\n✅ Ready for fresh seed!');
      console.log('   Run: npm run seed');
    } else {
      console.error('❌ Error:', error.message);
    }
    process.exit(0);
  }
};

resetCategories();