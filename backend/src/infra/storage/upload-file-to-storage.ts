import { randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import { env } from '@/common/environment'
import { Upload } from '@aws-sdk/lib-storage'
import { z } from 'zod'
import { logger } from '../logger'
import { s3 } from './client'
import { getSignedStorageUrl } from './get-signed-storage-url'

const uploadFileToStorageInput = z.object({
  folder: z.enum(['exports']),
  fileName: z.string(),
  fileKey: z.string().optional(),
  contentType: z.string(),
  contentStream: z.instanceof(Readable),
})

type UploadFileToStorageInput = z.input<typeof uploadFileToStorageInput>

const log = logger.child({ module: 'upload-file-to-storage' })

export async function uploadFileToStorage(input: UploadFileToStorageInput) {
  const { folder, fileName, fileKey, contentType, contentStream } =
    uploadFileToStorageInput.parse(input)

  const uniqueFileName = fileKey ?? `${folder}/${randomUUID()}-${fileName}`

  log.info('Uploading file to storage', {
    fileName,
    folder,
  })

  const upload = new Upload({
    client: s3,
    params: {
      Key: uniqueFileName,
      Bucket: env.AWS_BUCKET,
      Body: contentStream,
      ContentType: contentType,
    },
  })

  await upload.done()

  logger.info('File uploaded successfully', {
    fileName,
    folder,
    key: uniqueFileName,
  })

  const url = await getSignedStorageUrl(uniqueFileName)

  return { key: uniqueFileName, url }
}
