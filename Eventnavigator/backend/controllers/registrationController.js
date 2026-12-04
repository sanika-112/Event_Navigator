const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// Student: Register for an event
const registerForEvent = async (req, res, next) => {
  try {
    const { eventId, notes } = req.body;
    const studentId = req.user._id;

    if (!eventId) {
      return sendError(res, 'Event ID is required', 400);
    }

    const event = await Event.findById(eventId).populate('institution');
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    // Check if event is approved / open
    if (!['Approved', 'Upcoming'].includes(event.status)) {
      return sendError(res, `Cannot register: Event is currently ${event.status.toLowerCase()}`, 400);
    }

    // Check registration deadline
    const now = new Date();
    if (new Date(event.registrationDeadline) < now) {
      return sendError(
        res,
        `Registration deadline passed on ${new Date(event.registrationDeadline).toLocaleDateString()}`,
        400
      );
    }

    // Check if registration has started
    if (event.registrationStartDate && new Date(event.registrationStartDate) > now) {
      return sendError(
        res,
        `Registration opens on ${new Date(event.registrationStartDate).toLocaleDateString()}`,
        400
      );
    }

    // Helper to atomically claim a seat if capacity allows
    const tryReserveSeat = async () => {
      return await Event.findOneAndUpdate(
        {
          _id: eventId,
          $or: [
            { capacity: { $exists: false } },
            { capacity: null },
            { capacity: { $lte: 0 } },
            { $expr: { $lt: ['$registeredCount', '$capacity'] } },
          ],
        },
        { $inc: { registeredCount: 1 } },
        { new: true }
      );
    };

    // Check existing registration
    const existingRegistration = await Registration.findOne({
      student: studentId,
      event: eventId,
    });

    if (existingRegistration) {
      if (existingRegistration.registrationStatus === 'Registered') {
        return sendError(res, 'You are already registered for this academic event', 409);
      }
      if (existingRegistration.registrationStatus === 'Waitlisted') {
        return sendError(res, 'You are already on the waitlist for this academic event', 409);
      }
      if (existingRegistration.registrationStatus === 'Attended') {
        return sendError(res, 'You have already attended this academic event', 409);
      }
      if (['Cancelled', 'Absent'].includes(existingRegistration.registrationStatus)) {
        const reservedEvent = await tryReserveSeat();
        const reactivatedStatus = reservedEvent ? 'Registered' : 'Waitlisted';

        existingRegistration.registrationStatus = reactivatedStatus;
        existingRegistration.attendanceStatus = 'Pending';
        existingRegistration.cancellationReason = '';
        existingRegistration.cancelledAt = null;
        existingRegistration.registrationDate = new Date();
        await existingRegistration.save();

        await Notification.create({
          recipient: studentId,
          type: 'registration_confirmation',
          title: reactivatedStatus === 'Waitlisted' ? 'Added to Event Waitlist' : 'Registration Re-activated',
          message:
            reactivatedStatus === 'Waitlisted'
              ? `Event is at capacity. You have been placed on the waitlist for "${event.title}".`
              : `Your registration for "${event.title}" has been successfully re-activated.`,
          link: `/events/${event.slug}`,
          relatedEvent: event._id,
        });

        return sendSuccess(
          res,
          reactivatedStatus === 'Waitlisted'
            ? 'Event is at capacity. You have been added to the waitlist.'
            : 'Registration successfully re-activated!',
          existingRegistration
        );
      }
    }

    // Atomically reserve a seat if capacity allows, otherwise waitlist
    const reservedEvent = await tryReserveSeat();
    const registrationStatus = reservedEvent ? 'Registered' : 'Waitlisted';

    const registration = await Registration.create({
      student: studentId,
      event: eventId,
      registrationStatus,
      paymentStatus: event.fee === 0 ? 'Free' : 'Paid',
      notes: notes || '',
    });

    // Create notification for student
    await Notification.create({
      recipient: studentId,
      type: 'registration_confirmation',
      title: registrationStatus === 'Waitlisted' ? 'Added to Event Waitlist' : 'Event Registration Confirmed!',
      message:
        registrationStatus === 'Waitlisted'
          ? `You have been waitlisted for "${event.title}". You will be notified if a seat opens.`
          : `Congratulations! Your seat for "${event.title}" organized by ${
              event.institution?.name || 'the host institution'
            } is confirmed.`,
      link: `/events/${event.slug}`,
      relatedEvent: event._id,
    });

    // Create notification for organizer
    await Notification.create({
      recipient: event.organizer,
      type: 'registration_confirmation',
      title: 'New Event Registration',
      message: `${req.user.name} registered for your event "${event.title}".`,
      link: `/organizer/events/${event._id}/participants`,
      relatedEvent: event._id,
    });

    return sendSuccess(
      res,
      registrationStatus === 'Waitlisted'
        ? 'Event is at capacity. You have been added to the waitlist.'
        : 'Registration confirmed successfully!',
      registration,
      201
    );
  } catch (error) {
    next(error);
  }
};

