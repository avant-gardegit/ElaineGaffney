# Elaine Gaffney

A static portfolio website for visual artist Elaine Gaffney.

## Pages

- Work
- Gallery
- Exhibitions
- About
- Contact
- Privacy, cookie and terms notices

## Development

This is a static HTML, CSS and JavaScript site. To preview it locally:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Deployment

The site is configured for Netlify in `netlify.toml`. Netlify builds and publishes the static files from `dist`:

```bash
npm install
npm run publish:static
```

The contact form uses Netlify Forms. Configure a Netlify email notification for the `contact` form to send submissions to `gaffneyelaineart@gmail.com`.

A custom domain can be connected later in Netlify without changing the static source files.
