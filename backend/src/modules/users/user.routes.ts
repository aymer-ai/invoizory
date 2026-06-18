import { Router } from 'express';
import { UserController } from './user.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import {
  updateUserSchema,
  changePasswordSchema,
  deleteAccountSchema
} from './user.schema.js';

const router = Router();

// Secure all routes with authentication middleware
router.use(requireAuth);

router.get('/me', UserController.getMe);
router.patch('/me', validate({ body: updateUserSchema }), UserController.updateMe);
router.patch('/me/password', validate({ body: changePasswordSchema }), UserController.changePassword);
router.delete('/me', validate({ body: deleteAccountSchema }), UserController.deleteMe);

export const userRoutes = router;
