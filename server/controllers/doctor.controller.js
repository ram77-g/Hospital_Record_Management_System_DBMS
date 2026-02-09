import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

// @desc    Get doctor's profile
// @route   GET /api/doctors/profile
// @access  Private (Doctor)
export const getDoctorProfile = async (req, res, next) => {
  try {
    const { Password, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor's profile
// @route   PUT /api/doctors/profile
// @access  Private (Doctor)
export const updateDoctorProfile = async (req, res, next) => {
  try {
    const doctorId = req.user.Doctor_ID;
    const { Name, Email, Contact_No, Password } = req.body;

    let hashedPassword = null;
    if (Password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(Password, salt);
    }

    const [result] = await pool.query(
      `UPDATE Doctor SET 
        Name = COALESCE(?, Name),
        Email = COALESCE(?, Email),
        Contact_No = COALESCE(?, Contact_No),
        Password = COALESCE(?, Password)
      WHERE Doctor_ID = ?`,
      [Name, Email, Contact_No, hashedPassword, doctorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const [updatedUser] = await pool.query('SELECT * FROM Doctor WHERE Doctor_ID = ?', [doctorId]);
    const { Password: _, ...userWithoutPassword } = updatedUser[0];

    res.json({ message: 'Profile updated successfully', user: userWithoutPassword });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor's upcoming appointments (from today onward)
// @route   GET /api/doctors/appointments
// @access  Private (Doctor)
export const getTodaysAppointments = async (req, res, next) => {
  try {
    const doctorId = req.user.Doctor_ID;
    const [appointments] = await pool.query(
      `SELECT a.*, p.Name as Patient_Name, p.Date_Of_Birth 
       FROM Appointment a 
       JOIN Patient p ON a.Patient_ID = p.Patient_ID
       WHERE a.Doctor_ID = ? 
         AND a.Status IN ('Scheduled','Pending Approval','Completed')
       ORDER BY a.Appointment_Date DESC, a.Appointment_Time DESC`,
      [doctorId]
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// @desc    Search for patients
// @route   GET /api/doctors/patients/search
// @access  Private (Doctor)
export const searchPatients = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.json([]);
    }
    const [patients] = await pool.query(
      "SELECT Patient_ID, Name, Email, Date_Of_Birth FROM Patient WHERE Name LIKE ? OR Email LIKE ? LIMIT 10",
      [`%${query}%`, `%${query}%`]
    );
    res.json(patients);
  } catch (error) {
    next(error);
  }
};

// @desc    Log that a doctor has viewed a patient's history
// @route   POST /api/doctors/log-view
// @access  Private (Doctor)
export const logPatientHistoryView = async (req, res, next) => {
  try {
    const doctorId = req.user.Doctor_ID;
    const { patientId } = req.body;

    if (!patientId) {
      return res.status(400).json({ message: 'Patient ID is required.' });
    }

    // Execute the stored procedure
    await pool.query('CALL log_doctor_view(?, ?)', [doctorId, patientId]);

    res.status(200).json({ message: 'Patient history view logged successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a specific patient's medical history for a doctor
// @route   GET /api/doctors/patients/:patientId/history
// @access  Private (Doctor)
export const getPatientHistoryForDoctor = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const [history] = await pool.query('CALL get_patient_history(?)', [patientId]);
    res.json(history[0]);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new diagnostic record for a patient
// @route   POST /api/doctors/diagnostics
// @access  Private (Doctor)
export const addDiagnosticRecord = async (req, res, next) => {
  try {
    const doctorId = req.user.Doctor_ID;
    const { patientId, appointmentId, diagnosis, prescription, notes } = req.body;

    if (!patientId || !appointmentId) {
        return res.status(400).json({ message: 'Patient ID and Appointment ID are required.' });
    }

    // Execute the stored procedure
    // This will fail if the trg_check_history_view_before_insert trigger condition is not met
    const [result] = await pool.query(
      'CALL insert_diagnostic(?, ?, ?, ?, ?, ?)',
      [doctorId, patientId, appointmentId, diagnosis, prescription, notes]
    );

        // After successfully adding the record, update the appointment status
    await pool.query(
      "UPDATE Appointment SET Status = 'Completed' WHERE Appointment_ID = ?",
      [appointmentId]
    );

        const [updatedAppointment] = await pool.query('SELECT * FROM Appointment WHERE Appointment_ID = ?', [appointmentId]);

    res.status(201).json({
      message: 'Diagnostic record added and appointment completed successfully',
      recordId: result[0][0].New_Record_ID,
      updatedAppointment: updatedAppointment[0]
    });
  } catch (error) {
    // Catch the specific error from the trigger
    if (error.sqlState === '45000') {
        return res.status(403).json({ message: error.sqlMessage });
    }
    next(error);
  }
};
