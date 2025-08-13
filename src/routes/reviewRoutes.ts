import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { createReview, respondToReview } from '../controllers/reviewController';

const router = Router();

router.post('/', authenticate, authorize(['MENTEE']), createReview);
router.post('/:id/respond', authenticate, authorize(['MENTOR']), respondToReview);

export default router;