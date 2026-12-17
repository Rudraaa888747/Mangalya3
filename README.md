# Mangalya 3PL Services — Website

A static, dependency-free marketing site for **Mangalya 3PL Services**, a B2B third-party
logistics provider based in Ahmedabad, Gujarat.

Built with plain HTML, CSS and JavaScript — no framework, no build step, no database.
The whole site can be hosted on any static host (GitHub Pages, Netlify, Cloudflare Pages,
Hostinger, cPanel, S3 + CloudFront).

---

## 1. Pages

| File | Purpose |
| --- | --- |
| `index.html` | Homepage — hero, quick callback form, services, sector experience, about, network map, process, trust commitments, facilities gallery, industries, contact form, FAQ |
| `about.html` | About Us page — founder-led story only (content not duplicated from the homepage): Hemal Soni &amp; leadership (27+ years), company journey, vision/mission/values, operational discipline, plus a slim bridge to homepage services/industries/network and a corporate CTA. Page styles in `assets/css/about.css` |
| `network.html` | Our Network page — 2-state depot network (11+ depots): interactive region map, network benefits and FAQs (homepage `#network` keeps only the summary + visit link) |
| `company-profile.html` | Print-ready capability deck. Open in a browser → **Print → Save as PDF** (A4, background graphics on) |
| `privacy-policy.html` | Privacy policy (linked from every form) |
| `terms.html` | Terms of use |
| `robots.txt` | Crawler rules + sitemap reference |
| `sitemap.xml` | XML sitemap for search engines |

Shared assets:

```
assets/
  css/style.css      Design system + homepage + shared header/footer
  css/about.css      About Us page styles (loaded after style.css, about.html only)
  css/legal.css      Interior/legal page styles
  js/main.js         All interactions + SITE config
  js/company-profile.js  Capability deck page: print button + return link
  img/               Photography, logo/favicon, India map, OG cover
```

---

## 2. Before going live — required changes

### 2.1 Business phone / WhatsApp

Open `assets/js/main.js` and edit the `SITE` object at the top:

```js
const SITE = {
  whatsappNumber: "919876543210",      // country code + number, digits only
  phoneDisplay: "+91 98765 43210",     // exactly how it should appear on screen
  phoneHref: "tel:+919876543210",      // tel: link
  email: "mangalya3plservices@gmail.com",
  formEndpoint: "",                    // see 2.2
  whatsappMessage: "Hello Mangalya 3PL Services, ..."
};
```

While `whatsappNumber` is still `910000000000`, WhatsApp buttons show a toast instead of
opening an invalid chat. Replace it and the warning disappears automatically.

### 2.2 Form delivery — make the forms REAL (free)

The forms POST JSON to a free form backend. **Pick one free option (no API coding needed):**

