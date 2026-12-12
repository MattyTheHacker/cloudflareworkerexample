export type NewsFields = { title: string; summary: string; body: string };
export type NewsItem = NewsFields & { id: number; published_at: string };

export const uploadedImageIds = (body: string) =>
  Array.from(body.matchAll(/\/images\/([\w-]{36})/g), ([, id]) => id);

export async function listNews(db: D1Database) {
  const { results } = await db
    .prepare("SELECT * FROM news ORDER BY published_at DESC")
    .all<NewsItem>();
  return results;
}

export const findNews = (db: D1Database, id: string) =>
  db.prepare("SELECT * FROM news WHERE id = ?").bind(id).first<NewsItem>();

export const addNews = (db: D1Database, { title, summary, body }: NewsFields) =>
  db
    .prepare("INSERT INTO news (title, summary, body) VALUES (?, ?, ?)")
    .bind(title, summary, body)
    .run();

export const updateNews = (
  db: D1Database,
  id: string,
  { title, summary, body }: NewsFields,
) =>
  db
    .prepare("UPDATE news SET title = ?, summary = ?, body = ? WHERE id = ?")
    .bind(title, summary, body, id)
    .run();

export const deleteNews = (db: D1Database, id: string) =>
  db
    .prepare("DELETE FROM news WHERE id = ? RETURNING *")
    .bind(id)
    .first<NewsItem>();
