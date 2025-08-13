import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { mentorAnalytics, menteeAnalytics } from '../controllers/analyticsController';

const router = Router();

router.get('/mentor', authenticate, authorize(['MENTOR']), mentorAnalytics);
router.get('/mentee', authenticate, authorize(['MENTEE']), menteeAnalytics);

export default router;