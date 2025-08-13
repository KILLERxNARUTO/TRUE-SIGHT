import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { getUploadUrl, getDownloadUrl } from '../services/s3Service';
import { created, ok } from '../utils/apiResponse';

export async function createResource(req: Request, res: Response) {
  const user = (req as any).user as { id: string };
  const { title, description, type, key, contentType, visibility } = z
    .object({
      title: z.string().min(1),
      description: z.string().optional(),
      type: z.enum(['DOCUMENT', 'LINK', 'VIDEO', 'OTHER']),
      key: z.string().min(3),
      contentType: z.string().min(3),
      visibility: z.enum(['PUBLIC', 'PRIVATE']).default('PRIVATE'),
    })
    .parse(req.body);

  const uploadUrl = await getUploadUrl(key, contentType);
  const resource = await prisma.resource.create({
    data: { mentorId: user.id, title, description: description ?? null, type, url: key, visibility },
  });
  return res.status(201).json(created({ resource, uploadUrl }));
}

export async function getResourceDownloadUrl(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const resource = await prisma.resource.findUnique({ where: { id } });
  if (!resource) return res.status(404).json({ success: false, message: 'Not found' });
  const url = await getDownloadUrl(resource.url);
  return res.json(ok({ url }));
}

export async function listMyResources(req: Request, res: Response) {
  const userId = (req as any).user.id as string;
  const resources = await prisma.resource.findMany({ where: { mentorId: userId }, orderBy: { createdAt: 'desc' } });
  return res.json(ok(resources));
}