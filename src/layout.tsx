import { jsxRenderer } from "hono/jsx-renderer";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/news", label: "News" },
  { href: "/about", label: "About Silsden" },
  { href: "/contact", label: "Contact" },
];

export const layout = jsxRenderer(({ children }, c) => (
  <html lang="en-GB">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="stylesheet" href="/styles.css" />
    </head>
    <body>
      <a class="skip-link" href="#main">
        Skip to main content
      </a>
      <header>
        <p class="demo-note">
          Demo site: the news and contact details are made up.
        </p>
        <div class="container masthead">
          <a class="site-name" href="/">
            Silsden News
          </a>
          <nav aria-label="Main">
            {navLinks.map(({ href, label }) => (
              <a
                href={href}
                aria-current={c.req.path === href ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" class="container">
        {children}
      </main>
      <footer>
        <div class="container">
          {c.req.path.startsWith("/admin") ? (
            <a href="/cdn-cgi/access/logout">Log out</a>
          ) : (
            <a href="/admin">Staff login</a>
          )}
        </div>
      </footer>
    </body>
  </html>
));
