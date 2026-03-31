const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  garageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Garage',
    required: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  pickupAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true }
  },
  scheduledDate: { type: Date, required: true },
  status: {
    type: String,
    enum: [
      'PENDING',
      'ACCEPTED',
      'PICKUP_ASSIGNED',
      'PICKED_UP',
      'IN_SERVICE',
      'COMPLETED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'REJECTED'
    ],
    default: 'PENDING'
  },
  assignedStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'FAILED'],
    default: 'PENDING'
  }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
