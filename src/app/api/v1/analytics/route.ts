const events: Record<string, unknown>[] = []
export async function GET() { return Response.json({ total: events.length, events: events.slice(-50) }) }
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  events.push(body)
  return Response.json({ ok: true })
}
