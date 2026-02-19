const Notification = require('../../models/Notification');

exports.sendNotification = async ({ user, title, message, type }) => {
  return await Notification.create({
    user,
    title,
    message,
    type
  });
};
