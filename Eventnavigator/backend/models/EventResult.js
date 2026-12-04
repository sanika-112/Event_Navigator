const mongoose = require('mongoose');

const winnerSchema = new mongoose.Schema(
  {
    position: {
      type: String,
      required: true,
      enum: ['First', 'Second', 'Third', 'Runner Up', 'Consolation', 'Special Mention', 'Winner'],
    },
    title: {
      type: String,
      required: true, // e.g. "1st Place - Autonomous Drone System"
    },
    participantName: {
      type: String,
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    institution: {
      type: String,
      default: '',
    },
    prize: {
      type: String,
      default: '', // e.g. "Gold Medal & ₹25,000"
    },
    remarks: {
      type: String,
      default: '',
    },
  },
  { _id: true }
);

const eventResultSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      unique: true,
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    announcementNotes: {
      type: String,
      default: '',
    },
    winners: [winnerSchema],
    isPublished: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('EventResult', eventResultSchema);
