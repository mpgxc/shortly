export interface Link {
  id: string
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: string
}

export interface ListLinksResponse {
  links: Link[]
  total: number
}
