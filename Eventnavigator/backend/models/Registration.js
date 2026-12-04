const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student is required'],
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required'],
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    registrationStatus: {
      type: String,
      enum: ['Registered', 'Cancelled', 'Waitlisted', 'Attended', 'Absent'],
      default: 'Registered',
    },
    paymentStatus: {
      type: String,
      enum: ['Free', 'Paid', 'Pending', 'Waived'],
      default: 'Free',
    },
    attendanceStatus: {
      type: String,
      enum: ['Pending', 'Present', 'Absent'],
      default: 'Pending',
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate registrations for the same student and event
registrationSchema.index({ student: 1, event: 1 }, { unique: true });
registrationSchema.index({ event: 1, registrationStatus: 1 });
registrationSchema.index({ student: 1, registrationStatus: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