**Option A — Web3Forms (recommended, free 250 submissions/month):**
1. Go to [web3forms.com](https://web3forms.com) and enter your business email.
2. Open the activation email → copy your **Access Key** (looks like `xxxxxxxx-xxxx-...`).
3. In `assets/js/main.js`, paste it into `SITE.web3formsAccessKey`.
4. Submit a test enquiry — leads arrive in that email inbox within a minute.

**Option B — Formspree (free 50 submissions/month):**
1. Create a free account at [formspree.io](https://formspree.io), create a form.
2. Copy the endpoint, e.g. `https://formspree.io/f/abcdwxyz`.
3. Paste it into `SITE.formEndpoint`. (Leave `web3formsAccessKey` empty.)

**Until a provider is configured, forms never fake success:** after validation they open
WhatsApp with the enquiry pre-filled (`wa.me/919998764125`), so no lead is silently lost.
Once a key/endpoint is pasted, that WhatsApp fallback is automatically replaced by email delivery.

Both forms include the honeypot field `company_website`, the `form_started` time trap,
client-side validation for name, phone, email and consent, and inline error messages
connected to inputs for screen readers.

- Honeypot field `company_website` (hidden from users, bots fill it)
- Time trap `form_started` — submissions faster than 2.5 s are rejected
- Client-side validation for name, phone, email and consent
- Inline error messages connected to inputs for screen readers

### 2.3 Domain, canonical URLs and social preview

Search/replace `https://www.mangalya3plservices.com/` with the live domain in:

- `index.html` — `<link rel="canonical">`, `og:url`, JSON-LD `url` / `@id` / `image`
- `privacy-policy.html`, `terms.html`, `company-profile.html` — canonical links
- `sitemap.xml` — all `<loc>` entries
- `robots.txt` — `Sitemap:` line

Also update `og-cover.jpg` (`assets/img/`) with a branded 1200×630 image if the brand changes.

### 2.4 Real business content

| Placeholder | Replace with |
| --- | --- |
| Logo mark (CSS square with “M”) | Official logo (SVG/PNG) |
| Stock photography in hero, about, industries, facilities | Real Mangalya facility and operations photos |
| Facility gallery caption | Live facility photos — the on-page note says representative photos are in use |
| Coverage map states | Confirm the 2-state depot list (Gujarat & Maharashtra) with operations |
| Stats (SKUs, sq ft, states, years) | Verified business figures |

Stock images are royalty-free and used as placeholders only. When replacing photos, keep
the same aspect ratios so the layout does not shift:

- Hero `1600×1067` (+ `hero-1200.jpg`, `hero-800.jpg`)
- About `1000×1334` (+ `about-600.jpg`)
- Industries `800×600` (+ `-400.jpg` variants)
- Facilities `1000×667` (+ `-600.jpg` variants)

Every `<img>` has explicit `width`/`height`, `loading="lazy"` and `srcset` where applicable.
Update the `srcset` filenames if you add new variants.

### 2.5 Legal review

`privacy-policy.html` and `terms.html` are practical drafts written for this site, not legal
advice. Have them reviewed against Indian law (DPDP Act, 2023) and your actual data
practices before launch.

### 2.6 Security headers (hosting)

Every page already carries a meta Content-Security-Policy + Referrer-Policy as a
fallback (strict `script-src 'self'` — that is why there are no inline handlers or
inline scripts anywhere). When the host supports response headers, serve these too
(they are stronger than the meta versions and include headers meta cannot set):

Apache (`.htaccess` in the site root):

```apache
<IfModule mod_headers.c>
  Header set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://formspree.io https://api.web3forms.com; object-src 'none'; base-uri 'self'; form-action 'self'; worker-src 'none'"
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header set Strict-Transport-Security "max-age=31536000; includeSubDomains"
</IfModule>
```

Nginx (`server` block):

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://formspree.io https://api.web3forms.com; object-src 'none'; base-uri 'self'; form-action 'self'; worker-src 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

Note: HSTS only takes effect over HTTPS. If you change `SITE.formEndpoint` to a
different provider, add its host to `connect-src` in both the meta tags and headers.

---

## 3. Local preview

No tooling required. Either:

- Double-click `index.html`, or
- Serve the folder to avoid `file://` restrictions:

```powershell
# Python 3 (if installed)
python -m http.server 8080
# then open http://localhost:8080
```

Test the forms, modal, mobile drawer, map and WhatsApp buttons after every content change.

---

## 4. Deployment

Static files only. Upload the project root (not just `assets/`) with this structure:

```
index.html
company-profile.html
privacy-policy.html
terms.html
robots.txt
sitemap.xml
assets/
```

Then:

1. Enable HTTPS (free with Netlify / Cloudflare / most hosts).
2. Submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools.
3. Add the production domain to Formspree’s allowed domains.
4. Re-check that `robots.txt` returns 200 and points to the live sitemap.
5. Test a real form submission end-to-end and confirm the email arrives.

---

## 5. Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari, Android Chrome, iOS Safari).
The checkbox chips use CSS `:has()`; on very old browsers they fall back to accessible
native checkboxes. Motion is reduced automatically for `prefers-reduced-motion`.

---

## 6. Maintenance

- Update the “Last updated” date on legal pages when content changes.
- Keep `sitemap.xml` `lastmod`-free or add dates only when pages actually change.
- Re-run Lighthouse after content or image changes.
- Keep `SITE.formEndpoint` private-ish (it is public by design; Formspree rate-limits abuse).
