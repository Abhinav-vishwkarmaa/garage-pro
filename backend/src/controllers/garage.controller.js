const Garage = require('../models/garage.model');
const User = require('../models/user.model');

exports.createGarage = async (req, res) => {
  // Check if user already owns a garage
  const existingGarage = await Garage.findOne({ owner: req.user._id });
  if (existingGarage) {
    return res.status(400).json({ success: false, error: 'User already owns a garage' });
  }

  const garage = await Garage.create({
    ...req.body,
    owner: req.user._id,
  });

  res.status(201).json({ success: true, data: garage });
};

exports.getGarages = async (req, res) => {
  const garages = await Garage.find({ approvalStatus: 'APPROVED' });
  res.status(200).json({ success: true, count: garages.length, data: garages });
};

exports.getGarage = async (req, res) => {
  const garage = await Garage.findById(req.params.id);
  if (!garage) {
    return res.status(404).json({ success: false, error: 'Garage not found' });
  }
  res.status(200).json({ success: true, data: garage });
};

exports.updateGarage = async (req, res) => {
  let garage = await Garage.findById(req.params.id);

  if (!garage) {
    return res.status(404).json({ success: false, error: 'Garage not found' });
  }

  // Make sure user is garage owner
  if (garage.owner.toString() !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(401).json({ success: false, error: 'User not authorized to update this garage' });
  }

  garage = await Garage.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: garage });
};

exports.approveGarage = async (req, res) => {
  const { status } = req.body; // APPROVED or REJECTED

  if (!['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid status' });
  }

  const garage = await Garage.findByIdAndUpdate(req.params.id, {
    approvalStatus: status
  }, {
    new: true,
    runValidators: true,
  });

  if (!garage) {
    return res.status(404).json({ success: false, error: 'Garage not found' });
  }

  res.status(200).json({ success: true, data: garage });
};

exports.getPendingGarages = async (req, res) => {
  const garages = await Garage.find({ approvalStatus: 'PENDING' });
  res.status(200).json({ success: true, count: garages.length, data: garages });
};

exports.getOwnerGarages = async (req, res) => {
  const garages = await Garage.find({ owner: req.user.id });
  res.status(200).json({ success: true, count: garages.length, data: garages });
};
