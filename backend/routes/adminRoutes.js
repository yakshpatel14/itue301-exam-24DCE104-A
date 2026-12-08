const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/admin/overview (Admin only)
router.get('/overview', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const [parcels, hubs, users] = await Promise.all([
      Parcel.find()
        .sort({ createdAt: -1 })
        .populate('originHubId', 'name city')
        .populate('customerId', 'name email')
        .lean(),
      Hub.find().sort({ name: 1 }).lean(),
      Customer.find()
        .select('name email phone role createdAt')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const totalRevenue = parcels
      .filter((p) => p.status !== 'cancelled')
      .reduce((sum, p) => sum + (p.charge || 0), 0);

    const stats = {
      totalParcels: parcels.length,
      totalHubs: hubs.length,
      operationalHubs: hubs.filter((h) => h.isOperational).length,
      totalUsers: users.length,
      totalRevenue,
    };

    return res.status(200).json({
      success: true,
      stats,
      parcels,
      hubs,
      users,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
