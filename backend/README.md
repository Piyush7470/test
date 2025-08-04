# CodeDevh Backend API

A comprehensive Node.js/Express.js backend API for the CodeDevh learning platform.

## Features

- 🔐 **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin, Instructor, Student)
  - Email verification
  - Password reset functionality

- 📚 **Course Management**
  - CRUD operations for courses
  - Lesson management with different types (video, text, quiz, assignment)
  - Course enrollment and progress tracking
  - Course ratings and reviews

- 👥 **User Management**
  - User registration and profile management
  - Role-based user types
  - Student progress tracking
  - Instructor profiles

- 💼 **Placement Services**
  - Job posting and management
  - Student applications
  - Application status tracking

- 📧 **Email System**
  - Email verification
  - Course notifications
  - Announcement emails
  - Certificate delivery

- 📁 **File Management**
  - Cloudinary integration for file uploads
  - Support for images, videos, PDFs
  - Avatar and course thumbnail uploads

- 📊 **Analytics & Admin**
  - Dashboard statistics
  - User analytics
  - Course performance metrics
  - System logs

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **File Upload**: Multer + Cloudinary
- **Email**: Nodemailer
- **Validation**: Express-validator
- **Security**: Helmet, CORS, Rate limiting

## Prerequisites

- Node.js (v16 or higher)
- MongoDB
- Cloudinary account
- SMTP email service (Gmail, SendGrid, etc.)

## Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/codedevh
   JWT_SECRET=your-super-secret-jwt-key
   FRONTEND_URL=http://localhost:3000
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

4. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Verify email address
- `POST /api/auth/forgot-password` - Send password reset email
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Change password
- `GET /api/users/enrolled-courses` - Get enrolled courses
- `GET /api/users/certificates` - Get user certificates

### Courses
- `GET /api/courses` - Get all published courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create new course (Instructor/Admin)
- `PUT /api/courses/:id` - Update course (Instructor/Admin)
- `DELETE /api/courses/:id` - Delete course (Instructor/Admin)
- `POST /api/courses/:id/enroll` - Enroll in course
- `GET /api/courses/:id/progress` - Get course progress
- `POST /api/courses/:id/complete-lesson` - Mark lesson as completed

### Lessons
- `GET /api/lessons/course/:courseId` - Get lessons for course
- `GET /api/lessons/:id` - Get lesson by ID
- `POST /api/lessons` - Create new lesson (Instructor)
- `PUT /api/lessons/:id` - Update lesson (Instructor)
- `DELETE /api/lessons/:id` - Delete lesson (Instructor)
- `POST /api/lessons/:id/quiz-submit` - Submit quiz answers
- `POST /api/lessons/:id/assignment-submit` - Submit assignment

### Placements
- `GET /api/placements` - Get all active placements
- `GET /api/placements/:id` - Get placement by ID
- `POST /api/placements` - Create new placement (Admin)
- `PUT /api/placements/:id` - Update placement (Admin)
- `DELETE /api/placements/:id` - Delete placement (Admin)
- `POST /api/placements/:id/apply` - Apply for placement
- `GET /api/placements/my-applications` - Get user applications

### Files
- `POST /api/files/upload` - Upload single file
- `POST /api/files/upload-multiple` - Upload multiple files
- `DELETE /api/files/:publicId` - Delete file
- `POST /api/files/upload-avatar` - Upload user avatar
- `POST /api/files/upload-course-thumbnail` - Upload course thumbnail
- `POST /api/files/upload-video` - Upload video file

### Email
- `POST /api/email/send-announcement` - Send announcement (Admin)
- `POST /api/email/send-course-notification` - Send course notification
- `POST /api/email/send-welcome` - Send welcome email (Admin)
- `POST /api/email/send-certificate` - Send certificate email
- `GET /api/email/templates` - Get email templates (Admin)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/analytics` - Get detailed analytics
- `GET /api/admin/settings` - Get admin settings
- `POST /api/admin/settings` - Update admin settings
- `POST /api/admin/backup` - Create database backup
- `GET /api/admin/logs` - Get system logs

## Database Models

### User
- Basic info (name, email, password)
- Role-based access (admin, instructor, student)
- Profile information
- Enrolled courses with progress tracking
- Certificates

### Course
- Course details and metadata
- Instructor relationship
- Lessons and curriculum
- Enrollment tracking
- Ratings and reviews
- SEO information

### Lesson
- Lesson content (video, text, quiz, assignment)
- Course relationship
- Materials and resources
- Progress tracking

### Placement
- Job details and requirements
- Company information
- Application tracking
- Status management

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Different permissions for different user types
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: Protection against abuse
- **CORS Configuration**: Secure cross-origin requests
- **Helmet**: Security headers
- **Password Hashing**: Bcrypt for password security

## File Upload

The API supports file uploads through Cloudinary:

- **Supported Formats**: Images (JPG, PNG, GIF, WebP), Videos (MP4, WebM, AVI), Documents (PDF, DOC, DOCX, TXT)
- **File Size Limit**: 50MB per file
- **Batch Upload**: Up to 10 files at once
- **Automatic Optimization**: Cloudinary handles image/video optimization

## Email System

The email system supports multiple templates:

- **Welcome Email**: For new user registration
- **Email Verification**: For account verification
- **Password Reset**: For password recovery
- **Course Enrollment**: Confirmation emails
- **Course Completion**: Certificate delivery
- **Announcements**: General platform announcements

## Error Handling

The API includes comprehensive error handling:

- **Validation Errors**: Detailed validation messages
- **Authentication Errors**: Clear auth failure messages
- **Database Errors**: Proper error logging
- **File Upload Errors**: Upload-specific error messages

## Development

### Scripts
```bash
npm run dev          # Start development server with nodemon
npm start           # Start production server
npm test            # Run tests (when implemented)
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | Yes |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `FRONTEND_URL` | Frontend application URL | Yes |
| `SMTP_HOST` | SMTP server host | Yes |
| `SMTP_PORT` | SMTP server port | Yes |
| `SMTP_USER` | SMTP username | Yes |
| `SMTP_PASS` | SMTP password | Yes |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Yes |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes |

## Deployment

### Production Checklist

1. **Environment Variables**: Set all required environment variables
2. **Database**: Use production MongoDB instance
3. **File Storage**: Configure Cloudinary production settings
4. **Email**: Use production SMTP service
5. **Security**: Change JWT secret and other sensitive keys
6. **CORS**: Update CORS settings for production domain
7. **Rate Limiting**: Adjust rate limits for production traffic

### Recommended Deployment Platforms

- **Heroku**: Easy deployment with add-ons
- **Railway**: Simple deployment with automatic scaling
- **DigitalOcean**: Full control over server
- **AWS**: Scalable cloud infrastructure

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository. 