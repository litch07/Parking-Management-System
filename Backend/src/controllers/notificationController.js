const notificationModel = require('../models/notificationModel');

const getNotifications = async (req, res, next) => {
    try {
        const { is_read } = req.query;
        const notifications = await notificationModel.getNotificationsByUserId(req.user.user_id, is_read);
        res.json({ notifications });
    } catch (err) {
        next(err);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const notificationId = req.params.id;
        const success = await notificationModel.markAsRead(notificationId, req.user.user_id);
        
        if (!success) {
            return res.status(404).json({ message: 'Notification not found or access forbidden.' });
        }
        
        res.json({ message: 'Notification marked as read.' });
    } catch (err) {
        next(err);
    }
};

const checkExpiringPermits = async (req, res, next) => {
    try {
        const expiringPermits = await notificationModel.getExpiringPermits();
        let notificationsSent = 0;

        for (const permit of expiringPermits) {
            const alreadySent = await notificationModel.hasNotificationForPermit(permit.user_id, permit.license_plate);
            if (!alreadySent) {
                await notificationModel.createNotification(
                    permit.user_id,
                    'Permit Expiring Soon',
                    `Your permit for vehicle ${permit.license_plate} is expiring on ${new Date(permit.expiry_date).toLocaleDateString()}. Please renew it soon.`
                );
                notificationsSent++;
            }
        }

        res.json({ message: `Check complete. ${notificationsSent} notifications sent.` });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    checkExpiringPermits
};
