import { env } from '@/common/environment'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { s3 } from './client'

export async function getSignedStorageUrl(
  key: string,
  expiresIn: number = env.AWS_SIGNED_URL_EXPIRES_IN
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: env.AWS_BUCKET,
    Key: key,
  })

  return getSignedUrl(s3, command, { expiresIn })
}
