const express = require('express');
const { 
  createBooking, 
  getBookings, 
  getBooking, 
  updateBookingStatus 
} = require('../controllers/booking.controller');
const { auth, authorize } = require('../middleware/auth.middleware');
const router = express.Router();

router.route('/')
  .post(auth, authorize('USER', 'ADMIN'), createBooking)
  .get(auth, getBookings);

router.route('/:id')
  .get(auth, getBooking)
  .patch(auth, authorize('GARAGE_OWNER', 'DELIVERY_STAFF', 'ADMIN'), updateBookingStatus);

module.exports = router;
