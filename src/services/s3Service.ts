import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env';

const hasS3 = Boolean(env.AWS_S3_REGION && env.AWS_S3_BUCKET && env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY);

export const s3 = hasS3
  ? new S3Client({
      region: env.AWS_S3_REGION!,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY!,
      },
    })
  : null;

export async function getUploadUrl(key: string, contentType: string, expiresInSec = 900) {
  if (!s3) throw new Error('S3 is not configured');
  const command = new PutObjectCommand({ Bucket: env.AWS_S3_BUCKET!, Key: key, ContentType: contentType });
  return getSignedUrl(s3, command, { expiresIn: expiresInSec });
}

export async function getDownloadUrl(key: string, expiresInSec = 900) {
  if (!s3) throw new Error('S3 is not configured');
  const command = new GetObjectCommand({ Bucket: env.AWS_S3_BUCKET!, Key: key });
  return getSignedUrl(s3, command, { expiresIn: expiresInSec });
}