import express from 'express';
import { getAvailableDoctors } from '../controllers/public.controller.js';

const router = express.Router();

// @route   GET /api/public/doctors
// @desc    Get a list of available doctors for appointments
// @access  Public
router.get('/doctors', getAvailableDoctors);

export default router;
