import { body } from 'express-validator';

export const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 255 }).withMessage('Full name must be 2–255 characters'),

  body('birthDate')
    .notEmpty().withMessage('Birth date is required')
    .isISO8601().withMessage('Birth date must be a valid ISO 8601 date (YYYY-MM-DD)')
    .custom((value: string) => {
      const date = new Date(value);
      const now = new Date();
      if (date >= now) throw new Error('Birth date must be in the past');
      const age = now.getFullYear() - date.getFullYear();
      if (age < 1 || age > 150) throw new Error('Invalid birth date');
      return true;
    }),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Email must be valid')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one digit'),

  body('role')
    .optional()
    .isIn(['admin', 'user']).withMessage('Role must be either "admin" or "user"'),
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Email must be valid'),

  body('password')
    .notEmpty().withMessage('Password is required'),
];
