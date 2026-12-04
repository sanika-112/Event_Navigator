const Event = require('../models/Event');
const Category = require('../models/Category');
const Institution = require('../models/Institution');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const EventResult = require('../models/EventResult');
const Certificate = require('../models/Certificate');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { escapeRegex, isValidHttpUrl } = require('../utils/validators');

// Helper to generate a unique slug
const createUniqueSlug = async (title) => {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  let slug = baseSlug;
  let counter = 1;

  while (await Event.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  return slug;
};

// Public Discovery: Get approved and public events with advanced filters
const getApprovedEvents = async (req, res, next) => {
  try {
    const {
      search,
      category,
      mode,
      institution,
      city,
      feeType, // 'free' | 'paid'
      startDate,
      endDate,
      sort = 'date_asc',
      page = 1,
      limit = 9,
    } = req.query;

    const query = {
      status: { $in: ['Approved', 'Upcoming', 'Ongoing', 'Completed'] },
    };

    // Keyword search
    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { shortDescription: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { tags: { $in: [new RegExp(safeSearch, 'i')] } },
      ];
    }

    // Category filter
    if (category && category !== 'all') {
      const catDoc = await Category.findOne({
        $or: [{ _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }, { slug: category.toLowerCase() }],
      });
      if (catDoc) {
        query.category = catDoc._id;
      } else {
        query.category = null;
      }
    }

    // Mode filter
    if (mode && ['Online', 'Offline', 'Hybrid'].includes(mode)) {
      query.mode = mode;
    }

    // Institution filter
    if (institution && institution !== 'all') {
      if (institution.match(/^[0-9a-fA-F]{24}$/)) {
        query.institution = institution;
      } else {
        const instDocs = await Institution.find({
          name: { $regex: escapeRegex(institution.trim()), $options: 'i' },
        }).select('_id');
        query.institution = { $in: instDocs.map((i) => i._id) };
      }
    }

    // City filter
    if (city && city.trim()) {
      query.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
    }

    // Free vs Paid
    if (feeType === 'free') {
      query.fee = 0;
    } else if (feeType === 'paid') {
      query.fee = { $gt: 0 };
    }

    // Date filters
    if (startDate) {
      query.startDate = { ...query.startDate, $gte: new Date(startDate) };
    }
    if (endDate) {
      query.endDate = { ...query.endDate, $lte: new Date(endDate) };
    }

    // Sorting options
    let sortOptions = { startDate: 1 };
    if (sort === 'date_desc') sortOptions = { startDate: -1 };
    if (sort === 'newest') sortOptions = { createdAt: -1 };
    if (sort === 'popular') sortOptions = { registeredCount: -1 };

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('category', 'name slug color icon')
      .populate('institution', 'name city state logo type')
      .populate('organizer', 'name profileImage')
      .sort(sortOptions)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    return sendSuccess(res, 'Events retrieved successfully', events, 200, {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// Featured upcoming events for landing page
const getFeaturedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({
      status: { $in: ['Approved', 'Upcoming'] },
      startDate: { $gte: new Date() },
    })
      .populate('category', 'name slug color icon')
      .populate('institution', 'name city state logo type')
      .sort({ featured: -1, startDate: 1 })
      .limit(4);

    // If fewer than 3 upcoming events found, fallback to latest approved events
    if (events.length < 3) {
      const extraEvents = await Event.find({
        status: { $in: ['Approved', 'Upcoming', 'Ongoing', 'Completed'] },
        _id: { $nin: events.map((e) => e._id) },
      })
        .populate('category', 'name slug color icon')
        .populate('institution', 'name city state logo type')
        .sort({ startDate: 1 })
        .limit(4 - events.length);

      events.push(...extraEvents);
    }

    return sendSuccess(res, 'Featured events retrieved', events);
  } catch (error) {
    next(error);
  }
};

// Get single event by slug or ID
const getEventBySlugOrId = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    const isObjectId = identifier.match(/^[0-9a-fA-F]{24}$/);

    const query = isObjectId ? { _id: identifier } : { slug: identifier };

    const event = await Event.findOne(query)
      .populate('category')
      .populate('institution')
      .populate('organizer', 'name email phone profileImage organizerDetails');

    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    // If event is not approved, check authorization
    if (['Draft', 'Pending Approval', 'Rejected'].includes(event.status)) {
      if (
        !req.user ||
        (req.user.role !== 'admin' && req.user._id.toString() !== event.organizer._id.toString())
      ) {
        return sendError(res, 'Event is currently not publicly available', 403);
      }
    }

    // Check if current user is registered
    let userRegistration = null;
    if (req.user && req.user.role === 'student') {
      userRegistration = await Registration.findOne({
        event: event._id,
        student: req.user._id,
        registrationStatus: { $ne: 'Cancelled' },
      });
    }

    return sendSuccess(res, 'Event details', {
      event,
      userRegistration,
    });
  } catch (error) {
    next(error);
  }
};

