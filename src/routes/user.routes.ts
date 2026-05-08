import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { registerValidation, loginValidation } from './user.validators';

const router = Router();

/**
 * @route   POST /api/users/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', validate(registerValidation), UserController.register);

/**
 * @route   POST /api/users/login
 * @desc    Login and get JWT token
 * @access  Public
 */
router.post('/login', validate(loginValidation), UserController.login);

/**
 * @route   GET /api/users
 * @desc    Get all users (admin only)
 * @access  Private — Admin
 */
router.get('/', authenticate, UserController.getAll);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID (admin or self)
 * @access  Private — Admin | Self
 */
router.get('/:id', authenticate, UserController.getById);

/**
 * @route   PATCH /api/users/:id/block
 * @desc    Block a user (admin or self)
 * @access  Private — Admin | Self
 */
router.patch('/:id/block', authenticate, UserController.block);

export default router;
