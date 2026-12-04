import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  try {
    const payload = await getPayload({ config })
    await payload.find({
      collection: 'users',
      depth: 0,
      limit: 1,
      overrideAccess: true,
    })

    return Response.json({ status: 'ok' }, { headers: noStore })
  } catch {
    console.error('Health check failed: application database is unavailable.')
    return Response.json({ status: 'unavailable' }, { status: 503, headers: noStore })
  }
}
