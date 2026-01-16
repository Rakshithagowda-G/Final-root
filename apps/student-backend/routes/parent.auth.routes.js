import express from 'express';
import { login, logout, getSession } from '../controllers/parent.auth.controller.js';
import requireParentAuth from '../middlewares/requireParentAuth.js';

const router = express.Router();

router.post('/login', login);
router.post('/logout', requireParentAuth, logout);
router.get('/session', getSession);

export default router;
