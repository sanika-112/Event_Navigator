const EventResult = require('../models/EventResult');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// Get result of an event (public)
const getEventResult = async (req, res, next) => {
  try {
    const { eventId } = req.params;

    const result = await EventResult.findOne({ event: eventId })
      .populate('event', 'title slug posterUrl mode startDate endDate institution')
      .populate('publishedBy', 'name');

    if (!result || !result.isPublished) {
      return sendError(res, 'Results have not been published for this event yet', 404);
    }

    return sendSuccess(res, 'Event results retrieved', result);
  } catch (error) {
    next(error);
  }
};

// Publish or update event results (Organizer or Admin)
const publishOrUpdateResult = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { summary, announcementNotes, winners } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'Unauthorized to publish results for this event', 403);
    }

    if (!summary || !Array.isArray(winners) || winners.length === 0) {
      return sendError(res, 'Please provide a summary and at least one winner', 400);
    }

    let result = await EventResult.findOne({ event: eventId });

    if (result) {
      result.summary = summary;
      result.announcementNotes = announcementNotes || '';
      result.winners = winners;
      result.publishedBy = req.user._id;
      result.isPublished = true;
      result.publishedAt = new Date();
      await result.save();
    } else {
      result = await EventResult.create({
        event: eventId,
        publishedBy: req.user._id,
        summary,
        announcementNotes: announcementNotes || '',
        winners,
        isPublished: true,
      });
    }

    // Update event status to 'Completed'
    event.status = 'Completed';
    await event.save();

    // Notify registered participants about results
    const registrations = await Registration.find({
      event: eventId,
      registrationStatus: { $in: ['Registered', 'Attended'] },
    });

    const notifications = registrations.map((r) => ({
      recipient: r.student,
      sender: req.user._id,
      type: 'result_announcement',
      title: `Results Published: ${event.title}`,
      message: `The official winners and results for "${event.title}" have been announced! Check them out now.`,
      link: `/events/${event.slug}`,
      relatedEvent: event._id,
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    return sendSuccess(res, 'Event results successfully published and participants notified!', result, 201);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEventResult,
  publishOrUpdateResult,
};
