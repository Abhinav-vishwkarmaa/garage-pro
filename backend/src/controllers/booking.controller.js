const Booking = require('../models/booking.model');
const Garage = require('../models/garage.model');
const User = require('../models/user.model');

exports.createBooking = async (req, res) => {
  const { garageId, serviceId, pickupAddress, scheduledDate } = req.body;

  const garage = await Garage.findById(garageId);
  if (!garage || garage.approvalStatus !== 'APPROVED') {
    return res.status(404).json({ success: false, error: 'Garage not found or not approved' });
  }

  const booking = await Booking.create({
    userId: req.user._id,
    garageId,
    serviceId,
    pickupAddress,
    scheduledDate,
  });

  res.status(201).json({ success: true, data: booking });
};

exports.getBookings = async (req, res) => {
  let query;

  if (req.user.role === 'ADMIN') {
    const filter = req.query.garageId ? { garageId: req.query.garageId } : {};
    query = Booking.find(filter);
  } else if (req.user.role === 'GARAGE_OWNER') {
    if (req.query.garageId) {
      // Drill-down for a specific garage
      const garage = await Garage.findById(req.query.garageId);
      if (!garage || garage.owner.toString() !== req.user.id) {
        return res.status(401).json({ success: false, error: 'Not authorized for this unit' });
      }
      query = Booking.find({ garageId: req.query.garageId });
    } else {
      // Global overview for all owned garages
      const myGarages = await Garage.find({ owner: req.user.id });
      const garageIds = myGarages.map(g => g._id);
      query = Booking.find({ garageId: { $in: garageIds } });
    }
  } else if (req.user.role === 'DELIVERY_STAFF') {
    query = Booking.find({ assignedStaff: req.user.id });
  } else {
    query = Booking.find({ userId: req.user.id });
  }

  const bookings = await query.populate('garageId serviceId userId assignedStaff');
  res.status(200).json({ success: true, count: bookings.length, data: bookings });
};

exports.updateBookingStatus = async (req, res) => {
  const { status, assignedStaff } = req.body;
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking not found' });
  }

  const garage = await Garage.findById(booking.garageId);

  // Validate permission to update status
  if (req.user.role === 'GARAGE_OWNER' && garage.owner.toString() !== req.user.id) {
    return res.status(401).json({ success: false, error: 'Not authorized to update this booking' });
  } else if (req.user.role === 'DELIVERY_STAFF' && booking.assignedStaff?.toString() !== req.user.id) {
    return res.status(401).json({ success: false, error: 'Not authorized to update this booking' });
  } else if (req.user.role === 'USER') {
    return res.status(401).json({ success: false, error: 'Users cannot update booking status' });
  }

  // Strict Status Transition Logic
  const validTransitions = {
    'PENDING': ['ACCEPTED', 'REJECTED'],
    'ACCEPTED': ['PICKUP_ASSIGNED'],
    'PICKUP_ASSIGNED': ['PICKED_UP'],
    'PICKED_UP': ['IN_SERVICE'],
    'IN_SERVICE': ['COMPLETED'],
    'COMPLETED': ['OUT_FOR_DELIVERY'],
    'OUT_FOR_DELIVERY': ['DELIVERED'],
    'REJECTED': [],
    'DELIVERED': []
  };

  if (!validTransitions[booking.status].includes(status)) {
    return res.status(400).json({ 
      success: false, 
      error: `Invalid transition from ${booking.status} to ${status}` 
    });
  }

  // Assign staff logic
  if (status === 'PICKUP_ASSIGNED') {
    if (!assignedStaff) {
      return res.status(400).json({ success: false, error: 'Staff must be assigned' });
    }
    const staff = await User.findById(assignedStaff);
    if (!staff || staff.role !== 'DELIVERY_STAFF') {
      return res.status(400).json({ success: false, error: 'Invalid delivery staff' });
    }
    booking.assignedStaff = assignedStaff;
  }

  booking.status = status;
  await booking.save();

  res.status(200).json({ success: true, data: booking });
};

exports.getBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('garageId serviceId userId assignedStaff');
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking not found' });
  }
  res.status(200).json({ success: true, data: booking });
};
