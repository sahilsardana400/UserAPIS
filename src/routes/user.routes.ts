import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getProfile,updateProfile,
  deleteProfile } from '../controllers/user.controller.js';
import upload from '../middleware/upload.middleware.js';
import { getUsers } from '../controllers/user.controller.js';
import { authorizeRoles } from '../middleware/role.middleware.js';

const router = express.Router();
router.get('/me', protect, getProfile);

router.put('/me', protect, (req, res, next) => {
  upload.single('profileImage')(req, res, (err: any) => {
    if (err) {
      return res.status(400).json({
        message: err.message || 'File upload error'
      });
    }
    next();
  });
}, updateProfile);

router.delete('/me', protect, deleteProfile);

router.get('/',protect,authorizeRoles('admin'),getUsers);

export default router;