const fs = require('fs');
const path = require('path');

// Check if .env file exists, if not create from example
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  console.log('📝 Creating .env file from env.example...');
  fs.copyFileSync(envExamplePath, envPath);
  console.log('✅ .env file created successfully!');
  console.log('⚠️  Please update the .env file with your actual credentials.');
}

// Start the server
console.log('🚀 Starting CodeDevh Backend Server...');
require('./server.js'); 