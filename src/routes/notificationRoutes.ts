import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { listMyNotifications, markAsRead } from '../controllers/notificationController';

const router = Router();

router.get('/', authenticate, listMyNotifications);
router.post('/:id/read', authenticate, markAsRead);

export default router;