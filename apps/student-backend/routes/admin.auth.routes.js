import express from 'express';
import { login, logout, createAdmin } from '../controllers/admin.auth.controller.js';
import { getSession } from '../controllers/admin.auth.session.js';
import requireAdminAuth from '../middlewares/requireAdminAuth.js';

const router = express.Router();

// Public Admin Routes
router.post('/login', login);
router.get('/session', getSession);

// Protected Admin Routes
router.post('/logout', requireAdminAuth, logout);
router.post('/create-admin', requireAdminAuth, createAdmin);

export default router;
