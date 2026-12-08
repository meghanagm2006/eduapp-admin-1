const { body } = require('express-validator');

const registerRules = [
  body('name')
    .isString().withMessage('Name must be text')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('email')
    .isString().withMessage('Email must be text')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .toLowerCase(),
  body('password')
    .isString().withMessage('Password must be text')
    .isLength({ min: 8, max: 128 }).withMessage('Password must be 8-128 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain at least one letter')
    .matches(/\d/).withMessage('Password must contain at least one number'),
];

const loginRules = [
  body('email')
    .isString().withMessage('Email must be text')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .toLowerCase(),
  body('password')
    .isString().withMessage('Password must be text')
    .notEmpty().withMessage('Password is required'),
];

module.exports = { registerRules, loginRules };
