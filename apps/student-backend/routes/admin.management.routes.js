import express from 'express';
import { createAdmin, getAdmins } from '../controllers/admin.management.controller.js';
import requireAdminAuth from '../middlewares/requireAdminAuth.js';
import requireSuperAdmin from '../middlewares/requireSuperAdmin.js';

const router = express.Router();

// Apply generic admin auth to all routes here (must be logged in as Admin)
router.use(requireAdminAuth);

// GET /api/admin/admins - List admins (Allowed for all admins? Or just Super Admin? 
// Requirement Phase 5: "Super Admin... Can see all admins". 
// Normal Admin: "Can view dashboard... CANNOT create admins".
// Implies Normal Admin MIGHT be allowed to see? 
// Let's restrict LIST to Super Admin based on "Super Admin... Can see all admins" distinction.
// Actually, usually beneficial for all admins to see team. 
// But strictly following "Super Admin... Can see all admins" implies exclusivity.
// Let's protect both with requireSuperAdmin for now to be safe/strict.
router.get('/admins', requireSuperAdmin, getAdmins);

// POST /api/admin/admins - Create admin (Super Admin only)
router.post('/admins', requireSuperAdmin, createAdmin);

export default router;
