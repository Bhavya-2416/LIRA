const mongoose = require('mongoose');

const IssueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title for the issue'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description for the issue']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Garbage Accumulation', 'Potholes', 'Overflowing Drains', 'Streetlight Issue', 'Water Leakage', 'Other']
  },
  location: {
    type: String,
    required: [true, 'Please specify the location']
  },
  latitude: {
    type: Number
  },
  longitude: {
    type: Number
  },
  photoUrl: {
    type: String,
    required: [true, 'Please upload a photo showing the issue']
  },
  reporter: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'resolved'],
    default: 'pending'
  },
  resolvedPhotoUrl: {
    type: String
  },
  resolutionNotes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  }
});

module.exports = mongoose.model('Issue', IssueSchema);
