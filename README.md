# WanderLux Travel Agency — Website

A fully responsive, multi-page travel agency web application built with
**semantic HTML5, CSS3 and vanilla JavaScript** for ICT502 (Internet and Web
Development), Assessment 2.

## Pages

| File | Page | Key features |
|------|------|--------------|
| `index.html` | Home | Rotating hero banner (auto-play, arrows, dots, swipe, keyboard), popular packages, animated stats counters, testimonials |
| `destinations.html` | Destinations & Services | 4 core services, filterable destination grid (Beach / City / Culture) |
| `calculator.html` | Trip Cost Calculator | Interactive estimator: destination, travellers, days, travel style, extras → itemised breakdown |
| `appointment.html` | Appointment Request | Validated form (Name, Email, Phone, Preferred Date, Message) with email delivery |
| `about.html` | About Us | Story, mission & vision, customer service values, travel consultants |
| `contact.html` | Contact | Address / phone / email cards, embedded Google Map, contact form that emails directly from the site |

## Structure

```
code/
├── index.html            ← Home
├── destinations.html     ← Destinations & Services
├── calculator.html       ← Trip Cost Calculator
├── appointment.html      ← Appointment Request
├── about.html            ← About Us
├── contact.html          ← Contact (form + map)
├── css/
│   └── style.css         ← single design-system stylesheet (custom properties, grid/flex, media queries)
├── js/
│   ├── main.js           ← nav toggle, carousel, scroll animations, counters, filters, back-to-top
│   ├── calculator.js     ← trip cost logic, validation, live recalculation
│   └── forms.js          ← form validation + email submission (FormSubmit + mailto fallback)
└── images/               ← photos (Unsplash licence — free to use) + SVG placeholders
```

## Trip cost formula

```
total = travellers × (return flight + daily rate × days) × style multiplier + extras
```

Style multipliers: Budget ×0.75 · Standard ×1.00 · Luxury ×1.60.
Worked example matching the brief: 2 travellers to Bali for 5 days (Standard)
= 2 × (725 + 100 × 5) = **$2,450**.

## Email forms — one-time setup

Both forms send email through [FormSubmit](https://formsubmit.co) (free, works
on static hosting — no backend needed):

1. Open `js/forms.js` and set `RECIPIENT_EMAIL` to your address.
2. Submit either form once from the live site.
3. Click the activation link FormSubmit emails you. Done — all future
   submissions arrive in that inbox.

If the request ever fails (offline, not yet activated), the site automatically
offers a pre-filled `mailto:` fallback so visitors can still send the email.

## Run locally

Just open `index.html` in a browser — no build step, no dependencies.
(For a local server: `python -m http.server` in this folder, then visit
`http://localhost:8000`.)

## Deploy (free hosting)

**GitHub Pages**
1. Create a repository and push the contents of this folder.
2. Repository → Settings → Pages → Source: `main` branch, root folder.
3. Your site is live at `https://<username>.github.io/<repo>/`.

**Netlify** — drag-and-drop this folder at https://app.netlify.com/drop.

## Replacing the images

All photos live in `images/` and are referenced by filename. To swap any
image, replace the file keeping the same name (e.g. `dest-bali.jpg`), or
update the `src` in the HTML. The four `team-*.svg` files are placeholders —
replace them with real portraits when available (update the `alt` text too).

## Accessibility & SEO checklist (implemented)

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), one `h1` per page
- Skip-to-content link, visible focus styles, keyboard-operable carousel and menu
- Labels on every field, inline `role="alert"` errors, `aria-live` calculator results
- Alt text on all content images; decorative icons `aria-hidden`
- Unique `<title>` + meta description per page, Open Graph tags, JSON-LD on the Home page
- `prefers-reduced-motion` honoured for all animations
