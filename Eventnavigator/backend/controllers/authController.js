const User = require('../models/User');
const Institution = require('../models/Institution');
const { generateToken } = require('../utils/token');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const resolveInstitution = async ({ institutionId, institutionName, collegeContact }) => {
  if (institutionId) {
    const existingById = await Institution.findById(institutionId);
    if (existingById) return existingById;
  }

  if (institutionName && institutionName.trim()) {
    const cleanName = institutionName.trim();
    const existingByName = await Institution.findOne({
      name: new RegExp(`^${escapeRegex(cleanName)}$`, 'i'),
    });
    if (existingByName) return existingByName;

    const contactStr = (collegeContact || '').trim();
    const isEmail = contactStr.includes('@') && !contactStr.startsWith('http');

    return await Institution.create({
      name: cleanName,
      website: !isEmail ? contactStr : '',
      contactEmail: isEmail ? contactStr.toLowerCase() : '',
      isActive: true,
    });
  }

  return null;
};

// Register a new student
const registerStudent = async (req, res, next) => {
  try {
    const { name, email, password, institutionId, institutionName, department, studentIdNumber, phone } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 'Name, email, and password are required', 400);
    }

    if (password.length < 6) {
      return sendError(res, 'Password must be at least 6 characters long', 400);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return sendError(res, 'An account with this email address already exists', 409);
    }

    const institution = await resolveInstitution({ institutionId, institutionName });

    const student = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'student',
      institution: institution ? institution._id : null,
      department: department || '',
      studentIdNumber: studentIdNumber || '',
      phone: phone || '',
    });

    const populatedStudent = await User.findById(student._id).populate('institution');
    const token = generateToken({ id: student._id, role: student.role });

    return sendSuccess(
      res,
      'Student registration successful. Welcome to EventNavigator!',
      {
        user: populatedStudent.toSafeObject(),
        token,
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

// Register a new organizer
const registerOrganizer = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      institutionId,
      institutionName,
      designation,
      officialEmail,
      phone,
      website,
      collegeContact,
    } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 'Name, email, and password are required', 400);
    }

    if (password.length < 6) {
      return sendError(res, 'Password must be at least 6 characters long', 400);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return sendError(res, 'An account with this email address already exists', 409);
    }

    const contactValue = (collegeContact !== undefined ? collegeContact : website) || '';
    const institution = await resolveInstitution({
      institutionId,
      institutionName,
      collegeContact: contactValue,
    });

    const organizer = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'organizer',
      institution: institution ? institution._id : null,
      phone: phone || '',
      organizerDetails: {
        designation: designation || '',
        officialEmail: officialEmail || (contactValue.includes('@') ? contactValue.trim() : email),
        website: contactValue.trim(),
        verified: true,
      },
    });

    const populatedOrganizer = await User.findById(organizer._id).populate('institution');
    const token = generateToken({ id: organizer._id, role: organizer.role });

    return sendSuccess(
      res,
      'Organizer account created successfully. Welcome to EventNavigator!',
      {
        user: populatedOrganizer.toSafeObject(),
        token,
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

// User login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 'Please provide both email and password', 400);
    }

    // Explicitly select password field as it is excluded by default
    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('institution');

    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Your account is deactivated. Please contact support.', 403);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const token = generateToken({ id: user._id, role: user.role });

    return sendSuccess(res, 'Login successful', {
      user: user.toSafeObject(),
      token,
    });
  } catch (error) {
    next(error);
  }
};

// Get current logged-in user details
const getCurrentUser = async (req, res) => {
  return sendSuccess(res, 'Profile retrieved', {
    user: req.user.toSafeObject(),
  });
};

// Update profile
const updateProfile = async (req, res, next) => {
  try {
    const user = req.user;
    const {
      name,
      phone,
      bio,
      department,
      studentIdNumber,
      institutionId,
      institutionName,
      designation,
      website,
      collegeContact,
      profileImage,
    } = req.body;

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (profileImage !== undefined) user.profileImage = profileImage;

    if (user.role === 'student') {
      if (department !== undefined) user.department = department.trim();
      if (studentIdNumber !== undefined) user.studentIdNumber = studentIdNumber.trim();
    }

    const contactValue = collegeContact !== undefined ? collegeContact : website;

    if (user.role === 'organizer') {
      user.organizerDetails = {
        ...user.organizerDetails,
        designation: designation !== undefined ? designation : user.organizerDetails?.designation,
        website: contactValue !== undefined ? contactValue.trim() : user.organizerDetails?.website,
      };
    }

    if (institutionId || institutionName) {
      const inst = await resolveInstitution({
        institutionId,
        institutionName,
        collegeContact: contactValue,
      });
      if (inst) {
        user.institution = inst._id;
      }
    }

    await user.save();
    const updatedUser = await User.findById(user._id).populate('institution');

    return sendSuccess(res, 'Profile updated successfully', {
      user: updatedUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

// Change password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return sendError(res, 'Both current and new password are required', 400);
    }

    if (newPassword.length < 6) {
      return sendError(res, 'New password must be at least 6 characters long', 400);
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return sendError(res, 'Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();

    return sendSuccess(res, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  registerOrganizer,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
};
