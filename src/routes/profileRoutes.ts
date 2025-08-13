import { Router } from 'express';
import { getPublicProfile, updateMyProfile } from '../controllers/profileController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.get('/:id', getPublicProfile);
router.patch('/me', authenticate, updateMyProfile);

export default router;