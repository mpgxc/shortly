type HttpErrorStatus = 400 | 401 | 403 | 404 | 409 | 422 | 500

export const errorStatusMap = new Map<string, HttpErrorStatus>([
  ['SLUG_GENERATION_FAILED', 500],
  ['LINK_NOT_FOUND', 404],
  ['STORAGE_UPLOAD_FAILED', 500],
])

export const getStatusForKind = (kind: string): HttpErrorStatus =>
  errorStatusMap.get(kind) ?? 500
