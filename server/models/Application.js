const mongoose = require('mongoose');

const STATUS_OPTIONS = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];
const JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    position: {
      type: String,
      required: [true, 'Job position is required'],
      trim: true,
      maxlength: [120, 'Job position cannot exceed 120 characters'],
    },
    status: {
      type: String,
      enum: {
        values: STATUS_OPTIONS,
        message: `Status must be one of: ${STATUS_OPTIONS.join(', ')}`,
      },
      default: 'Applied',
      required: true,
    },
    appliedDate: {
      type: Date,
      required: [true, 'Applied date is required'],
      default: Date.now,
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: `Job type must be one of: ${JOB_TYPES.join(', ')}`,
      },
      default: 'Full-time',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Notes cannot exceed 5000 characters'],
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters'],
      default: '',
      validate: {
        validator: (value) => {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Job URL must be a valid http or https URL',
      },
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ user: 1, appliedDate: -1 });
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, company: 1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUS_OPTIONS = STATUS_OPTIONS;
module.exports.JOB_TYPES = JOB_TYPES;
