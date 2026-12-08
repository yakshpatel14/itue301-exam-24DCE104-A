require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const SEED_HUBS = [
  {
    name: 'Anand Central Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad West Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Surat Express Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    for (const hubData of SEED_HUBS) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $set: hubData },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }
    console.log(`Seeded ${SEED_HUBS.length} hubs (including 1 non-operational hub).`);

    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Delivery Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876500001',
        role: 'agent',
      });
      console.log('Created sample agent account: agent@swiftparcel.in / Agent@123');
    } else {
      console.log('Sample agent account already exists.');
    }

    const adminEmail = 'admin@swiftparcel.in';
    const existingAdmin = await Customer.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedAdminPassword = await bcrypt.hash('Admin@123', 10);
      await Customer.create({
        name: 'SwiftParcel Admin',
        email: adminEmail,
        password: hashedAdminPassword,
        phone: '9876500000',
        role: 'admin',
      });
      console.log('Created sample admin account: admin@swiftparcel.in / Admin@123');
    } else {
      console.log('Sample admin account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exit(1);
  }
}

seedDatabase();
