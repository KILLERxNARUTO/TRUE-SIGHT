import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { createResource, getResourceDownloadUrl, listMyResources } from '../controllers/resourceController';

const router = Router();

router.post('/', authenticate, authorize(['MENTOR']), createResource);
router.get('/', authenticate, authorize(['MENTOR']), listMyResources);
router.get('/:id/download-url', authenticate, getResourceDownloadUrl);

export default router;