const Institution = require('../models/Institution');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { escapeRegex, isValidHttpUrl } = require('../utils/validators');

// Get all institutions
const getAllInstitutions = async (req, res, next) => {
  try {
    const { search, type, city, state, limit = 50, page = 1 } = req.query;

    const query = { isActive: true };

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { city: { $regex: safeSearch, $options: 'i' } },
        { state: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (type) {
      query.type = type;
    }

    if (city && city.trim()) {
      query.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
    }

    if (state && state.trim()) {
      query.state = { $regex: escapeRegex(state.trim()), $options: 'i' };
    }

    const total = await Institution.countDocuments(query);
    const institutions = await Institution.find(query)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return sendSuccess(res, 'Institutions retrieved successfully', institutions, 200, {
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// Get single institution
const getInstitutionById = async (req, res, next) => {
  try {
    const institution = await Institution.findById(req.params.id);
    if (!institution) {
      return sendError(res, 'Institution not found', 404);
    }
    return sendSuccess(res, 'Institution details', institution);
  } catch (error) {
    next(error);
  }
};

// Create new institution (Admin only)
const createInstitution = async (req, res, next) => {
  try {
    const { name, code, type, address, city, state, website, contactEmail, contactPhone, description, logo } =
      req.body;

    if (!name || !city || !state) {
      return sendError(res, 'Institution name, city, and state are required', 400);
    }

    if (website && !isValidHttpUrl(website)) {
      return sendError(res, 'Website URL must begin with http:// or https://', 400);
    }

    const existing = await Institution.findOne({ name: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') });
    if (existing) {
      return sendError(res, 'An institution with this name already exists', 409);
    }

    const institution = await Institution.create({
      name: name.trim(),
      code: code ? code.trim().toUpperCase() : '',
      type: type || 'University',
      address: address || '',
      city: city.trim(),
      state: state.trim(),
      website: website || '',
      contactEmail: contactEmail ? contactEmail.toLowerCase().trim() : '',
      contactPhone: contactPhone || '',
      description: description || '',
      logo: logo || '',
    });

    return sendSuccess(res, 'Institution added successfully', institution, 201);
  } catch (error) {
    next(error);
  }
};

// Update institution (Admin only)
const updateInstitution = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'code',
      'type',
      'address',
      'city',
      'state',
      'website',
      'contactEmail',
      'contactPhone',
      'description',
      'logo',
      'isActive',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.website && !isValidHttpUrl(updates.website)) {
      return sendError(res, 'Website URL must begin with http:// or https://', 400);
    }
    if (updates.logo && !isValidHttpUrl(updates.logo)) {
      return sendError(res, 'Logo URL must begin with http:// or https://', 400);
    }
    if (updates.name) updates.name = updates.name.trim();
    if (updates.code) updates.code = updates.code.trim().toUpperCase();
    if (updates.city) updates.city = updates.city.trim();
    if (updates.state) updates.state = updates.state.trim();
    if (updates.contactEmail) updates.contactEmail = updates.contactEmail.toLowerCase().trim();

    const institution = await Institution.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!institution) {
      return sendError(res, 'Institution not found', 404);
    }

    return sendSuccess(res, 'Institution updated successfully', institution);
  } catch (error) {
    next(error);
  }
};

// Delete or deactivate institution (Admin only)
const deleteInstitution = async (req, res, next) => {
  try {
    const institution = await Institution.findById(req.params.id);
    if (!institution) {
      return sendError(res, 'Institution not found', 404);
    }

    institution.isActive = false;
    await institution.save();

    return sendSuccess(res, 'Institution deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllInstitutions,
  getInstitutionById,
  createInstitution,
  updateInstitution,
  deleteInstitution,
};
