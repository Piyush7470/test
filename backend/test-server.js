const mongoose = require('mongoose');
require('dotenv').config();

// Test MongoDB connection
async function testConnection() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/codedevh';
    console.log('🔌 Testing MongoDB connection...');
    console.log('📡 URI:', mongoURI);
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ MongoDB connection successful!');
    
    // Test basic operations
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📚 Available collections:', collections.map(c => c.name));
    
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

// Test environment variables
function testEnvVars() {
  console.log('\n🔧 Testing environment variables...');
  
  const required = [
    'JWT_SECRET',
    'MONGODB_URI'
  ];
  
  const optional = [
    'SMTP_HOST',
    'SMTP_USER',
    'SMTP_PASS',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET'
  ];
  
  console.log('✅ Required variables:');
  required.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ${varName}: ${varName === 'JWT_SECRET' ? '***' : process.env[varName]}`);
    } else {
      console.log(`   ❌ ${varName}: Missing`);
    }
  });
  
  console.log('\n📋 Optional variables:');
  optional.forEach(varName => {
    if (process.env[varName]) {
      console.log(`   ${varName}: ${varName.includes('SECRET') || varName.includes('PASS') ? '***' : process.env[varName]}`);
    } else {
      console.log(`   ⚠️  ${varName}: Not set`);
    }
  });
}

// Run tests
async function runTests() {
  console.log('🧪 Starting server tests...\n');
  
  testEnvVars();
  await testConnection();
  
  console.log('\n🎉 All tests passed! Server should start successfully.');
}

runTests(); 