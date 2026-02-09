import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import patientRoutes from './routes/patient.routes.js';
import doctorRoutes from './routes/doctor.routes.js';
import adminRoutes from './routes/admin.routes.js';
import publicRoutes from './routes/public.routes.js';
import { errorHandler } from './middleware/error.js';
import pool from './config/db.js';
import bcrypt from 'bcryptjs';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  // Ensure a default admin account exists for first-time setup
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS cnt FROM `Admin`');
    if (rows[0].cnt === 0) {
      const defaultAdminEmail = process.env.ADMIN_EMAIL || 'admin@hospital.local';
      const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
      const hashed = await bcrypt.hash(defaultAdminPassword, 10);
      await pool.query(
        'INSERT INTO `Admin` (Name, Email, Password, Role) VALUES (?, ?, ?, ?)',
        ['Master Admin', defaultAdminEmail, hashed, 'admin']
      );
      console.log('Default admin user created:', defaultAdminEmail);
    }
  } catch (e) {
    console.error('Failed to ensure default admin:', e);
  }
});

export default app;
