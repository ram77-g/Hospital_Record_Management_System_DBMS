import pool from '../config/db.js';

// @desc    Get all available doctors for booking
// @route   GET /api/public/doctors
// @access  Public (or Authenticated)
export const getAvailableDoctors = async (req, res, next) => {
  try {
    const [doctors] = await pool.query(
      "SELECT Doctor_ID, Name, Specialization FROM Doctor ORDER BY Name"
    );
    res.json(doctors);
  } catch (error) {
    next(error);
  }
};
