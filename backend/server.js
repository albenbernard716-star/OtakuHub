
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

// Authentication routes
const authRoutes = require('./routes/authRoutes');

app.use('/api/auth', authRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('OtakuHub API is running!');
});

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`OtakuHub server running on port ${PORT}`);
  });
};

startServer();
