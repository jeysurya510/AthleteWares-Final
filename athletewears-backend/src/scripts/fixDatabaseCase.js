const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');

dotenv.config();

const fixDatabaseCase = async () => {
  const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017');
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    // List all databases
    const adminDb = client.db('admin');
    const result = await adminDb.admin().listDatabases();
    
    console.log('\n📊 Databases found:');
    result.databases.forEach(db => {
      console.log(`   - ${db.name}`);
    });
    
    // Check for athleteWears vs athletewears
    const athleteWearsExists = result.databases.some(db => db.name === 'athleteWears');
    const athletewearsExists = result.databases.some(db => db.name === 'athletewears');
    
    console.log('\n🔍 Database check:');
    console.log(`   athleteWears exists: ${athleteWearsExists}`);
    console.log(`   athletewears exists: ${athletewearsExists}`);
    
    if (athleteWearsExists) {
      console.log('\n⚠️  Found: athleteWears (with capital W)');
      console.log('   Updating .env to use correct case...');
      
      // Update .env file programmatically
      const fs = require('fs');
      let envContent = fs.readFileSync('.env', 'utf8');
      envContent = envContent.replace(
        /MONGODB_URI=.*/,
        'MONGODB_URI=mongodb://localhost:27017/athleteWears'
      );
      fs.writeFileSync('.env', envContent);
      
      console.log('✅ .env updated to: mongodb://localhost:27017/athleteWears');
    }
    
    if (athletewearsExists) {
      console.log('\n✅ Found: athletewears (all lowercase)');
      console.log('   Using: mongodb://localhost:27017/athletewears');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.close();
    console.log('\n🔌 Connection closed');
  }
};

fixDatabaseCase();