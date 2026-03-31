const mongoose = require('mongoose');

const garageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  location: {
    address: { type: String, required: true },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  approvalStatus: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  contactNumber: { type: String, required: true },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Garage', garageSchema);
