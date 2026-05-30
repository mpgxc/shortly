import { env } from '@/common/environment'
import { S3Client } from '@aws-sdk/client-s3'

export const s3 = new S3Client({
  region: env.AWS_REGION,
  // credentials: {
  //   accessKeyId: env.AWS_ACCESS_KEY_ID as string,
  //   secretAccessKey: env.AWS_SECRET_ACCESS_KEY as string,
  // },
})
