import { getPayload, type Payload } from 'payload'
import type { ReaderIdentity } from '../access/readers'
import { getReaderIdentity } from '../access/readers'
import config from '@payload-config'
export { getPublicArticleID, isSameOriginMutation, readJSONBody } from './request-validation'

export const PRIVATE_NO_STORE = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
}

export async function getPayloadInstance(): Promise<Payload> {
  return getPayload({ config })
}

export async function getAuthenticatedReader(request: Request): Promise<{
  payload: Payload
  reader: ReaderIdentity | null
}> {
  const payload = await getPayloadInstance()
  const result = await payload.auth({ headers: request.headers, canSetHeaders: false })
  return {
    payload,
    reader: getReaderIdentity(result.user),
  }
}

