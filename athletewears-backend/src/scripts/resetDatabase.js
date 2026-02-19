const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const resetDatabase = async () => {
  try {
    // Connect with exact case
    const uri = process.env.MONGODB_URI;
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');
    
    // Get database name from URI
    const dbName = mongoose.connection.name;
    console.log(`📊 Database: ${dbName}`);
    
    // Drop the entire database
    await mongoose.connection.dropDatabase();
    console.log(`🗑️  Database "${dbName}" dropped successfully`);
    
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 Connection closed');
    
    console.log('🎉 Database reset complete!');
    console.log('Now run: npm run seed');
    
  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
    process.exit(1);
  }
};

resetDatabase();