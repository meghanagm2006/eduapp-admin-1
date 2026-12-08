/**
 * Request validation for student endpoints.
 *
 *   create  (POST)  - required: name, rollNumber, email, course, semester
 *   replace (PUT)   - full replacement: every field required (phone optional)
 *   patch   (PATCH) - every field optional, but at least one must be present
 */
const { body, param, query } = require('express-validator');

const STUDENT_FIELDS = [
  'name',
  'rollNumber',
  'email',
  'phone',
  'course',
  'semester',
  'subjects',
  'enrollmentDate',
  'isActive',
];

const SORT_OPTIONS = ['name', '-name', 'rollNumber', '-rollNumber', 'createdAt', '-createdAt', 'enrollmentDate', '-enrollmentDate'];

const idParam = [param('id').isMongoId().withMessage('Invalid student ID')];

function studentRules(mode) {
  const isPatch = mode === 'patch';
  const isReplace = mode === 'replace';

  // Make a chain optional for PATCH (and for fields optional on create)
  const req = (chain, requiredOnCreate = true) =>
    isPatch || (!isReplace && !requiredOnCreate) ? chain.optional() : chain;

  const rules = [
    req(
      body('name')
        .isString().withMessage('Name must be text')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters')
    ),
    req(
      body('rollNumber')
        .isString().withMessage('Roll number must be text')
        .trim()
        .notEmpty().withMessage('Roll number is required')
        .isLength({ max: 30 }).withMessage('Roll number cannot exceed 30 characters')
        .matches(/^[A-Za-z0-9/-]+$/).withMessage('Roll number may contain only letters, numbers, "-" and "/"')
        .toUpperCase()
    ),
    req(
      body('email')
        .isString().withMessage('Email must be text')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email')
        .toLowerCase()
    ),
    body('phone')
      .optional({ values: 'falsy' })
      .isString().withMessage('Phone must be text')
      .trim()
      .matches(/^\+?[0-9\s-]{7,15}$/).withMessage('Please provide a valid phone number'),
    req(
      body('course')
        .isString().withMessage('Course must be text')
        .trim()
        .notEmpty().withMessage('Course is required')
        .isLength({ max: 100 }).withMessage('Course cannot exceed 100 characters')
    ),
    req(
      body('semester')
        .isInt({ min: 1, max: 12 }).withMessage('Semester must be a whole number between 1 and 12')
        .toInt()
    ),
    req(
      body('subjects')
        .isArray({ max: 15 }).withMessage('Subjects must be a list of at most 15 items')
        .custom((subjects) => {
          const names = subjects.map((s) => String((s && s.name) || '').trim().toLowerCase());
          if (new Set(names).size !== names.length) {
            throw new Error('Subject names must be unique');
          }
          return true;
        }),
      false
    ),
    body('subjects.*.name')
      .isString().withMessage('Subject name must be text')
      .trim()
      .notEmpty().withMessage('Subject name is required')
      .isLength({ max: 60 }).withMessage('Subject name cannot exceed 60 characters'),
    body('subjects.*.marks')
      .isFloat({ min: 0, max: 100 }).withMessage('Marks must be a number between 0 and 100')
      .toFloat(),
    req(
      body('enrollmentDate')
        .isISO8601().withMessage('Enrollment date must be a valid date (YYYY-MM-DD)')
        .toDate(),
      false
    ),
    req(
      body('isActive')
        .isBoolean({ strict: true }).withMessage('isActive must be true or false')
        .toBoolean(true),
      false
    ),
  ];

  if (isPatch) {
    rules.unshift(
      body().custom((value) => {
        if (!value || !STUDENT_FIELDS.some((f) => Object.prototype.hasOwnProperty.call(value, f))) {
          throw new Error(`Provide at least one of: ${STUDENT_FIELDS.join(', ')}`);
        }
        return true;
      })
    );
  }

  return rules;
}

const listQueryRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
  query('search').optional().isString().trim().isLength({ max: 100 }).withMessage('search is too long'),
  query('status').optional().isIn(['all', 'active', 'inactive']).withMessage('status must be all, active or inactive'),
  query('sort').optional().isIn(SORT_OPTIONS).withMessage(`sort must be one of: ${SORT_OPTIONS.join(', ')}`),
];

module.exports = {
  STUDENT_FIELDS,
  idParam,
  createRules: studentRules('create'),
  replaceRules: studentRules('replace'),
  patchRules: studentRules('patch'),
  listQueryRules,
};
