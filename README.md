# Community Engagement Portal

A dark-themed, MOSAIC-inspired community engagement website for Australian development applications.

Each development project gets its own separate instance of this portal, configured through a single file.

---

## Features

- **Interactive Mapbox map** — community members click to place comment pins
- **Comment pin moderation** — admin panel to approve / reject / delete before public display
- **3D render gallery** — upload renders and they appear in a lightbox gallery
- **Project information tab** — address, DA number, description, documents
- **Per-project configuration** — one config file controls everything

---

## Quick Start

### 1. Install dependencies

```bash
cd engagement-portal
npm install
```

### 2. Set your admin password

```bash
# On Linux/macOS:
export ADMIN_PASSWORD="YourStrongPassword123"

# Or create a .env file (if using a process manager like PM2):
ADMIN_PASSWORD=YourStrongPassword123
PORT=3000

# Email notifications for new comment pins (skipped if SMTP_HOST unset)
NOTIFY_EMAIL=engage@mecone.com.au
PROJECT_NAME=Beverley Park Seniors Housing
PUBLIC_URL=https://your-portal-instance.example.com
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=no-reply@mecone.com.au
SMTP_PASS=app-password
SMTP_FROM="Community Portal <no-reply@mecone.com.au>"
```

> ⚠️ Never leave the default password `changeme` in production.

### 3. Configure the project

Edit `js/config.js` — this is the **only file** you change per project:

```js
const PROJECT_CONFIG = {
  projectName:        "DA 24/001",          // Short logo name
  projectTitle:       "123 Main St — DA",   // Browser tab title
  projectAddress:     "123 Main St, Sydney NSW 2000",
  daNumber:           "DA/2024/001",
  consentAuthority:   "City of Sydney Council",
  applicationType:    "Development Application",
  consultationEndDate:"30 June 2025",

  mapboxToken:  "pk.eyJ1Ijoi...",           // Your Mapbox token
  mapCenter:    [151.2093, -33.8688],        // [lng, lat] of the site
  mapZoom:      16,

  renders: [
    { url: "renders/north.jpg",   caption: "Northern Elevation" },
    { url: "renders/street.jpg",  caption: "Street View" },
  ],

  projectDescription: `<h3>About This Proposal</h3><p>...</p>`,

  documents: [
    { label: "DA Plans",   url: "https://...", type: "PDF" },
  ],
};
```

### 4. Add your Mapbox token

1. Create a free account at [mapbox.com](https://account.mapbox.com/)
2. Copy your **public token** (`pk.ey...`)
3. Paste it into `config.js` → `mapboxToken`

### 5. Upload 3D renders

Place render images in the `renders/` folder:

```
renders/
  north-elevation.jpg
  street-view.jpg
  aerial.jpg
```

Then reference them in `config.js`:

```js
renders: [
  { url: "renders/north-elevation.jpg", caption: "Northern Elevation" },
]
```

### 6. Start the server

```bash
npm start
```

Visit `http://localhost:3000` — the portal is live.

---

## Admin Panel

Visit `http://localhost:3000/admin.html`

- Log in with your `ADMIN_PASSWORD`
- **Pending** tab — review new submissions; click **Approve** to make them public
- **Approved** tab — manage live pins; reject or delete if needed
- **Rejected** / **All** — full audit trail

Approved pins appear immediately on the map for public visitors.

---

## Deploying a New Project

For each development application, copy the entire folder:

```bash
cp -r engagement-portal da-24-001
cd da-24-001
```

Then edit `js/config.js` with the new project details and start:

```bash
ADMIN_PASSWORD="NewProjectPassword" PORT=3001 node server.js
```

Run each project on a different port and use nginx/Caddy to reverse-proxy:

```nginx
# Example nginx config
server {
  server_name da24001.yourfirm.com.au;
  location / { proxy_pass http://localhost:3001; }
}
```

---

## Site Boundary (optional)

To highlight the development site on the map, add a GeoJSON polygon to `config.js`:

```js
siteBoundary: {
  type: "Feature",
  geometry: {
    type: "Polygon",
    coordinates: [[[151.208, -33.869], [151.210, -33.869],
                   [151.210, -33.870], [151.208, -33.870],
                   [151.208, -33.869]]]
  }
}
```

You can generate GeoJSON from coordinates using [geojson.io](https://geojson.io).

---

## File Structure

```
engagement-portal/
├── index.html          # Main public portal
├── admin.html          # Admin moderation dashboard
├── css/
│   └── styles.css      # All styles (MOSAIC dark theme)
├── js/
│   ├── config.js       # ← Edit this per project
│   ├── app.js          # Frontend logic (map, tabs, pins)
│   └── admin.js        # Admin dashboard logic
├── server.js           # Node.js/Express backend
├── package.json
├── data/
│   └── pins.json       # Auto-created; stores all pin submissions
└── renders/            # Place 3D render images here
```

---

## Requirements

- Node.js 18+
- A free Mapbox account (for the map)
- Any VPS, cloud VM, or shared server that can run Node.js

---

## Security Notes

- Admin password is checked server-side on every request — never stored in the browser beyond the session
- Submitted emails are never exposed to the public — stripped from the public API
- All user input is sanitised and length-limited before storage
- Set `ADMIN_PASSWORD` via environment variable, not hardcoded
