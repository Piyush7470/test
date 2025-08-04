# CodeDevh Backend Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (v5 or higher)
- Git

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
The backend will automatically create a `.env` file from `env.example` when you first run it. However, you should update it with your actual credentials:

```bash
# Copy environment file
cp env.example .env

# Edit the .env file with your credentials
nano .env  # or use your preferred editor
```

### 3. Required Environment Variables

#### Essential (Required)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/codedevh

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Optional (For Full Features)
```env
# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Cloudinary Configuration (File Uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The database will be created automatically when the server starts

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your `.env` file

### 5. Test the Setup
```bash
# Test environment and database connection
npm test

# Start the development server
npm run dev

# Or start production server
npm start
```

### 6. Verify Installation
- Server should start on `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`
- You should see: `✅ Connected to MongoDB`

## 🔧 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm test` - Test environment and database connection

## 📁 Project Structure

```
backend/
├── models/          # Database schemas
├── routes/          # API endpoints
├── middleware/      # Authentication & validation
├── utils/           # Helper functions
├── server.js        # Main server file
├── start.js         # Startup script
├── test-server.js   # Test script
├── .env             # Environment variables
└── package.json     # Dependencies
```

## 🔐 Authentication

The backend uses JWT-based authentication with three user roles:
- **Admin**: Full access to all features
- **Instructor**: Can manage courses and lessons
- **Student**: Can enroll in courses and track progress

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset request
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Get all published courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (Instructor/Admin)
- `PUT /api/courses/:id` - Update course (Instructor/Admin)
- `POST /api/courses/:id/enroll` - Enroll in course (Student)

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/enrolled-courses` - Get enrolled courses

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/analytics` - Detailed analytics
- `POST /api/admin/settings` - Update site settings

## 🚨 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Ensure MongoDB is running
   - Check your `MONGODB_URI` in `.env`
   - For Atlas: Ensure your IP is whitelisted

2. **Port Already in Use**
   - Change `PORT` in `.env`
   - Or kill the process using the port

3. **JWT Secret Missing**
   - Set a strong `JWT_SECRET` in `.env`
   - Use a random string of at least 32 characters

4. **Email Not Working**
   - Check SMTP credentials in `.env`
   - For Gmail: Use App Password, not regular password
   - Ensure 2FA is enabled on your email account

### Getting Help

1. Run the test script: `npm test`
2. Check the console for error messages
3. Verify all environment variables are set
4. Ensure MongoDB is running and accessible

## 🔄 Development Workflow

1. Make changes to your code
2. The server will auto-reload (in dev mode)
3. Test your changes via API endpoints
4. Use Postman or similar tool for API testing

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Set up proper MongoDB connection
4. Configure reverse proxy (nginx)
5. Use PM2 or similar process manager
6. Set up SSL certificates
7. Configure proper CORS settings

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Run `npm test` to verify setup
3. Check the console logs for errors
4. Ensure all dependencies are installed 