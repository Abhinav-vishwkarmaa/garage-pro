const express = require('express');
const { 
  createGarage, 
  getGarages, 
  getGarage, 
  updateGarage, 
  approveGarage, 
  getPendingGarages,
  getOwnerGarages
} = require('../controllers/garage.controller');
const { auth, authorize } = require('../middleware/auth.middleware');
const router = express.Router();

router.route('/')
  .post(auth, authorize('GARAGE_OWNER', 'ADMIN'), createGarage)
  .get(getGarages);

router.get('/pending', auth, authorize('ADMIN'), getPendingGarages);
router.get('/my-garages', auth, authorize('GARAGE_OWNER'), getOwnerGarages);

router.route('/:id')
  .get(getGarage)
  .put(auth, authorize('GARAGE_OWNER', 'ADMIN'), updateGarage);

router.patch('/:id/approve', auth, authorize('ADMIN'), approveGarage);

module.exports = router;