// Create a new event (Organizer or Admin)
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      shortDescription,
      categoryId,
      institutionId,
      mode,
      venue,
      city,
      state,
      mapUrl,
      meetingUrl,
      startDate,
      endDate,
      registrationStartDate,
      registrationDeadline,
      eligibilityCriteria,
      capacity,
      fee,
      contactEmail,
      contactPhone,
      schedule,
      posterUrl,
      tags,
    } = req.body;

    if (!title || !description || !categoryId || !mode || !startDate || !endDate || !registrationDeadline) {
      return sendError(
        res,
        'Please provide all required fields: title, description, category, mode, start date, end date, and registration deadline.',
        400
      );
    }

    if (new Date(endDate) < new Date(startDate)) {
      return sendError(res, 'Event end date cannot be earlier than start date', 400);
    }

    if (new Date(registrationDeadline) > new Date(endDate)) {
      return sendError(res, 'Registration deadline cannot be after the event end date', 400);
    }

    if (!isValidHttpUrl(mapUrl) || !isValidHttpUrl(meetingUrl) || !isValidHttpUrl(posterUrl)) {
      return sendError(res, 'Map, meeting, and poster URLs must begin with http:// or https://', 400);
    }

    // Institution resolution
    let finalInstitutionId = institutionId;
    if (!finalInstitutionId && req.user.institution) {
      finalInstitutionId = req.user.institution._id || req.user.institution;
    }

    if (!finalInstitutionId) {
      // Find default or first institution if user didn't specify
      const firstInst = await Institution.findOne();
      if (firstInst) {
        finalInstitutionId = firstInst._id;
      } else {
        return sendError(res, 'An organizing institution must be associated with the event', 400);
      }
    }

    const slug = await createUniqueSlug(title);

    // Initial status: Admin-created events are Approved directly; Organizer-created are Pending Approval
    const initialStatus = req.user.role === 'admin' ? 'Approved' : 'Pending Approval';

    const event = await Event.create({
      title: title.trim(),
      slug,
      description,
      shortDescription: shortDescription || description.slice(0, 250),
      category: categoryId,
      organizer: req.user._id,
      institution: finalInstitutionId,
      mode,
      venue: venue || '',
      city: city || '',
      state: state || '',
      mapUrl: mapUrl || '',
      meetingUrl: meetingUrl || '',
      startDate,
      endDate,
      registrationStartDate: registrationStartDate || Date.now(),
      registrationDeadline,
      eligibilityCriteria: eligibilityCriteria || 'Open to all college and university students.',
      capacity: Number(capacity) || 100,
      fee: Number(fee) || 0,
      contactEmail: contactEmail || req.user.email,
      contactPhone: contactPhone || req.user.phone || '',
      schedule: Array.isArray(schedule) ? schedule : [],
      posterUrl: posterUrl || '',
      tags: Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : [],
      status: initialStatus,
      approvalInfo:
        req.user.role === 'admin'
          ? {
              approvedBy: req.user._id,
              approvedAt: new Date(),
              remarks: 'Auto-approved by platform administrator',
            }
          : undefined,
    });

    // Notify admins about pending approval if submitted by organizer
    if (initialStatus === 'Pending Approval') {
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({
          recipient: admin._id,
          sender: req.user._id,
          type: 'approval_status',
          title: 'New Event Submission for Review',
          message: `${req.user.name} submitted a new academic event: "${event.title}".`,
          link: `/admin/approvals`,
          relatedEvent: event._id,
        });
      }
    }

    const populatedEvent = await Event.findById(event._id)
      .populate('category')
      .populate('institution');

    return sendSuccess(
      res,
      initialStatus === 'Approved'
        ? 'Event created and published successfully'
        : 'Event submitted successfully! It is currently pending review by platform administrators.',
      populatedEvent,
      201
    );
  } catch (error) {
    next(error);
  }
};

