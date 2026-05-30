import { customAlphabet } from 'nanoid'

const safeAlphabet = '23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ'

export const generateSlug = customAlphabet(safeAlphabet, 8)