// Student: Cancel registration
const cancelRegistration = async (req, res, next) => {
  try {
    const { registrationId } = req.params;
    const { reason } = req.body;

    const registration = await Registration.findOne({
      _id: registrationId,
      student: req.user._id,
    }).populate('event');

    if (!registration) {
      return sendError(res, 'Registration not found or unauthorized', 404);
    }

    if (registration.registrationStatus === 'Cancelled') {
      return sendError(res, 'Registration is already cancelled', 400);
    }

    const wasActive = registration.registrationStatus === 'Registered';
    registration.registrationStatus = 'Cancelled';
    registration.cancellationReason = reason || 'Cancelled by student';
    registration.cancelledAt = new Date();
    await registration.save();

    // Decrement event registeredCount safely without going negative
    if (wasActive && registration.event) {
      await Event.findOneAndUpdate(
        { _id: registration.event._id, registeredCount: { $gt: 0 } },
        { $inc: { registeredCount: -1 } }
      );

      // Promote top waitlisted student if any
      const waitlisted = await Registration.findOne({
        event: registration.event._id,
        registrationStatus: 'Waitlisted',
      }).sort({ createdAt: 1 });

      if (waitlisted) {
        waitlisted.registrationStatus = 'Registered';
        await waitlisted.save();
        await Event.findByIdAndUpdate(registration.event._id, {
          $inc: { registeredCount: 1 },
        });

        await Notification.create({
          recipient: waitlisted.student,
          type: 'registration_confirmation',
          title: 'Waitlist Spot Confirmed!',
          message: `A seat has opened up for "${registration.event.title}". You are now confirmed!`,
          link: `/events/${registration.event.slug}`,
          relatedEvent: registration.event._id,
        });
      }
    }

    return sendSuccess(res, 'Registration cancelled successfully');
  } catch (error) {
    next(error);
  }
};

// Student: Get all my registrations
const getStudentRegistrations = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { student: req.user._id };

    if (status && status !== 'all') {
      query.registrationStatus = status;
    }

    const registrations = await Registration.find(query)
      .populate({
        path: 'event',
        populate: [
          { path: 'category', select: 'name color icon' },
          { path: 'institution', select: 'name city state logo' },
          { path: 'organizer', select: 'name email' },
        ],
      })
      .sort({ createdAt: -1 });

    return sendSuccess(res, 'My registrations retrieved', registrations);
  } catch (error) {
    next(error);
  }
};

// Organizer / Admin: Get participants of an event
const getEventParticipants = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { search, status, page = 1, limit = 50 } = req.query;

    const event = await Event.findById(eventId);
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'Unauthorized to view participants of this event', 403);
    }

    const query = { event: eventId };

    if (status && status !== 'all') {
      query.registrationStatus = status;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 50);

    // When search is provided, match across all participants before paginating
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      const allRegs = await Registration.find(query)
        .populate({
          path: 'student',
          select: 'name email phone department studentIdNumber profileImage institution',
          populate: { path: 'institution', select: 'name city' },
        })
        .sort({ createdAt: -1 });

      const matched = allRegs.filter(
        (r) =>
          r.student?.name?.toLowerCase().includes(q) ||
          r.student?.email?.toLowerCase().includes(q) ||
          r.student?.studentIdNumber?.toLowerCase().includes(q)
      );

      const total = matched.length;
      const paginated = matched.slice((pageNum - 1) * limitNum, pageNum * limitNum);

      return sendSuccess(res, 'Participants list retrieved', paginated, 200, {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        eventTitle: event.title,
      });
    }

    const total = await Registration.countDocuments(query);
    const registrations = await Registration.find(query)
      .populate({
        path: 'student',
        select: 'name email phone department studentIdNumber profileImage institution',
        populate: { path: 'institution', select: 'name city' },
      })
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return sendSuccess(res, 'Participants list retrieved', registrations, 200, {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      eventTitle: event.title,
    });
  } catch (error) {
    next(error);
  }
};

// Organizer / Admin: Export participants as CSV
const exportParticipantsCSV = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'Unauthorized to export participants', 403);
    }

    const registrations = await Registration.find({ event: eventId })
      .populate({
        path: 'student',
        select: 'name email phone department studentIdNumber institution',
        populate: { path: 'institution', select: 'name' },
      })
      .sort({ createdAt: 1 });

    // Build CSV string
    const headers = [
      'Registration ID',
      'Student Name',
      'Email',
      'Phone',
      'Institution',
      'Department',
      'Student ID',
      'Registration Date',
      'Registration Status',
      'Attendance Status',
    ];

    const rows = registrations.map((r) => [
      `"${r._id}"`,
      `"${(r.student?.name || '').replace(/"/g, '""')}"`,
      `"${r.student?.email || ''}"`,
      `"${r.student?.phone || ''}"`,
      `"${(r.student?.institution?.name || '').replace(/"/g, '""')}"`,
      `"${(r.student?.department || '').replace(/"/g, '""')}"`,
      `"${r.student?.studentIdNumber || ''}"`,
      `"${new Date(r.registrationDate).toISOString()}"`,
      `"${r.registrationStatus}"`,
      `"${r.attendanceStatus}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${event.slug}-participants.csv"`
    );
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

// Organizer / Admin: Update attendance status
const updateAttendanceStatus = async (req, res, next) => {
  try {
    const { registrationId } = req.params;
    const { attendanceStatus } = req.body;

    if (!['Pending', 'Present', 'Absent'].includes(attendanceStatus)) {
      return sendError(res, 'Invalid attendance status. Must be Pending, Present, or Absent', 400);
    }

    const registration = await Registration.findById(registrationId).populate('event');
    if (!registration) {
      return sendError(res, 'Registration record not found', 404);
    }

    const event = registration.event;
    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'Unauthorized to update attendance for this event', 403);
    }

    registration.attendanceStatus = attendanceStatus;
    if (attendanceStatus === 'Present') {
      registration.registrationStatus = 'Attended';
    } else if (attendanceStatus === 'Absent') {
      registration.registrationStatus = 'Absent';
    } else if (attendanceStatus === 'Pending' && ['Attended', 'Absent'].includes(registration.registrationStatus)) {
      registration.registrationStatus = 'Registered';
    }
    await registration.save();

    return sendSuccess(res, `Attendance updated to ${attendanceStatus}`, registration);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getStudentRegistrations,
  getEventParticipants,
  exportParticipantsCSV,
  updateAttendanceStatus,
};
