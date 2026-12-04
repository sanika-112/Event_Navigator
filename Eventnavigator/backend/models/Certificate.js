const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    certificateType: {
      type: String,
      enum: ['Participation', 'Merit', 'Winner', 'Runner Up', 'Coordinator'],
      default: 'Participation',
    },
    verificationCode: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      default: 'Certificate of Academic Excellence',
    },
    issuedByInstitution: {
      type: String,
      default: '',
    },
    studentName: {
      type: String,
      required: true,
    },
    eventTitle: {
      type: String,
      required: true,
    },
    eventDate: {
      type: String,
      default: '',
    },
    position: {
      type: String,
      default: '',
    },
    downloadUrl: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

certificateSchema.index({ student: 1, event: 1 });

module.exports = mongoose.model('Certificate', certificateSchema);
