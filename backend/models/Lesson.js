const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['video', 'text', 'quiz', 'assignment'],
    default: 'video'
  },
  content: {
    video: {
      url: String,
      duration: Number,
      thumbnail: String,
      provider: {
        type: String,
        enum: ['youtube', 'vimeo', 'custom', 'cloudinary'],
        default: 'cloudinary'
      }
    },
    text: {
      content: String,
      attachments: [{
        title: String,
        url: String,
        type: String
      }]
    },
    quiz: {
      questions: [{
        question: String,
        options: [String],
        correctAnswer: Number,
        explanation: String
      }],
      passingScore: {
        type: Number,
        default: 70
      },
      timeLimit: Number // in minutes
    },
    assignment: {
      description: String,
      requirements: [String],
      dueDate: Date,
      maxScore: Number,
      submissionType: {
        type: String,
        enum: ['file', 'text', 'link'],
        default: 'file'
      }
    }
  },
  materials: [{
    title: String,
    type: {
      type: String,
      enum: ['pdf', 'video', 'link', 'file', 'image']
    },
    url: String,
    description: String,
    size: Number
  }],
  isFree: {
    type: Boolean,
    default: false
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  duration: {
    type: Number, // in minutes
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  completionRate: {
    type: Number,
    default: 0
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  nextLesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  tags: [String],
  seo: {
    metaTitle: String,
    metaDescription: String
  }
}, {
  timestamps: true
});

// Generate slug from title
lessonSchema.pre('save', function(next) {
  if (!this.isModified('title')) return next();
  
  this.slug = this.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  
  next();
});

// Virtual for duration in hours
lessonSchema.virtual('durationHours').get(function() {
  return Math.round((this.duration / 60) * 10) / 10;
});

module.exports = mongoose.model('Lesson', lessonSchema); 