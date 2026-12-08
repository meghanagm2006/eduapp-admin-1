/**
 * Student controller: CRUD, search, pagination and dashboard statistics.
 */
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { STUDENT_FIELDS } = require('../validators/studentValidators');

/** Whitelist request fields (prevents mass assignment of e.g. createdBy). */
const pickFields = (source) =>
  STUDENT_FIELDS.reduce((acc, key) => {
    if (Object.prototype.hasOwnProperty.call(source, key)) acc[key] = source[key];
    return acc;
  }, {});

/** Escape user text for safe use inside a RegExp. */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findStudentOr404 = async (id) => {
  const student = await Student.findById(id);
  if (!student) throw ApiError.notFound(`Student not found with id ${id}`);
  return student;
};

/**
 * GET /api/students
 * Query: page, limit, search, status (all|active|inactive), sort
 */
exports.getStudents = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const search = (req.query.search || '').trim();
  const status = req.query.status || 'all';
  const sort = req.query.sort || '-createdAt';

  const filter = {};
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { rollNumber: regex }, { email: regex }];
  }
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  const [students, total] = await Promise.all([
    Student.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Student.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    count: students.length,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    data: students,
  });
});

/**
 * GET /api/students/:id
 */
exports.getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate('createdBy', 'name email');
  if (!student) throw ApiError.notFound(`Student not found with id ${req.params.id}`);
  res.status(200).json({ success: true, data: student });
});

/**
 * POST /api/students
 */
exports.createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create({ ...pickFields(req.body), createdBy: req.user._id });
  res.status(201).json({
    success: true,
    message: 'Student created successfully',
    data: student,
  });
});

/**
 * PUT /api/students/:id  - full replacement of editable fields
 */
exports.replaceStudent = asyncHandler(async (req, res) => {
  const student = await findStudentOr404(req.params.id);
  const data = pickFields(req.body);
  if (!Object.prototype.hasOwnProperty.call(data, 'phone')) data.phone = '';

  student.set(data);
  await student.save();

  res.status(200).json({
    success: true,
    message: 'Student updated successfully',
    data: student,
  });
});

/**
 * PATCH /api/students/:id  - partial update
 */
exports.patchStudent = asyncHandler(async (req, res) => {
  const student = await findStudentOr404(req.params.id);
  student.set(pickFields(req.body));
  await student.save();

  res.status(200).json({
    success: true,
    message: 'Student updated successfully',
    data: student,
  });
});

/**
 * DELETE /api/students/:id
 */
exports.deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw ApiError.notFound(`Student not found with id ${req.params.id}`);

  res.status(200).json({
    success: true,
    message: `Student "${student.name}" deleted successfully`,
    data: { id: student.id },
  });
});

/**
 * GET /api/students/stats - aggregated numbers for the dashboard
 */
exports.getStats = asyncHandler(async (req, res) => {
  const withPercentage = [
    { $match: { 'subjects.0': { $exists: true } } },
    { $addFields: { percentage: { $avg: '$subjects.marks' } } },
  ];

  const [counts, performance, gradeBuckets, topPerformers, subjectAverages, recentStudents, courses] =
    await Promise.all([
      Student.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { $sum: { $cond: ['$isActive', 1, 0] } },
          },
        },
      ]),
      Student.aggregate([
        ...withPercentage,
        {
          $group: {
            _id: null,
            averagePercentage: { $avg: '$percentage' },
            highest: { $max: '$percentage' },
            passed: { $sum: { $cond: [{ $gte: [{ $min: '$subjects.marks' }, 40] }, 1, 0] } },
            graded: { $sum: 1 },
          },
        },
      ]),
      Student.aggregate([
        ...withPercentage,
        {
          $bucket: {
            groupBy: '$percentage',
            boundaries: [0, 40, 50, 60, 70, 80, 90, 101],
            default: 'other',
            output: { count: { $sum: 1 } },
          },
        },
      ]),
      Student.aggregate([
        ...withPercentage,
        { $sort: { percentage: -1 } },
        { $limit: 5 },
        { $project: { name: 1, rollNumber: 1, course: 1, percentage: { $round: ['$percentage', 2] } } },
      ]),
      Student.aggregate([
        { $unwind: '$subjects' },
        { $group: { _id: '$subjects.name', average: { $avg: '$subjects.marks' }, students: { $sum: 1 } } },
        { $sort: { students: -1, _id: 1 } },
        { $limit: 8 },
        { $project: { _id: 0, subject: '$_id', average: { $round: ['$average', 1] }, students: 1 } },
      ]),
      Student.find().sort('-createdAt').limit(5),
      Student.aggregate([
        { $group: { _id: '$course', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
        { $project: { _id: 0, course: '$_id', count: 1 } },
      ]),
    ]);

  const gradeLabels = { 0: 'F', 40: 'D', 50: 'C', 60: 'B', 70: 'B+', 80: 'A', 90: 'A+' };
  const gradeDistribution = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'].map((grade) => {
    const bucket = gradeBuckets.find((b) => gradeLabels[b._id] === grade);
    return { grade, count: bucket ? bucket.count : 0 };
  });

  const c = counts[0] || { total: 0, active: 0 };
  const p = performance[0] || { averagePercentage: null, highest: null, passed: 0, graded: 0 };

  res.status(200).json({
    success: true,
    data: {
      totalStudents: c.total,
      activeStudents: c.active,
      inactiveStudents: c.total - c.active,
      averagePercentage: p.averagePercentage === null ? null : Math.round(p.averagePercentage * 100) / 100,
      highestPercentage: p.highest === null ? null : Math.round(p.highest * 100) / 100,
      passRate: p.graded ? Math.round((p.passed / p.graded) * 1000) / 10 : null,
      gradeDistribution,
      topPerformers,
      subjectAverages,
      courses,
      recentStudents,
    },
  });
});
