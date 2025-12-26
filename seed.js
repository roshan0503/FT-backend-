import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Transaction from './models/Transaction.js';

dotenv.config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('📡 Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Transaction.deleteMany({});
        console.log('🗑️  Cleared existing data');

        console.log('\n✅ Database cleared successfully!\n');
        console.log('💡 Your database is now ready. You can:');
        console.log('   1. Start the backend server: npm run dev');
        console.log('   2. Start the frontend server');
        console.log('   3. Go to /signup to create your first founder account\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
