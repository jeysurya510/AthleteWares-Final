const express = require('express');
const router = express.Router();
const {
  adminLogin,
  getAdminProfile,
  updateAdminProfile,
  changePassword,
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser
} = require('../../controllers/admin/adminAuthController');
const { protect, authorize } = require('../../middleware/adminMiddleware');

// Public route
router.post('/login', adminLogin);

// Protected routes
router.use(protect);

// Profile routes
router.get('/profile', getAdminProfile);
router.put('/profile', updateAdminProfile);
router.put('/change-password', changePassword);

// Admin user management (only super admin)
router.route('/users')
  .get(authorize('admin'), getAdminUsers)
  .post(authorize('admin'), createAdminUser);

router.route('/users/:id')
  .put(authorize('admin'), updateAdminUser)
  .delete(authorize('admin'), deleteAdminUser);

module.exports = router;