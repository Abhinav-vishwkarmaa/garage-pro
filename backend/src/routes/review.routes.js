const express = require('express');
const { addReview, getGarageReviews } = require('../controllers/review.controller');
const { auth, authorize } = require('../middleware/auth.middleware');
const router = express.Router({ mergeParams: true });

router.route('/')
  .post(auth, authorize('USER'), addReview)
  .get(getGarageReviews);

module.exports = router;
