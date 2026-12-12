# Lawyer & mediator website

Static site (HTML/CSS/JS, no build step), hosted on GitHub Pages. Languages: Bulgarian (default), English, German.

## To fill in before going public
- Real name, phone, email, address, bar association, mediator register number (search for `[` placeholders and `example.com` / `000 000 000`).
- `OFFICE_EMAIL` in `app.js` (booking form opens a pre-filled email to this address).
- Services cards in `index.html` (+ EN/DE text in `i18n.js`).
- Photo in the About section.

## Booking form
Currently uses `mailto:` (no server, no data stored). For in-site submissions, connect a form service (e.g. Formspree) or a booking tool (e.g. Calendly) later.

Translations: Bulgarian text is in `index.html`; English and German are in `i18n.js`.
