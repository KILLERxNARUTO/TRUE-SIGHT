import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { createPaymentIntent, stripeWebhook } from '../controllers/paymentController';

const router = Router();

router.post('/intent', authenticate, authorize(['MENTEE']), createPaymentIntent);
router.post('/webhook', stripeWebhook);

export default router;