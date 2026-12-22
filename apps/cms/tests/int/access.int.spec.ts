import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import { describe, it, beforeAll, afterAll, expect } from 'vitest'

/** Дочерние записи скрытого тайтла не должны читаться без прав редактора. */
let payload: Payload
const run = Date.now()
const collections = ['seasons', 'episodes', 'episode-sources', 'title-dubs'] as const
type Ids = Record<'content' | 'voiceovers' | (typeof collections)[number], number>
let shown: Ids
let hidden: Ids
let user: any

async function make(status: 'published' | 'draft'): Promise<Ids> {
  const create = async (collection: any, data: any): Promise<number> =>
    (await payload.create({ collection, data, draft: false })).id as number
  const key = `${status}-${run}`
  const content = await create('content', {
    type: 'series', titleRu: key, titleEn: key, slug: key, releaseYear: 2026,
    status, _status: status,
  })
  const voiceovers = await create('voiceovers', { title: key, slug: key, kodikId: key })
  const seasons = await create('seasons', { content, seasonNumber: 1 })
  const episodes = await create('episodes', { season: seasons, episodeNumber: 1, title: key })
  return {
    content, voiceovers, seasons, episodes,
    'episode-sources': await create('episode-sources', {
      episode: episodes, voiceover: voiceovers, playerLink: `https://kodikplayer.com/${key}`,
    }),
    'title-dubs': await create('title-dubs', { content, voiceover: voiceovers, kodikId: key }),
  }
}

const ids = async (collection: any, asUser?: any) =>
  (await payload.find({ collection, overrideAccess: false, user: asUser, pagination: false, depth: 0 }))
    .docs.map((d: any) => d.id)

describe('доступ к черновикам', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    shown = await make('published')
    hidden = await make('draft')
    user = await payload.create({
      collection: 'users',
      data: { email: `u${run}@example.com`, password: 'password-123', roles: ['user'] },
    })
    user = { ...user, roles: ['user'], collection: 'users' }
  })

  afterAll(async () => {
    await payload.destroy()
  })

  for (const collection of collections) {
    it(`${collection}: гость и пользователь видят только опубликованное`, async () => {
      for (const who of [undefined, user]) {
        const visible = await ids(collection, who)
        expect(visible).toContain(shown[collection])
        expect(visible).not.toContain(hidden[collection])
        await expect(
          payload.findByID({ collection, id: hidden[collection], overrideAccess: false, user: who }),
        ).rejects.toThrow()
      }
    })

    it(`${collection}: редактор видит всё`, async () => {
      const editor = { id: user.id, collection: 'users', roles: ['editor'] }
      expect(await ids(collection, editor)).toContain(hidden[collection])
    })
  }

  it('join-поле не отдаёт серии скрытого тайтла', async () => {
    const res = await payload.find({
      collection: 'seasons', overrideAccess: false, where: { id: { equals: shown.seasons } }, depth: 2,
    })
    expect((res.docs[0] as any).episodes.docs).toHaveLength(1)
  })

  it('история версий закрыта для обычного пользователя', async () => {
    await expect(
      payload.findVersions({ collection: 'content', overrideAccess: false, user }),
    ).rejects.toThrow()
  })

  it('снятие с публикации скрывает серии и убирает тайтл из поиска', async () => {
    const search = async () =>
      (await payload.find({
        collection: 'search-results' as any, overrideAccess: false,
        where: { slug: { equals: `published-${run}` } },
      })).totalDocs
    expect(await search()).toBe(1)
    await payload.update({ collection: 'content', id: shown.content, data: { _status: 'draft' } })
    for (const collection of collections) {
      expect(await ids(collection)).not.toContain(shown[collection])
    }
    expect(await search()).toBe(0)
  })
})
