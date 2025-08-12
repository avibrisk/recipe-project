// Main server entry point
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import routes
const recipeRoutes = require('./routes/recipeRoutes');
const tagRoutes = require('./routes/tagRoutes');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// --- Database Connection ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/recipeApp';
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- API Routes ---
app.use('/api/recipes', recipeRoutes);
app.use('/api/tags', tagRoutes);

// Root endpoint for health check
app.get('/', (req, res) => {
  res.send('Recipe App Backend is running!');
});

// --- Server Listening ---
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});