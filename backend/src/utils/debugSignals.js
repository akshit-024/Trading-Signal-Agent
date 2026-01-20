import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Signal from '../models/Signal.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../../.env') });

const debugSignals = async () => {
  try {
    console.log('\n🔍 SIGNALS & USER MAPPING DEBUG\n');

    await mongoose.connect(process.env.MONGODB_URI);

    const allUsers = await User.find({});
    
    for (const user of allUsers) {
      console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`👤 USER: ${user.email}`);
      console.log(`   User ID: ${user._id}`);
      console.log(`   Name: ${user.firstName} ${user.lastName}`);
      
      const signals = await Signal.find({ userId: user._id });
      console.log(`   📊 Signals: ${signals.length}`);
      
      if (signals.length > 0) {
        signals.slice(0, 3).forEach((sig, i) => {
          console.log(`      ${i + 1}. ${sig.ticker} - ${sig.signal.toUpperCase()} (${sig.createdAt.toLocaleString('en-IN')})`);
        });
        if (signals.length > 3) {
          console.log(`      ... and ${signals.length - 3} more`);
        }
      }
    }

    console.log(`\n\n📦 TOTAL SIGNALS IN DATABASE: ${await Signal.countDocuments()}`);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

debugSignals();
