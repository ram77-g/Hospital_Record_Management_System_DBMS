import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

// Map API roles to actual table and id column names from database.sql
const ROLE_METADATA = {
  patient: { table: 'Patient', idColumn: 'Patient_ID' },
  doctor: { table: 'Doctor', idColumn: 'Doctor_ID' },
  admin: { table: 'Admin', idColumn: 'Admin_ID' }
};

const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '1d' }
  );
};

export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Please provide email, password, and role' });
    }

    // Check if the role is valid
    if (!['patient', 'doctor', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Check if user exists (respect actual table names/casing)
    const { table, idColumn } = ROLE_METADATA[role];
    const [user] = await pool.query(
      `SELECT * FROM \`${table}\` WHERE Email = ?`,
      [email]
    );

    if (user.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const userData = user[0];

    // Verify password
    const isMatch = await bcrypt.compare(password, userData.Password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token using the correct id column
    const token = generateToken(userData[idColumn], role);

    // Remove password from response
    const { Password, ...userWithoutPassword } = userData;

    res.json({
      success: true,
      token,
      user: {
        ...userWithoutPassword,
        role
      }
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, ...rest } = req.body;

    // Check required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Only allow patient registration through this endpoint
    if (role !== 'patient') {
      return res.status(403).json({ message: 'Unauthorized registration' });
    }

    // Check if user already exists (Patient table per schema)
    const [existingUser] = await pool.query(
      'SELECT * FROM `Patient` WHERE Email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert new patient respecting schema (Name, Contact_No, Blood_Group, Medical_History, ...)
    const fullName = `${firstName} ${lastName}`.trim();
    const [result] = await pool.query(
      `INSERT INTO \`Patient\` 
       (Name, Email, Password, Date_Of_Birth, Gender, Contact_No, Address, Blood_Group, Medical_History)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fullName || null,
        email,
        hashedPassword,
        rest.dateOfBirth || null,
        rest.gender || null,
        rest.phone || null,            // maps to Contact_No
        rest.address || null,
        rest.bloodType || null,        // maps to Blood_Group
        rest.medicalHistory || null    // maps to Medical_History
      ]
    );

    // Generate token
    const token = generateToken(result.insertId, 'patient');

    // Get the newly created user
    const [newUser] = await pool.query(
      'SELECT * FROM `Patient` WHERE Patient_ID = ?',
      [result.insertId]
    );

    const { Password: _, ...userWithoutPassword } = newUser[0];

    res.status(201).json({
      success: true,
      token,
      user: {
        ...userWithoutPassword,
        role: 'patient'
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const { id, role } = req.user;

    const { table, idColumn } = ROLE_METADATA[role];
    const [user] = await pool.query(
      `SELECT * FROM \`${table}\` WHERE \`${idColumn}\` = ?`,
      [id]
    );

    if (user.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { Password, ...userWithoutPassword } = user[0];

    res.json({
      success: true,
      user: {
        ...userWithoutPassword,
        role
      }
    });
  } catch (error) {
    next(error);
  }
};
