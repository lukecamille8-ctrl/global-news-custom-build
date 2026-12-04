import { getAuthenticatedReader, PRIVATE_NO_STORE } from '../../../../../lib/http'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { payload, reader } = await getAuthenticatedReader(request)
  if (!reader) {
    return Response.json({ reader: null }, { headers: PRIVATE_NO_STORE })
  }
  const user = await payload.findByID({
    collection: 'readers',
    id: reader.id,
    depth: 0,
    overrideAccess: true,
  })
  return Response.json({
    reader: { id: user.id, displayName: user.displayName },
  }, { headers: PRIVATE_NO_STORE })
}
