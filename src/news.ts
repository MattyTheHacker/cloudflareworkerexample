export type NewsFields = { title: string; summary: string; body: string };
export type NewsItem = NewsFields & {
  id: number;
  published_at: string;
  edited_by: string | null;
  approved: 0 | 1;
};

export const uploadedImageIds = (body: string) =>
  Array.from(body.matchAll(/\/images\/([\w-]{36})/g), ([, id]) => id);

export async function listNews(db: D1Database) {
  const { results } = await db
    .prepare("SELECT * FROM news ORDER BY published_at DESC")
    .all<NewsItem>();
  return results;
}

export const listLiveNews = async (db: D1Database) =>
  (await listNews(db)).filter((item) => item.approved);

export const findNews = (db: D1Database, id: string) =>
  db.prepare("SELECT * FROM news WHERE id = ?").bind(id).first<NewsItem>();

export const addNews = (
  db: D1Database,
  { title, summary, body }: NewsFields,
  editedBy: string,
) =>
  db
    .prepare(
      "INSERT INTO news (title, summary, body, edited_by, approved) VALUES (?, ?, ?, ?, 0)",
    )
    .bind(title, summary, body, editedBy)
    .run();

export const updateNews = (
  db: D1Database,
  id: string,
  { title, summary, body }: NewsFields,
  editedBy: string,
) =>
  db
    .prepare(
      "UPDATE news SET title = ?, summary = ?, body = ?, edited_by = ?, approved = 0 WHERE id = ?",
    )
    .bind(title, summary, body, editedBy, id)
    .run();

export const approveNews = (db: D1Database, id: string, approver: string) =>
  db
    .prepare("UPDATE news SET approved = 1 WHERE id = ? AND edited_by IS NOT ?")
    .bind(id, approver)
    .run();

export const deleteNews = (db: D1Database, id: string) =>
  db
    .prepare("DELETE FROM news WHERE id = ? RETURNING *")
    .bind(id)
    .first<NewsItem>();
