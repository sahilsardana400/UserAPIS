import express from 'express';
import { signup } from '../controllers/auth.controller.js';
import { validateLogin } from '../middleware/validate.middleware.js';
import { login } from '../controllers/auth.controller.js';
import { validateSignup } from '../middleware/validate.middleware.js';

const router = express.Router();
router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);
export default router;