import { Router } from 'express';
import { z } from 'zod';
import { register, login, refresh, me } from '../controllers/authController';
import { validate } from '../middlewares/validate';
import { authenticate } from '../middlewares/auth';

const router = Router();

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().min(1),
    role: z.enum(['MENTOR', 'MENTEE']),
  }),
  query: z.object({}).optional().default({}),
  params: z.object({}).optional().default({}),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
  }),
  query: z.object({}).optional().default({}),
  params: z.object({}).optional().default({}),
});

const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(10) }),
  query: z.object({}).optional().default({}),
  params: z.object({}).optional().default({}),
});

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(refreshSchema), refresh);
router.get('/me', authenticate, me);

export default router;