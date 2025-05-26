const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  published: {
    type: Boolean,
    default: false
  },
  modules: [
    {
      title: {
        type: String,
        required: true
      },
      description: {
        type: String
      },
      lessons: [
        {
          title: {
            type: String,
            required: true
          },
          content: {
            type: String
          },
          videoUrl: {
            type: String
          },
          duration: {
            type: Number
          },
          order: {
            type: Number
          }
        }
      ]
    }
  ],
  enrolledStudents: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
      },
      enrolledAt: {
        type: Date,
        default: Date.now
      },
      progress: {
        type: Number,
        default: 0
      }
    }
  ],
  thumbnail: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('course', CourseSchema);
