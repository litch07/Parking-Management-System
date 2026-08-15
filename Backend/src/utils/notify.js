const notificationModel = require('../models/notificationModel');

const createNotification = async (userId, title, message) => {
    return await notificationModel.createNotification(userId, title, message);
};

module.exports = { createNotification };
