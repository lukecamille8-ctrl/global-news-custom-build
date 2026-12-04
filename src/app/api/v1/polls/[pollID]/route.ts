import { getPayload } from 'payload'
import config from '@payload-config'
import { getPublicArticleID, PRIVATE_NO_STORE } from '../../../../../lib/http'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ pollID: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  const { pollID: candidate } = await params
  const pollID = getPublicArticleID(candidate)
  if (pollID === null) {
    return Response.json({ error: 'Poll not found.' }, { status: 404, headers: PRIVATE_NO_STORE })
  }
  const payload = await getPayload({ config })
  const poll = await payload.findByID({
    collection: 'polls',
    id: pollID,
    depth: 0,
    overrideAccess: false,
  }).catch(() => null)
  if (!poll || !poll.isActive || Date.parse(poll.closesAt) <= Date.now()) {
    return Response.json({ error: 'Poll not found.' }, { status: 404, headers: PRIVATE_NO_STORE })
  }
  const article = await payload.findByID({
    collection: 'articles',
    id: typeof poll.article === 'object' ? poll.article.id : poll.article,
    depth: 0,
    overrideAccess: true,
  }).catch(() => null)
  if (!article || article._status !== 'published' || article.editorialStatus === 'archived') {
    return Response.json({ error: 'Poll not found.' }, { status: 404, headers: PRIVATE_NO_STORE })
  }
  const votes = await payload.find({
    collection: 'poll-votes',
    where: { poll: { equals: poll.id } },
    limit: 5000,
    depth: 0,
    overrideAccess: true,
  })
  const counts = new Map<string, number>()
  for (const vote of votes.docs) counts.set(vote.optionID, (counts.get(vote.optionID) ?? 0) + 1)

  return Response.json({
    poll: {
      id: poll.id,
      question: poll.question,
      closesAt: poll.closesAt,
      options: (poll.options ?? []).map((option) => ({
        id: option.id,
        label: option.label,
        votes: counts.get(option.id ?? '') ?? 0,
      })),
    },
  }, { headers: PRIVATE_NO_STORE })
}
