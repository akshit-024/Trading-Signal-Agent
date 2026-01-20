import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../../.env') });

const debugMongoDB = async () => {
  try {
    console.log('\n🔍 MONGODB DEBUG TOOL');
    console.log('═══════════════════════════════════════\n');

    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI;
    console.log(`📌 Connecting to: ${mongoURI}\n`);
    
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB\n');

    // Get all users
    const allUsers = await User.find({});
    console.log(`📊 TOTAL USERS IN DATABASE: ${allUsers.length}\n`);

    if (allUsers.length === 0) {
      console.log('⚠️  No users found in database!\n');
    } else {
      console.log('👥 ALL REGISTERED USERS:');
      console.log('───────────────────────────────────────');
      allUsers.forEach((user, index) => {
        console.log(`\n${index + 1}. User ID: ${user._id}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Name: ${user.firstName} ${user.lastName}`);
        console.log(`   Created: ${user.createdAt}`);
        console.log(`   Updated: ${user.updatedAt}`);
      });
    }

    // Get collection info
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log(`\n\n📦 COLLECTIONS IN DATABASE:`);
    collections.forEach(col => {
      console.log(`   - ${col.name}`);
    });

    // Check Users collection details
    const usersCount = await User.countDocuments();
    console.log(`\n\n📈 USERS COLLECTION STATS:`);
    console.log(`   Total Documents: ${usersCount}`);

    // Disconnect
    await mongoose.disconnect();
    console.log('\n\n✅ Debug complete\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Debug error:', error.message);
    process.exit(1);
  }
};

debugMongoDB();
