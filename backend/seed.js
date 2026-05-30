const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/hostel_management');
    console.log('Connected to MongoDB');
    
    const adminExists = await User.findOne({ email: 'admin@hostel.com' });
    if (!adminExists) {
      // Hash password manually
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const admin = new User({
        name: 'Admin User',
        email: 'admin@hostel.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      await admin.save();
      console.log('✅ Admin created successfully!');
      console.log('📧 Email: admin@hostel.com');
      console.log('🔑 Password: admin123');
    } else {
      console.log('✅ Admin already exists');
    }
    process.exit();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

createAdmin();