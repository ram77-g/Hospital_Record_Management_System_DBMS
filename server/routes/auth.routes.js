import express from 'express';
import { login, register, getCurrentUser } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', login);

// @route   POST /api/auth/register
// @desc    Register a new patient
// @access  Public
router.post('/register', register);

// @route   GET /api/auth/me
// @desc    Get current user's profile
// @access  Private
router.get('/me', authenticate, getCurrentUser);

export default router;
