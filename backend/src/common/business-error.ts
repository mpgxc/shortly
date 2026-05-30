export type BusinessErrorInput = {
  readonly kind: string
  readonly message: string
}

export class BusinessError extends Error {
  readonly input: BusinessErrorInput

  private constructor(input: BusinessErrorInput, cause?: unknown) {
    super(input.message, { cause })
    this.name = 'BusinessError'
    this.input = input
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, BusinessError.create)
    }
    Object.setPrototypeOf(this, BusinessError.prototype)
  }

  static create(input: BusinessErrorInput, cause?: unknown): BusinessError {
    return new BusinessError(input, cause)
  }
}
