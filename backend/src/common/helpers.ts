type Ok<T> = {
  readonly kind: 'ok'
  readonly isOk: true
  readonly value: T
}

type Err<E> = {
  readonly kind: 'err'
  readonly isOk: false
  readonly error: E
}

export type Result<T, E> = Ok<T> | Err<E>

const Ok = <T = void>(value?: T): Ok<T> => ({
  kind: 'ok',
  isOk: true,
  value: value as T,
})

const Err = <E>(error: E): Err<E> => ({
  kind: 'err',
  isOk: false,
  error,
})

export const Result = {
  Ok,
  Err,
}
