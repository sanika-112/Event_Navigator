const Certificate = require('../models/Certificate');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');
const crypto = require('crypto');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// Get all certificates of logged-in student
const getStudentCertificates = async (req, res, next) => {
  try {
    const certificates = await Certificate.find({ student: req.user._id })
      .populate('event', 'title slug posterUrl startDate endDate mode')
      .sort({ issueDate: -1 });

    return sendSuccess(res, 'Student certificates retrieved', certificates);
  } catch (error) {
    next(error);
  }
};

// Verify certificate (Public)
const verifyCertificate = async (req, res, next) => {
  try {
    const { code } = req.params;

    const certificate = await Certificate.findOne({
      $or: [{ certificateId: code.toUpperCase() }, { verificationCode: code }],
    })
      .populate('event', 'title slug mode startDate endDate institution')
      .populate('student', 'name email');

    if (!certificate) {
      return sendError(res, 'Invalid certificate. No record found matching this verification code.', 404);
    }

    return sendSuccess(res, 'Certificate verified successfully', {
      isValid: true,
      certificate,
    });
  } catch (error) {
    next(error);
  }
};

// Issue certificates for event participants (Organizer or Admin)
const issueCertificatesForEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { certificateType = 'Participation', onlyAttended = false } = req.body;

    const event = await Event.findById(eventId).populate('institution');
    if (!event) {
      return sendError(res, 'Event not found', 404);
    }

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return sendError(res, 'Unauthorized to issue certificates for this event', 403);
    }

    const regQuery = {
      event: eventId,
      registrationStatus: onlyAttended ? 'Attended' : { $in: ['Registered', 'Attended'] },
    };

    const registrations = await Registration.find(regQuery).populate('student');

    if (registrations.length === 0) {
      return sendError(res, 'No eligible participants found for certificate generation', 400);
    }

    const issuedCertificates = [];

    for (const reg of registrations) {
      if (!reg.student) continue;

      // Check if already issued
      let existing = await Certificate.findOne({
        event: eventId,
        student: reg.student._id,
      });

      if (!existing) {
        const uniqueSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
        const certId = `EN-${new Date().getFullYear()}-${uniqueSuffix}`;
        const verCode = `VER-${crypto.randomBytes(6).toString('hex')}`;

        const cert = await Certificate.create({
          certificateId: certId,
          event: eventId,
          student: reg.student._id,
          studentName: reg.student.name,
          eventTitle: event.title,
          eventDate: new Date(event.startDate).toLocaleDateString(),
          certificateType,
          verificationCode: verCode,
          issuedByInstitution: event.institution?.name || 'Academic Host Institution',
          title: `Certificate of ${certificateType}`,
        });
        issuedCertificates.push(cert);

        await Notification.create({
          recipient: reg.student._id,
          sender: req.user._id,
          type: 'result_announcement',
          title: `Certificate Issued: ${event.title}`,
          message: `Your ${certificateType} certificate (${certId}) for "${event.title}" is now available in My Certificates.`,
          link: `/student/certificates`,
          relatedEvent: event._id,
        });
      }
    }

    return sendSuccess(
      res,
      issuedCertificates.length > 0
        ? `Successfully issued ${issuedCertificates.length} certificate(s) for this event.`
        : 'All eligible participants already have certificates issued for this event.',
      { count: issuedCertificates.length }
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentCertificates,
  verifyCertificate,
  issueCertificatesForEvent,
};
