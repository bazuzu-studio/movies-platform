import type { Access } from 'payload'
import { checkRole } from './checkRole'

/**
 * Видимость черновиков: анонимы и обычные пользователи видят только то, что
 * относится к опубликованному тайтлу, admin/editor — всё.
 *
 * `statusPath` — путь от документа до `_status` тайтла (content). У дочерних
 * коллекций (сезоны, серии, источники, озвучки) своего статуса нет, поэтому
 * он проверяется по родителю: иначе серии и ссылки на плеер скрытого тайтла
 * читались напрямую через API.
 *
 * Аварийный выключатель: CONTENT_PUBLIC_DRAFTS=true открывает всё (например,
 * пока пайплайн ещё не пишет `_status = 'published'` — см. DOKPLOY_UPDATE.md).
 */
export const publishedByStatus =
  (statusPath: string): Access =>
  ({ req: { user } }) => {
    if (process.env.CONTENT_PUBLIC_DRAFTS === 'true') return true
    if (user && checkRole(['admin', 'editor'], user)) return true

    return { [statusPath]: { equals: 'published' } }
  }

/** Для самой коллекции content. */
export const publishedOrEditor: Access = publishedByStatus('_status')
