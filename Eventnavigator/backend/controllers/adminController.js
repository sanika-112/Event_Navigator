const User = require('../models/User');
const Event = require('../models/Event');
const Institution = require('../models/Institution');
const Category = require('../models/Category');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { escapeRegex } = require('../utils/validators');

// Get overall platform statistics for Admin Dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalOrganizers,
      totalInstitutions,
      totalEvents,
      pendingEvents,
      approvedEvents,
      totalRegistrations,
      recentEvents,
      recentRegistrations,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'organizer' }),
      Institution.countDocuments({ isActive: true }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'Pending Approval' }),
      Event.countDocuments({ status: { $in: ['Approved', 'Upcoming', 'Ongoing', 'Completed'] } }),
      Registration.countDocuments(),
      Event.find().sort({ createdAt: -1 }).limit(5).populate('organizer', 'name').populate('institution', 'name'),
      Registration.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('student', 'name email institution')
        .populate('event', 'title slug'),
    ]);

    // Mode distribution
    const modeCounts = await Event.aggregate([
      { $group: { _id: '$mode', count: { $sum: 1 } } },
    ]);

    // Categories distribution
    const categoryCounts = await Event.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      { $unwind: '$categoryDetails' },
      {
        $project: {
          name: '$categoryDetails.name',
          count: 1,
          color: '$categoryDetails.color',
        },
      },
    ]);

    return sendSuccess(res, 'Admin stats retrieved', {
      totalUsers,
      totalStudents,
      totalOrganizers,
      totalInstitutions,
      totalEvents,
      pendingEvents,
      approvedEvents,
      totalRegistrations,
      modeCounts,
      categoryCounts,
      recentEvents,
      recentRegistrations,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Get all events with filters & pagination
const getAllEventsAdmin = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      const [matchingOrganizers, matchingInstitutions] = await Promise.all([
        User.find({
          $or: [
            { name: { $regex: safeSearch, $options: 'i' } },
            { email: { $regex: safeSearch, $options: 'i' } },
          ],
        }).select('_id'),
        Institution.find({ name: { $regex: safeSearch, $options: 'i' } }).select('_id'),
      ]);

      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { organizer: { $in: matchingOrganizers.map((o) => o._id) } },
        { institution: { $in: matchingInstitutions.map((i) => i._id) } },
      ];
    }

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('category', 'name color')
      .populate('organizer', 'name email')
      .populate('institution', 'name city')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendSuccess(res, 'Admin events retrieved', events, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Review an event (Approve, Reject, or Suspend)
const reviewEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { action, remarks } = req.body; // action: 'approve' | 'reject' | 'suspend'

    if (!['approve', 'reject', 'suspend'].includes(action)) {
      return sendError(res, 'Invalid action. Must be approve, reject, or suspend.', 400);
    }

    const event = await Event.findById(eventId).populate('organizer');
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    let newStatus = 'Approved';
    if (action === 'reject') newStatus = 'Rejected';
    if (action === 'suspend') newStatus = 'Cancelled';

    event.status = newStatus;
    event.approvalInfo = {
      approvedBy: req.user._id,
      approvedAt: new Date(),
      remarks: remarks || `Action ${action} by administrator`,
    };

    await event.save();

    // Send notification to organizer
    await Notification.create({
      recipient: event.organizer._id,
      sender: req.user._id,
      type: 'approval_status',
      title: `Event ${newStatus}: "${event.title}"`,
      message:
        action === 'approve'
          ? `Great news! Your event "${event.title}" has been reviewed and approved by administrators. It is now live on the Academic Atlas.`
          : `Your event "${event.title}" submission was ${newStatus.toLowerCase()}. Remarks: ${
              remarks || 'Please ensure event guidelines are met.'
            }`,
      link: `/organizer/events`,
      relatedEvent: event._id,
    });

    return sendSuccess(res, `Event status updated to ${newStatus}`, event);
  } catch (error) {
    next(error);
  }
};

// Admin: Get all organizers/users with search and filter
const getAllUsers = async (req, res, next) => {
  try {
    const { role = 'organizer', search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role && role !== 'all') {
      query.role = role;
    }

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      const matchingInstitutions = await Institution.find({
        name: { $regex: safeSearch, $options: 'i' },
      }).select('_id');

      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
        { institution: { $in: matchingInstitutions.map((i) => i._id) } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .populate('institution', 'name city website contactEmail')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendSuccess(res, 'Users retrieved', users, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Toggle user active state
const toggleUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return sendError(res, 'Cannot deactivate your own administrator account', 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    user.isActive = !user.isActive;
    await user.save();

    return sendSuccess(
      res,
      `User account ${user.isActive ? 'activated' : 'suspended'} successfully`,
      { userId: user._id, isActive: user.isActive }
    );
  } catch (error) {
    next(error);
  }
};

// Admin: Get all registrations platform-wide
const getAllRegistrationsAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 25, status } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.registrationStatus = status;
    }

    const total = await Registration.countDocuments(query);
    const registrations = await Registration.find(query)
      .populate('student', 'name email studentIdNumber phone')
      .populate({
        path: 'event',
        select: 'title slug mode startDate venue',
        populate: { path: 'institution', select: 'name' },
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendSuccess(res, 'Registrations retrieved', registrations, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllEventsAdmin,
  reviewEvent,
  getAllUsers,
  toggleUserStatus,
  getAllRegistrationsAdmin,
};
