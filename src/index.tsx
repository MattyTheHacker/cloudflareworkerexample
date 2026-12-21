import { Hono } from "hono";
import { csrf } from "hono/csrf";
import editorScript from "../dist/editor.js";
import { layout } from "./layout";
import {
  addNews,
  approveNews,
  deleteNews,
  findNews,
  listLiveNews,
  listNews,
  type NewsFields,
  updateNews,
  uploadedImageIds,
} from "./news";
import {
  AboutPage,
  AddNewsPage,
  AdminPage,
  ContactPage,
  EditNewsPage,
  HomePage,
  NewsItemPage,
  NewsListPage,
  NotFoundPage,
} from "./pages";
import styles from "./styles.css";

const app = new Hono<{ Bindings: Env; Variables: { email: string } }>({
  strict: false,
});

async function deleteUnusedImages(env: Env, oldBody: string) {
  const news = await listNews(env.DB);
  const usedIds = news.flatMap((item) => uploadedImageIds(item.body));
  const unusedIds = uploadedImageIds(oldBody).filter(
    (id) => !usedIds.includes(id),
  );
  if (unusedIds.length) await env.IMAGE_BUCKET.delete(unusedIds);
}

app.use(layout, async (c, next) => {
  await next();
  c.header("X-Robots-Tag", "noindex");
});

app.use("/admin/*", csrf(), async (c, next) => {
  const identity = await c.executionCtx.access?.getIdentity();
  if (!identity?.email) return c.text("Staff login required", 403);
  c.set("email", identity.email);
  await next();
});

app.notFound((c) => {
  c.status(404);
  return c.render(<NotFoundPage />);
});

app.get("/styles.css", (c) =>
  c.body(styles, 200, { "Content-Type": "text/css" }),
);

app.get("/editor.js", (c) =>
  c.body(editorScript, 200, { "Content-Type": "text/javascript" }),
);

app.get("/images/:id", async (c) => {
  const image = await c.env.IMAGE_BUCKET.get(c.req.param("id"));
  if (!image) return c.notFound();
  return c.body(image.body, 200, {
    "Content-Type": "image/webp",
    "Cache-Control": "public, max-age=31536000, immutable",
  });
});

app.get("/", async (c) => {
  const news = await listLiveNews(c.env.DB);
  return c.render(<HomePage latestNews={news.slice(0, 3)} />);
});

app.get("/news", async (c) =>
  c.render(<NewsListPage news={await listLiveNews(c.env.DB)} />),
);

app.get("/news/:id", async (c) => {
  const item = await findNews(c.env.DB, c.req.param("id"));
  if (!item?.approved) return c.notFound();
  return c.render(<NewsItemPage item={item} />);
});

app.get("/about", (c) => c.render(<AboutPage />));

app.get("/contact", (c) => c.render(<ContactPage />));

app.get("/admin", async (c) =>
  c.render(<AdminPage news={await listNews(c.env.DB)} />),
);

app.get("/admin/new", (c) => c.render(<AddNewsPage />));

app.post("/admin/new", async (c) => {
  await addNews(c.env.DB, await c.req.parseBody<NewsFields>(), c.get("email"));
  return c.redirect("/admin");
});

app.post("/admin/images", async (c) => {
  const image = await c.req.blob();
  const shrunkImage = await c.env.IMAGES.input(image.stream())
    .transform({ width: 1600, fit: "scale-down" })
    .output({ format: "image/webp" });
  const id = crypto.randomUUID();
  await c.env.IMAGE_BUCKET.put(id, await shrunkImage.response().arrayBuffer());
  return c.text(`/images/${id}`);
});

app.get("/admin/:id", async (c) => {
  const item = await findNews(c.env.DB, c.req.param("id"));
  if (!item) return c.notFound();
  return c.render(<EditNewsPage item={item} email={c.get("email")} />);
});

app.post("/admin/:id", async (c) => {
  const id = c.req.param("id");
  const oldItem = await findNews(c.env.DB, id);
  if (!oldItem) return c.notFound();
  await updateNews(
    c.env.DB,
    id,
    await c.req.parseBody<NewsFields>(),
    c.get("email"),
  );
  await deleteUnusedImages(c.env, oldItem.body);
  return c.redirect("/admin");
});

app.post("/admin/:id/approve", async (c) => {
  await approveNews(c.env.DB, c.req.param("id"), c.get("email"));
  return c.redirect("/admin");
});

app.post("/admin/:id/delete", async (c) => {
  const item = await deleteNews(c.env.DB, c.req.param("id"));
  if (item) await deleteUnusedImages(c.env, item.body);
  return c.redirect("/admin");
});

export default app;
