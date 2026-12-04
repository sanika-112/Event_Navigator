const Notification = require('../models/Notification');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// Get notifications for current user
const getMyNotifications = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const query = {
      $or: [{ recipient: userId }, { recipient: null }],
    };

    const rawNotifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('relatedEvent', 'title slug posterUrl');

    // Compute per-user read status accurately for both direct and broadcast (recipient: null) notifications
    const notifications = rawNotifications.map((n) => {
      const obj = n.toObject();
      if (!obj.recipient) {
        obj.isRead = (obj.readBy || []).some((id) => id.toString() === userId.toString());
      }
      delete obj.readBy;
      return obj;
    });

    const unreadCount = await Notification.countDocuments({
      $or: [
        { recipient: userId, isRead: false },
        { recipient: null, readBy: { $ne: userId } },
      ],
    });

    return sendSuccess(res, 'Notifications retrieved', {
      notifications,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

// Mark single notification as read
const markAsRead = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return sendError(res, 'Notification not found', 404);
    }

    if (notification.recipient && notification.recipient.toString() !== userId.toString()) {
      return sendError(res, 'Unauthorized to modify this notification', 403);
    }

    if (!notification.recipient) {
      await Notification.findByIdAndUpdate(notification._id, {
        $addToSet: { readBy: userId },
      });
    } else {
      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();
    }

    return sendSuccess(res, 'Notification marked as read', {
      ...notification.toObject(),
      isRead: true,
    });
  } catch (error) {
    next(error);
  }
};

// Mark all as read
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user._id;

    await Promise.all([
      Notification.updateMany(
        { recipient: userId, isRead: false },
        { $set: { isRead: true, readAt: new Date() } }
      ),
      Notification.updateMany(
        { recipient: null, readBy: { $ne: userId } },
        { $addToSet: { readBy: userId } }
      ),
    ]);

    return sendSuccess(res, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

// Send custom announcement to event participants (Organizer or Admin)
const sendEventNotification = async (req, res, next) => {
  try {
    const { eventId, title, message } = req.body;

    if (!eventId || !title || !message) {
      return sendError(res, 'Event ID, title, and message are required', 400);
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'Unauthorized to broadcast to participants of this event', 403);
    }

    // Get all registered students
    const registrations = await Registration.find({
      event: eventId,
      registrationStatus: { $in: ['Registered', 'Attended'] },
    });

    const notificationsToCreate = registrations.map((r) => ({
      recipient: r.student,
      sender: req.user._id,
      type: 'event_update',
      title: `[Update] ${title}`,
      message,
      link: `/events/${event.slug}`,
      relatedEvent: event._id,
    }));

    if (notificationsToCreate.length > 0) {
      await Notification.insertMany(notificationsToCreate);
    }

    return sendSuccess(
      res,
      `Notification sent to ${notificationsToCreate.length} registered participant(s)`
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  sendEventNotification,
};
