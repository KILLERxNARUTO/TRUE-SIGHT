import { Router } from 'express';
import authRoutes from './authRoutes';
import healthRoutes from './healthRoutes';
import sessionsRoutes from './sessionsRoutes';
import profileRoutes from './profileRoutes';
import reviewRoutes from './reviewRoutes';
import resourceRoutes from './resourceRoutes';
import paymentRoutes from './paymentRoutes';
import notificationRoutes from './notificationRoutes';
import analyticsRoutes from './analyticsRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/', healthRoutes);
router.use('/sessions', sessionsRoutes);
router.use('/profiles', profileRoutes);
router.use('/reviews', reviewRoutes);
router.use('/resources', resourceRoutes);
router.use('/payments', paymentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);

export default router;