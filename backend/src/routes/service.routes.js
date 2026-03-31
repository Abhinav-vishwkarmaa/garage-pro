const express = require('express');
const { 
  getServices, 
  getService, 
  addService, 
  updateService, 
  deleteService 
} = require('../controllers/service.controller');
const { auth, authorize } = require('../middleware/auth.middleware');
const router = express.Router({ mergeParams: true });

router.route('/')
  .get(getServices)
  .post(auth, authorize('GARAGE_OWNER', 'ADMIN'), addService);

router.route('/:id')
  .get(getService)
  .put(auth, authorize('GARAGE_OWNER', 'ADMIN'), updateService)
  .delete(auth, authorize('GARAGE_OWNER', 'ADMIN'), deleteService);

module.exports = router;
