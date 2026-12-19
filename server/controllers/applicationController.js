const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Application = require('../models/Application');
const { STATUS_OPTIONS } = require('../models/Application');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((err) => ({ field: err.path, message: err.msg })),
    });
    return true;
  }
  return false;
};

// @desc    Get all applications for current user (with search, filter, sort)
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res, next) => {
  try {
    const { search, status, sort = 'newest' } = req.query;
    const query = { user: req.user._id };

    if (search && typeof search === 'string' && search.trim()) {
      const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ company: safeRegex }, { position: safeRegex }];
    }

    if (status && typeof status === 'string' && status !== 'All') {
      if (!STATUS_OPTIONS.includes(status)) {
        return res.status(400).json({
          message: `Invalid status filter. Must be one of: All, ${STATUS_OPTIONS.join(', ')}`,
        });
      }
      query.status = status;
    }

    let sortOption = { appliedDate: -1, createdAt: -1 };
    let useCollation = false;

    switch (sort) {
      case 'oldest':
        sortOption = { appliedDate: 1, createdAt: 1 };
        break;
      case 'company_asc':
        sortOption = { company: 1, appliedDate: -1 };
        useCollation = true;
        break;
      case 'company_desc':
        sortOption = { company: -1, appliedDate: -1 };
        useCollation = true;
        break;
      case 'newest':
      default:
        sortOption = { appliedDate: -1, createdAt: -1 };
        break;
    }

    let dbQuery = Application.find(query).sort(sortOption);
    if (useCollation) {
      dbQuery = dbQuery.collation({ locale: 'en', strength: 2 });
    }

    const applications = await dbQuery.lean();

    res.status(200).json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics for current user
// @route   GET /api/applications/stats
// @access  Private
const getApplicationStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const [groupedCounts, recentApplications] = await Promise.all([
      Application.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find({ user: userId })
        .sort({ appliedDate: -1, createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const counts = STATUS_OPTIONS.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    let total = 0;
    for (const item of groupedCounts) {
      if (Object.prototype.hasOwnProperty.call(counts, item._id)) {
        counts[item._id] = item.count;
      }
      total += item.count;
    }

    const respondedCount =
      counts.Assessment + counts.Interview + counts.Selected + counts.Rejected;
    const responseRate = total > 0 ? Number(((respondedCount / total) * 100).toFixed(1)) : 0;

    const statusBreakdown = STATUS_OPTIONS.map((status) => ({
      status,
      count: counts[status],
    }));

    res.status(200).json({
      total,
      counts,
      statusBreakdown,
      respondedCount,
      responseRate,
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID format.' });
    }

    const application = await Application.findOne({ _id: id, user: req.user._id }).lean();
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.status(200).json({ application });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res, next) => {
  try {
    if (handleValidationErrors(req, res)) return;

    const { company, position, status, appliedDate, location, jobType, notes, jobUrl } = req.body;

    const application = await Application.create({
      user: req.user._id,
      company: company.trim(),
      position: position.trim(),
      status: status || 'Applied',
      appliedDate: appliedDate ? new Date(appliedDate) : new Date(),
      location: location ? location.trim() : '',
      jobType: jobType || 'Full-time',
      notes: notes ? notes.trim() : '',
      jobUrl: jobUrl ? jobUrl.trim() : '',
    });

    res.status(201).json({
      message: 'Application added successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID format.' });
    }

    if (handleValidationErrors(req, res)) return;

    const allowedFields = [
      'company',
      'position',
      'status',
      'appliedDate',
      'location',
      'jobType',
      'notes',
      'jobUrl',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        if (field === 'appliedDate') {
          updates[field] = new Date(req.body[field]);
        } else if (typeof req.body[field] === 'string') {
          updates[field] = req.body[field].trim();
        } else {
          updates[field] = req.body[field];
        }
      }
    }

    const application = await Application.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.status(200).json({
      message: 'Application updated successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID format.' });
    }

    const deleted = await Application.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.status(200).json({
      message: 'Application deleted successfully',
      id: deleted._id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};
