const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Cook = require('./models/Cook');
const Meal = require('./models/Meal');
dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI ||
      process.env.MONGO_URI ||
      'mongodb://localhost:27017/ghar-ka-zaiqa'
    );
    // Remove any legacy user accounts that had role 'cook'
    await User.deleteMany({ role: 'cook' });

    const sampleCustomers = [
      {
        name: 'Talha',
        email: process.env.SAMPLE_CUSTOMER_EMAIL || 'qtalha796@gmail.com',
        password: process.env.SAMPLE_CUSTOMER_PASSWORD || 'SuperSecurePassword123!',
        phone: process.env.SAMPLE_CUSTOMER_PHONE || '03001234568',
        hostelName: 'Sample Hostel',
        roomNumber: '101'
      },
      {
        name: 'Aisha Khan',
        email: 'aisha@example.com',
        password: 'Customer123!',
        phone: '03001234569',
        hostelName: 'Green Hostel',
        roomNumber: '204'
      },
      {
        name: 'Hamza Ali',
        email: 'hamza@example.com',
        password: 'Customer123!',
        phone: '03001234570',
        hostelName: 'Metro Hostel',
        roomNumber: '305'
      },
      {
        name: 'Sara Ahmed',
        email: 'sara@example.com',
        password: 'Customer123!',
        phone: '03001234571',
        hostelName: 'Blue Hostel',
        roomNumber: '412'
      }
    ];

    for (const sampleCustomer of sampleCustomers) {
      const email = sampleCustomer.email.trim().toLowerCase();
      const hashedPassword = await bcrypt.hash(sampleCustomer.password, 12);
      const customer = await User.findOne({ email });

      if (customer) {
        customer.name = sampleCustomer.name;
        customer.password = hashedPassword;
        customer.phone = sampleCustomer.phone;
        customer.role = 'customer';
        customer.isActive = true;
        customer.tokenVersion = (customer.tokenVersion || 0) + 1;
        customer.resetOtpHash = undefined;
        customer.resetOtpExpires = undefined;
        customer.resetOtpAttempts = 0;
        customer.hostelDetails = {
          hostelName: sampleCustomer.hostelName,
          roomNumber: sampleCustomer.roomNumber
        };
        await customer.save();
      } else {
        await User.create({
          name: sampleCustomer.name,
          email,
          password: hashedPassword,
          phone: sampleCustomer.phone,
          role: 'customer',
          isActive: true,
          tokenVersion: 0,
          hostelDetails: {
            hostelName: sampleCustomer.hostelName,
            roomNumber: sampleCustomer.roomNumber
          }
        });
      }
    }

    await Cook.deleteMany();
    await Meal.deleteMany();

    // Create standalone chef profiles (no user accounts, no login)
    const cooks = await Cook.insertMany([
      {
        name: "Aunty Fatima",
        specialty: "Sindhi Biryani",
        bio: "Cooking traditional home food with love and care for over 20 years in Sukkur.",
        hygieneRating: 5
      },
      {
        name: "Chef Ahmed",
        specialty: "Daal Chawal & Qeema",
        bio: "Known for comforting, fresh, and budget-friendly traditional hostel meals.",
        hygieneRating: 4.8
      }
    ]);

    await Meal.insertMany([
      {
        title: "Chicken Biryani",
        description: "Authentic Sindhi Biryani with fragrant rice, raita, and fresh salad.",
        imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop",
        price: 300,
        cook: cooks[0]._id
      },
      {
        title: "Daal Chawal",
        description: "Comforting yellow daal with aromatic plain basmati rice and achar.",
        imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop",
        price: 300,
        cook: cooks[1]._id
      },
      {
        title: "Chicken Qeema",
        description: "Spicy chicken mince served with fresh tandoori roti.",
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop",
        price: 300,
        cook: cooks[1]._id
      }
    ]);

    console.log("✅ Standalone Chef profiles and meals successfully seeded!");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
