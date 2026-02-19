const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const cleanupIndexes = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Get existing indexes
    const existingIndexes = await db.collection('categories').indexes();
    console.log('\n📊 Existing indexes:');
    existingIndexes.forEach(index => {
      console.log(`   - ${index.name}: ${JSON.stringify(index.key)}`);
    });
    
    // Check and drop problematic indexes
    const indexesToDrop = ['name_1', 'name_gender_unique'];
    
    for (const indexName of indexesToDrop) {
      try {
        await db.collection('categories').dropIndex(indexName);
        console.log(`✅ Dropped index: ${indexName}`);
      } catch (error) {
        if (error.codeName === 'IndexNotFound') {
          console.log(`ℹ️  Index ${indexName} not found`);
        } else {
          console.log(`ℹ️  Could not drop ${indexName}: ${error.message}`);
        }
      }
    }
    
    // Create compound index (name + gender) if it doesn't exist
    const hasNameGenderIndex = existingIndexes.some(
      index => index.name === 'name_gender_unique' || 
              JSON.stringify(index.key) === '{"name":1,"gender":1}'
    );
    
    if (!hasNameGenderIndex) {
      await db.collection('categories').createIndex(
        { name: 1, gender: 1 },
        { unique: true, name: 'name_gender_unique' }
      );
      console.log('✅ Created compound unique index on "name + gender"');
    } else {
      console.log('✅ Compound index "name + gender" already exists');
    }
    
    // Check slug index
    const hasSlugIndex = existingIndexes.some(
      index => index.name === 'slug_1' || 
              JSON.stringify(index.key) === '{"slug":1}'
    );
    
    if (!hasSlugIndex) {
      await db.collection('categories').createIndex(
        { slug: 1 },
        { unique: true, name: 'slug_unique' }
      );
      console.log('✅ Created unique index on "slug"');
    } else {
      console.log('✅ Unique index on "slug" already exists');
    }
    
    // Final index list
    const finalIndexes = await db.collection('categories').indexes();
    console.log('\n🎯 Final indexes:');
    finalIndexes.forEach(index => {
      console.log(`   - ${index.name}: ${JSON.stringify(index.key)}`);
    });
    
    await mongoose.connection.close();
    console.log('\n🔌 Connection closed');
    console.log('\n✅ Indexes are ready!');
    console.log('   Now run: npm run seed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

cleanupIndexes();