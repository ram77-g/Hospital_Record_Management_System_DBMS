import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

// Map API roles to actual table and id column names from database.sql
const ROLE_METADATA = {
  patient: { table: 'Patient', idColumn: 'Patient_ID' },
  doctor: { table: 'Doctor', idColumn: 'Doctor_ID' },
  admin: { table: 'Admin', idColumn: 'Admin_ID' }
};

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Check if user exists in their respective table (respect actual schema)
    const meta = ROLE_METADATA[decoded.role];
    const [user] = await pool.query(
      `SELECT * FROM \`${meta.table}\` WHERE \`${meta.idColumn}\` = ?`,
      [decoded.userId]
    );

    if (!user.length) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = { id: decoded.userId, role: decoded.role, ...user[0] };
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }
    next();
  };
};
