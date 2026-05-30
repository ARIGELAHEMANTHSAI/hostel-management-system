const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/hostel_management')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Hostel Management API with Database!' });
});

// REGISTER ROUTE - Make sure this is present
app.post('/api/auth/register', async (req, res) => {
    console.log('📝 Register request received for:', req.body.email);
    try {
        const { name, email, password, role } = req.body;
        
        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'student'
        });
        
        await user.save();
        
        // Create token
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            'my_secret_key',
            { expiresIn: '7d' }
        );
        
        res.json({
            success: true,
            message: 'Registration successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: error.message });
    }
});

// LOGIN ROUTE
app.post('/api/auth/login', async (req, res) => {
    console.log('🔐 Login request for:', req.body.email);
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            'my_secret_key',
            { expiresIn: '7d' }
        );
        
        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Rooms API
app.get('/api/rooms', (req, res) => {
    res.json([
        { id: 1, roomNumber: '101', floor: 1, type: 'single', capacity: 1, rent: 5000, status: 'available' },
        { id: 2, roomNumber: '102', floor: 1, type: 'double', capacity: 2, rent: 8000, status: 'occupied' },
        { id: 3, roomNumber: '201', floor: 2, type: 'single', capacity: 1, rent: 5500, status: 'available' }
    ]);
});

// Create admin user
const createAdminIfNotExists = async () => {
    const adminExists = await User.findOne({ email: 'admin@hostel.com' });
    if (!adminExists) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const admin = new User({
            name: 'Administrator',
            email: 'admin@hostel.com',
            password: hashedPassword,
            role: 'admin'
        });
        await admin.save();
        console.log('✅ Admin user created!');
        console.log('📧 Email: admin@hostel.com');
        console.log('🔑 Password: admin123');
    }
};

// Start server
const PORT = 4000;
app.listen(PORT, async () => {
    await createAdminIfNotExists();
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📝 Register endpoint: http://localhost:${PORT}/api/auth/register`);
    console.log(`🔐 Login endpoint: http://localhost:${PORT}/api/auth/login`);
});