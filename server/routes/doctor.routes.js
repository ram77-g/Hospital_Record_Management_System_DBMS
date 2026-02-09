import express from 'express';
import {
  getDoctorProfile,
  updateDoctorProfile,
  getTodaysAppointments,
  searchPatients,
  logPatientHistoryView,
  getPatientHistoryForDoctor,
  addDiagnosticRecord
} from '../controllers/doctor.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes in this file are for authenticated doctors
router.use(authenticate, authorize(['doctor']));

// Profile routes
router.route('/profile')
  .get(getDoctorProfile)
  .put(updateDoctorProfile);

// Dashboard route
router.get('/appointments', getTodaysAppointments);

// Patient management routes
router.get('/patients/search', searchPatients);
router.post('/log-view', logPatientHistoryView);
router.get('/patients/:patientId/history', getPatientHistoryForDoctor);

// Diagnostics route
router.post('/diagnostics', addDiagnosticRecord);

export default router;
