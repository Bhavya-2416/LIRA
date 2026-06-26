const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors({
  origin: '*', // Allow all origins for local development testing
  credentials: true
}));

// Serve static assets from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/issues', require('./routes/issues'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running healthy' });
});

// Serve frontend in production (optional, since we'll run client dev server)
// But let's build the API server to listen on PORT
const PORT = process.env.PORT || 5000;

// Seed admin user automatically
const seedAdmin = async () => {
  try {
    const adminEmail = 'admin@lira.com';
    const adminExists = await User.findOne({ email: adminEmail });
    
    if (!adminExists) {
      console.log('Seeding admin user...');
      await User.create({
        name: 'LIRA Admin',
        email: adminEmail,
        password: 'AdminLira2026!',
        role: 'admin'
      });
      console.log('Admin user seeded successfully (admin@lira.com / AdminLira2026!)');
    }
  } catch (error) {
    console.error('Error seeding admin user:', error.message);
  }
};

const server = app.listen(PORT, async () => {
  console.log(`Server running in development mode on port ${PORT}`);
  await seedAdmin();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
