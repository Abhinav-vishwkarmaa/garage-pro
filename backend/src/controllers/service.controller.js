const Service = require('../models/service.model');
const Garage = require('../models/garage.model');

exports.getServices = async (req, res) => {
  let query;
  const garageId = req.params.garageId || req.query.garageId;

  if (garageId) {
    query = Service.find({ garageId });
  } else if (req.user.role === 'GARAGE_OWNER') {
    const myGarages = await Garage.find({ owner: req.user.id });
    const garageIds = myGarages.map(g => g._id);
    query = Service.find({ garageId: { $in: garageIds } });
  } else {
    query = Service.find();
  }

  const services = await query;
  res.status(200).json({ success: true, count: services.length, data: services });
};

exports.getService = async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    return res.status(404).json({ success: false, error: 'Service not found' });
  }
  res.status(200).json({ success: true, data: service });
};

exports.addService = async (req, res) => {
  const { garageId } = req.body;
  const garage = await Garage.findById(garageId);

  if (!garage || (garage.owner.toString() !== req.user.id && req.user.role !== 'ADMIN')) {
    return res.status(401).json({ success: false, error: 'Not authorized for this unit' });
  }

  const service = await Service.create(req.body);
  res.status(201).json({ success: true, data: service });
};

exports.updateService = async (req, res) => {
  let service = await Service.findById(req.params.id);

  if (!service) {
    return res.status(404).json({ success: false, error: 'Service not found' });
  }

  // Make sure user owns the garage for this service
  const garage = await Garage.findById(service.garageId);
  if (garage.owner.toString() !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(401).json({ success: false, error: 'User not authorized to update this service' });
  }

  service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: service });
};

exports.deleteService = async (req, res) => {
  const service = await Service.findById(req.params.id);

  if (!service) {
    return res.status(404).json({ success: false, error: 'Service not found' });
  }

  // Make sure user owns the garage for this service
  const garage = await Garage.findById(service.garageId);
  if (garage.owner.toString() !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(401).json({ success: false, error: 'User not authorized to delete this service' });
  }

  await Service.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, data: {} });
};