// Update an event
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    // Only owner organizer or admin can edit
    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'You are not authorized to edit this event', 403);
    }

    const allowedUpdates = [
      'title',
      'description',
      'shortDescription',
      'category',
      'institution',
      'mode',
      'venue',
      'city',
      'state',
      'mapUrl',
      'meetingUrl',
      'startDate',
      'endDate',
      'registrationStartDate',
      'registrationDeadline',
      'eligibilityCriteria',
      'capacity',
      'fee',
      'contactEmail',
      'contactPhone',
      'schedule',
      'posterUrl',
      'tags',
      'status',
    ];

    // Normalize categoryId / institutionId aliases if sent
    if (req.body.categoryId !== undefined && req.body.category === undefined) {
      req.body.category = req.body.categoryId;
    }
    if (req.body.institutionId !== undefined && req.body.institution === undefined) {
      req.body.institution = req.body.institutionId;
    }

    // Normalize tags if passed as comma-separated string
    if (typeof req.body.tags === 'string') {
      req.body.tags = req.body.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }

    if (
      !isValidHttpUrl(req.body.mapUrl) ||
      !isValidHttpUrl(req.body.meetingUrl) ||
      !isValidHttpUrl(req.body.posterUrl)
    ) {
      return sendError(res, 'Map, meeting, and poster URLs must begin with http:// or https://', 400);
    }

    // Prevent organizers from self-approving or activating unapproved events
    if (req.user.role !== 'admin' && req.body.status) {
      const organizerAllowedStatuses = ['Pending Approval', 'Cancelled', 'Completed', 'Ongoing'];
      const isUnapproved = ['Draft', 'Pending Approval', 'Rejected'].includes(event.status);
      if (isUnapproved && req.body.status !== 'Pending Approval' && req.body.status !== 'Cancelled') {
        delete req.body.status;
      } else if (!organizerAllowedStatuses.includes(req.body.status)) {
        delete req.body.status;
      }
    }

    // Resubmitting a rejected event resets it to Pending Approval for admin review
    if (req.user.role !== 'admin' && event.status === 'Rejected' && req.body.resubmit) {
      event.status = 'Pending Approval';
    }

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    if (new Date(event.endDate) < new Date(event.startDate)) {
      return sendError(res, 'Event end date cannot be earlier than start date', 400);
    }

    await event.save();

    const updatedEvent = await Event.findById(event._id)
      .populate('category')
      .populate('institution');

    return sendSuccess(res, 'Event updated successfully', updatedEvent);
  } catch (error) {
    next(error);
  }
};

// Delete an event
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'You are not authorized to delete this event', 403);
    }

    // Check if event has active registrations
    const activeRegistrations = await Registration.countDocuments({
      event: event._id,
      registrationStatus: 'Registered',
    });

    if (activeRegistrations > 0 && req.user.role !== 'admin') {
      return sendError(
        res,
        `Cannot delete event with ${activeRegistrations} active participant registrations. You may mark it as 'Cancelled' instead.`,
        400
      );
    }

    await Promise.all([
      Event.findByIdAndDelete(event._id),
      Registration.deleteMany({ event: event._id }),
      EventResult.deleteMany({ event: event._id }),
      Certificate.deleteMany({ event: event._id }),
      Notification.deleteMany({ relatedEvent: event._id }),
    ]);

    return sendSuccess(res, 'Event deleted successfully');
  } catch (error) {
    next(error);
  }
};

// Get organizer's own events
const getOrganizerEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id })
      .populate('category', 'name color')
      .populate('institution', 'name')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 'Organizer events retrieved', events);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApprovedEvents,
  getFeaturedEvents,
  getEventBySlugOrId,
  createEvent,
  updateEvent,
  deleteEvent,
  getOrganizerEvents,
};
