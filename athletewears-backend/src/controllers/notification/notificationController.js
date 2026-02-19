const Notification = require('../../models/Notification');

// USER – get notifications
exports.getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort('-createdAt');

    res.json({ success: true, data: notifications });
  } catch (err) {
    next(err);
  }
};

// USER – mark as read
exports.markAsRead = async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      isRead: true
    });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
