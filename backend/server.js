// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const vision = require('@google-cloud/vision');
const mongoose = require('mongoose');

mongoose.connect(process.env.DATABASE_URL)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('Error connecting to MongoDB:', err));
  // Add these two lines temporarily for testing
const { checkAndSendNotifications } = require('./services/notificationService');
checkAndSendNotifications();

const keyFilename = 'your-key-file.json'; // Make sure this is your correct key file
const visionClient = new vision.ImageAnnotatorClient({ keyFilename });
const upload = multer({ storage: multer.memoryStorage() });
const app = express();
const port = 8080;

app.use(cors());
app.use(express.json()); // <-- ADD THIS LINE to parse JSON bodies

// backend/server.js

// ... (other code)

// --- ROUTES ---
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products')); // <-- ADD THIS LINE

// ... (the rest of your server code)

app.listen(port, () => {
  console.log(`✅ Server is running and listening on http://localhost:${port}`);
});