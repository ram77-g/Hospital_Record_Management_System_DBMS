import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

// --- Doctor Management ---
export const getAllDoctors = async (req, res, next) => {
  try {
    const [doctors] = await pool.query('SELECT Doctor_ID, Name, Email, Specialization, Qualification, Experience, Contact_No, Department_ID, Available FROM Doctor');
    res.json(doctors);
  } catch (error) {
    next(error);
  }
};

export const createDoctor = async (req, res, next) => {
  try {
    const { Name, Email, Password, Specialization, Department_ID, Available = true } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(Password, salt);
    const [result] = await pool.query(
      'INSERT INTO Doctor (Name, Email, Password, Specialization, Department_ID, Available) VALUES (?, ?, ?, ?, ?, ?)',
      [Name, Email, hashedPassword, Specialization, Department_ID, Available]
    );
    res.status(201).json({ message: 'Doctor created successfully', doctorId: result.insertId });
  } catch (error) {
    next(error);
  }
};

export const updateDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Name, Email, Specialization, Qualification, Experience, Contact_No, Department_ID, Available } = req.body;
    await pool.query(
      'UPDATE Doctor SET Name = ?, Email = ?, Specialization = ?, Qualification = ?, Experience = ?, Contact_No = ?, Department_ID = ?, Available = ? WHERE Doctor_ID = ?',
      [Name, Email, Specialization, Qualification, Experience, Contact_No, Department_ID, Available, id]
    );
    res.json({ message: 'Doctor updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM Doctor WHERE Doctor_ID = ?', [id]);
    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// --- Department Management ---
export const getAllDepartments = async (req, res, next) => {
  try {
    const [departments] = await pool.query('SELECT * FROM Department');
    res.json(departments);
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { Department_Name, Location } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Department (Department_Name, Location) VALUES (?, ?)',
      [Department_Name, Location]
    );
    res.status(201).json({ message: 'Department created successfully', departmentId: result.insertId });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Department_Name, Location } = req.body;
    await pool.query(
      'UPDATE Department SET Department_Name = ?, Location = ? WHERE Department_ID = ?',
      [Department_Name, Location, id]
    );
    res.json({ message: 'Department updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM Department WHERE Department_ID = ?', [id]);
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// --- Patient Management ---
export const getAllPatients = async (req, res, next) => {
  try {
    const [patients] = await pool.query('SELECT Patient_ID, Name, Email, Date_Of_Birth, Gender, Contact_No, Address, Blood_Group FROM Patient');
    res.json(patients);
  } catch (error) {
    next(error);
  }
};

export const createPatient = async (req, res, next) => {
  try {
    const { Name, Email, Password, Gender, Contact_No } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(Password, salt);
    const [result] = await pool.query(
      'INSERT INTO Patient (Name, Email, Password, Gender, Contact_No) VALUES (?, ?, ?, ?, ?)',
      [Name, Email, hashedPassword, Gender, Contact_No]
    );
    res.status(201).json({ message: 'Patient created successfully', patientId: result.insertId });
  } catch (error) {
    next(error);
  }
};

export const updatePatient = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Name, Email, Date_Of_Birth, Gender, Contact_No, Address, Blood_Group } = req.body;
    await pool.query(
      'UPDATE Patient SET Name = ?, Email = ?, Date_Of_Birth = ?, Gender = ?, Contact_No = ?, Address = ?, Blood_Group = ? WHERE Patient_ID = ?',
      [Name, Email, Date_Of_Birth, Gender, Contact_No, Address, Blood_Group, id]
    );
    res.json({ message: 'Patient updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deletePatient = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM Patient WHERE Patient_ID = ?', [id]);
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getAllAppointments = async (req, res, next) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.*, p.Name as Patient_Name, d.Name as Doctor_Name 
       FROM Appointment a
       JOIN Patient p ON a.Patient_ID = p.Patient_ID
       JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       WHERE a.Status IN ('Scheduled', 'Completed', 'Cancelled', 'No-Show', 'Pending Approval', 'Rescheduled')
       ORDER BY a.Appointment_Date DESC, a.Appointment_Time DESC`
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// --- Appointment Management ---
export const getPendingAppointments = async (req, res, next) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.*, p.Name as Patient_Name, d.Name as Doctor_Name 
       FROM Appointment a
       JOIN Patient p ON a.Patient_ID = p.Patient_ID
       JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       WHERE a.Status = 'Pending Approval'
       ORDER BY a.Appointment_Date, a.Appointment_Time`
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Status, Appointment_Date, Appointment_Time, Notes } = req.body;

    // Validate Status
    const validStatuses = ['Scheduled', 'Completed', 'Cancelled', 'No-Show', 'Pending Approval', 'Rescheduled'];
    if (!validStatuses.includes(Status)) {
      return res.status(400).json({ message: 'Invalid status provided.' });
    }

    if (Status === 'Rescheduled') {
      await pool.query(
        'UPDATE Appointment SET Status = ?, Appointment_Date = ?, Appointment_Time = ?, Notes = ? WHERE Appointment_ID = ?',
        [Status, Appointment_Date, Appointment_Time, Notes, id]
      );
    } else {
      await pool.query(
        'UPDATE Appointment SET Status = ? WHERE Appointment_ID = ?',
        [Status, id]
      );
    }
    res.json({ message: `Appointment ${id} status updated to ${Status}` });
  } catch (error) {
    next(error);
  }
};

