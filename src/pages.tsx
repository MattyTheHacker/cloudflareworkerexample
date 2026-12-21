import { micromark } from "micromark";
import { type NewsItem, uploadedImageIds } from "./news";

const PageHeading = ({ text }: { text: string }) => (
  <>
    <title>{`${text} | Silsden News`}</title>
    <h1>{text}</h1>
  </>
);

const PublishedDate = ({ item }: { item: NewsItem }) => (
  <time datetime={item.published_at}>
    {new Date(item.published_at).toLocaleDateString("en-GB", {
      dateStyle: "long",
      timeZone: "Europe/London",
    })}
  </time>
);

const CardImage = ({ item }: { item: NewsItem }) => {
  const [imageId] = uploadedImageIds(item.body);
  return imageId && <img src={`/images/${imageId}`} alt="" loading="lazy" />;
};

const NewsCards = ({ news }: { news: NewsItem[] }) => (
  <ul class="cards">
    {news.map((item) => (
      <li>
        <CardImage item={item} />
        <PublishedDate item={item} />
        <h2>
          <a href={`/news/${item.id}`}>{item.title}</a>
        </h2>
        <p>{item.summary}</p>
      </li>
    ))}
  </ul>
);

export const HomePage = ({ latestNews }: { latestNews: NewsItem[] }) => (
  <>
    <title>Silsden News</title>
    <section class="hero">
      <h1>What's happening in Silsden</h1>
      <p>News and events from around the town.</p>
    </section>
    <NewsCards news={latestNews} />
    <a class="button" href="/news">
      See all news
    </a>
  </>
);

export const NewsListPage = ({ news }: { news: NewsItem[] }) => (
  <>
    <PageHeading text="News" />
    <NewsCards news={news} />
  </>
);

export const NewsItemPage = ({ item }: { item: NewsItem }) => (
  <article>
    <PageHeading text={item.title} />
    <PublishedDate item={item} />
    <p class="summary">{item.summary}</p>
    <div
      class="news-body"
      dangerouslySetInnerHTML={{ __html: micromark(item.body) }}
    />
  </article>
);

export const AboutPage = () => (
  <article>
    <PageHeading text="About Silsden" />
    <p>
      Silsden is a town in West Yorkshire, between Keighley and Skipton. The
      Leeds and Liverpool Canal runs through it.
    </p>
    <p>
      The town grew around nail making, and its cobblers' nails gave it the
      nickname Cobbydale.
    </p>
  </article>
);

export const ContactPage = () => (
  <article>
    <PageHeading text="Contact" />
    <p>
      Email: <a href="mailto:news@example.com">news@example.com</a>
    </p>
    <p>
      Phone: <a href="tel:01632960123">01632 960123</a>
    </p>
  </article>
);

export const NotFoundPage = () => (
  <article>
    <PageHeading text="Page not found" />
    <p>
      Try the <a href="/">home page</a>.
    </p>
  </article>
);

const DeleteForm = ({ item }: { item: NewsItem }) => (
  <form
    method="post"
    action={`/admin/${item.id}/delete`}
    data-title={item.title}
    onsubmit="return confirm('Delete ' + this.dataset.title + '?')"
  >
    <button type="submit" class="danger" aria-label={`Delete ${item.title}`}>
      Delete
    </button>
  </form>
);

export const AdminPage = ({ news }: { news: NewsItem[] }) => (
  <>
    <PageHeading text="Manage news" />
    <p>
      New and edited news goes live once another staff member opens it and
      presses Approve.
    </p>
    <a class="button" href="/admin/new">
      Add news
    </a>
    <table>
      <thead>
        <tr>
          <th>Title</th>
          <th>Date</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {news.map((item) => (
          <tr>
            <td>
              <a href={`/admin/${item.id}`}>{item.title}</a>
            </td>
            <td>
              <PublishedDate item={item} />
            </td>
            <td>{item.approved ? "Live" : "Waiting for approval"}</td>
            <td class="actions">
              <a
                class="button"
                href={`/admin/${item.id}`}
                aria-label={`Edit ${item.title}`}
              >
                Edit
              </a>
              <DeleteForm item={item} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </>
);

const NewsForm = ({ item }: { item?: NewsItem }) => (
  <form method="post">
    <label>
      Title
      <input name="title" value={item?.title} required />
    </label>
    <label>
      Summary
      <input name="summary" value={item?.summary} required />
    </label>
    <label for="body">Full text</label>
    <div class="editor-buttons">
      <markdown-toolbar for="body" aria-label="Formatting">
        <md-bold role="button">Bold</md-bold>
        <md-italic role="button">Italic</md-italic>
        <md-header role="button" level="2">
          Heading
        </md-header>
        <md-unordered-list role="button">Bullet list</md-unordered-list>
        <md-ordered-list role="button">Numbered list</md-ordered-list>
        <md-link role="button">Link</md-link>
      </markdown-toolbar>
      <button type="button" id="add-image">
        Add image
      </button>
      <button type="button" id="show-preview">
        Preview
      </button>
      <input type="file" id="image-input" accept="image/*" hidden />
    </div>
    <textarea id="body" name="body" rows={12} required>
      {item?.body}
    </textarea>
    <button type="submit" id="publish">
      Send for approval
    </button>
    <section
      id="preview"
      class="news-body"
      aria-label="Preview"
      aria-live="polite"
    />
    <script type="module" src="/editor.js" />
  </form>
);

export const AddNewsPage = () => (
  <>
    <PageHeading text="Add news" />
    <NewsForm />
  </>
);

export const EditNewsPage = ({
  item,
  email,
}: {
  item: NewsItem;
  email: string;
}) => (
  <>
    <PageHeading text="Edit news" />
    <NewsForm item={item} />
    {!item.approved && item.edited_by !== email && (
      <form method="post" action={`/admin/${item.id}/approve`}>
        <button type="submit">Approve</button>
      </form>
    )}
    <DeleteForm item={item} />
  </>
);
