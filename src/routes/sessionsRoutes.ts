import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { requestBooking, accept, reject, cancel, reschedule } from '../controllers/sessionController';

const router = Router();

router.post('/', authenticate, authorize(['MENTEE']), requestBooking);
router.post('/:id/accept', authenticate, authorize(['MENTOR']), accept);
router.post('/:id/reject', authenticate, authorize(['MENTOR']), reject);
router.post('/:id/cancel', authenticate, authorize(['MENTEE', 'MENTOR']), cancel);
router.post('/:id/reschedule', authenticate, authorize(['MENTEE', 'MENTOR']), reschedule);

export default router;