// --- Appointment Scheduling ---
export const scheduleAppointment = async (req, res, next) => {
  try {
    const adminId = req.user.Admin_ID;
    const { Appointment_Date, Appointment_Time, Patient_ID, Doctor_ID } = req.body;
    const [result] = await pool.query(
      "INSERT INTO Appointment (Appointment_Date, Appointment_Time, Patient_ID, Doctor_ID, Scheduled_By_Admin_ID, Status) VALUES (?, ?, ?, ?, ?, 'Scheduled')",
      [Appointment_Date, Appointment_Time, Patient_ID, Doctor_ID, adminId]
    );
    res.status(201).json({ message: 'Appointment scheduled successfully', appointmentId: result.insertId });
  } catch (error) {
    next(error);
  }
};

export const getUnbilledAppointments = async (req, res, next) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.Appointment_ID, a.Appointment_Date, p.Name as Patient_Name, d.Name as Doctor_Name
       FROM Appointment a
       JOIN Patient p ON a.Patient_ID = p.Patient_ID
       JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       LEFT JOIN Billing b ON a.Appointment_ID = b.Appointment_ID
       WHERE a.Status = 'Completed' AND b.Bill_ID IS NULL`
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// --- Billing Management ---
export const createBill = async (req, res, next) => {
  try {
    const adminId = req.user.Admin_ID;
    const { Appointment_ID, Base_Fee, Additional_Charges, Payment_Method, Payment_Status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Billing (Appointment_ID, Base_Fee, Additional_Charges, Payment_Method, Payment_Status, Created_By_Admin_ID) VALUES (?, ?, ?, ?, ?, ?)',
      [Appointment_ID, Base_Fee, Additional_Charges, Payment_Method, Payment_Status, adminId]
    );
    res.status(201).json({ message: 'Bill created successfully', billId: result.insertId });
  } catch (error) {
    next(error);
  }
};

export const getAllBills = async (req, res, next) => {
  try {
    const [bills] = await pool.query(
      `SELECT b.*, p.Name as Patient_Name, d.Name as Doctor_Name
       FROM Billing b
       JOIN Appointment a ON b.Appointment_ID = a.Appointment_ID
       JOIN Patient p ON a.Patient_ID = p.Patient_ID
       JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       ORDER BY b.Bill_Date DESC`
    );
    res.json(bills);
  } catch (error) {
    next(error);
  }
};

export const approvePayment = async (req, res, next) => {
  try {
    const { billId } = req.params;
    await pool.query(
      "UPDATE Billing SET Payment_Status = 'Paid' WHERE Bill_ID = ?",
      [billId]
    );
    res.status(200).json({ message: 'Payment approved successfully.' });
  } catch (error) {
    next(error);
  }
};

// --- Audit Log ---
export const getAuditLog = async (req, res, next) => {
  try {
    const [logs] = await pool.query('SELECT * FROM Audit_Log ORDER BY Change_Timestamp DESC');
    res.json(logs);
  } catch (error) {
    next(error);
  }
};
