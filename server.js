/**
 * ENGAGEMENT PORTAL — SERVER
 * ==========================
 * Lightweight Node.js/Express backend.
 * Stores pins as JSON in data/pins.json — no database required.
 *
 * Start: node server.js
 * Default port: 3000 (set PORT env var to override)
 * Admin password: set ADMIN_PASSWORD env var (default: "changeme")
 */

'use strict';

const express = require('express');
const fs      = require('fs');
const path    = require('path');
const crypto  = require('crypto');

const app  = express();
const PORT = process.env.PORT || 3000;

// IMPORTANT: Set a strong password via environment variable before deploying.
// e.g.  ADMIN_PASSWORD=MyStr0ngP@ss node server.js
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme';

const DATA_DIR  = path.join(__dirname, 'data');
const PINS_FILE = path.join(DATA_DIR, 'pins.json');

// ── SETUP ─────────────────────────────────────────────────
app.use(express.json({ limit: '100kb' }));
app.use(express.static(__dirname));   // Serve the frontend files

if (!fs.existsSync(DATA_DIR))  fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(PINS_FILE)) fs.writeFileSync(PINS_FILE, '[]');

// ── HELPERS ───────────────────────────────────────────────
function readPins() {
  try {
    return JSON.parse(fs.readFileSync(PINS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writePins(pins) {
  fs.writeFileSync(PINS_FILE, JSON.stringify(pins, null, 2));
}

function sanitise(str, maxLen = 500) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLen);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_CATEGORIES = new Set(['support', 'concern', 'question', 'suggestion']);

function adminAuth(req, res, next) {
  const pw = req.headers['x-admin-password'];
  if (!pw || pw !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ── PUBLIC ROUTES ─────────────────────────────────────────

/** GET /api/pins — Return approved pins (email stripped) */
app.get('/api/pins', (req, res) => {
  const pins = readPins()
    .filter(p => p.status === 'approved')
    .map(({ email, ...rest }) => rest);     // Never expose emails publicly
  res.json(pins);
});

/** POST /api/pins — Submit a new comment pin (goes to pending) */
app.post('/api/pins', (req, res) => {
  const { name, email, category, comment, lng, lat } = req.body || {};

  // Validate
  const errors = [];
  if (!name    || name.trim().length < 2)        errors.push('Name is required (min 2 chars).');
  if (!email   || !EMAIL_RE.test(email))         errors.push('Valid email is required.');
  if (!category|| !VALID_CATEGORIES.has(category)) errors.push('Invalid category.');
  if (!comment || comment.trim().length < 5)     errors.push('Comment is required (min 5 chars).');
  if (typeof lng !== 'number' || isNaN(lng) ||
      typeof lat !== 'number' || isNaN(lat))      errors.push('Invalid coordinates.');
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90)
                                                  errors.push('Coordinates out of range.');

  if (errors.length) return res.status(400).json({ error: errors[0] });

  const pin = {
    id:        crypto.randomUUID(),
    name:      sanitise(name,    100),
    email:     sanitise(email,   200),
    category,
    comment:   sanitise(comment, 1000),
    lng:       parseFloat(lng.toFixed(7)),
    lat:       parseFloat(lat.toFixed(7)),
    status:    'pending',
    createdAt: new Date().toISOString(),
  };

  const pins = readPins();
  pins.push(pin);
  writePins(pins);

  res.status(201).json({ success: true, id: pin.id });
});

// ── ADMIN ROUTES ──────────────────────────────────────────

/** GET /api/admin/pins — Return ALL pins including email */
app.get('/api/admin/pins', adminAuth, (req, res) => {
  res.json(readPins());
});

/** PATCH /api/admin/pins/:id — Update pin status */
app.patch('/api/admin/pins/:id', adminAuth, (req, res) => {
  const { status } = req.body || {};
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const pins = readPins();
  const pin  = pins.find(p => p.id === req.params.id);
  if (!pin) return res.status(404).json({ error: 'Pin not found.' });

  pin.status     = status;
  pin.reviewedAt = new Date().toISOString();
  writePins(pins);

  res.json({ success: true });
});

/** DELETE /api/admin/pins/:id — Permanently remove a pin */
app.delete('/api/admin/pins/:id', adminAuth, (req, res) => {
  const pins    = readPins();
  const before  = pins.length;
  const updated = pins.filter(p => p.id !== req.params.id);

  if (updated.length === before) {
    return res.status(404).json({ error: 'Pin not found.' });
  }

  writePins(updated);
  res.json({ success: true });
});

// ── CATCH-ALL → index.html ────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ── START ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('  ┌─────────────────────────────────────────┐');
  console.log('  │   ENGAGEMENT PORTAL — SERVER RUNNING    │');
  console.log('  ├─────────────────────────────────────────┤');
  console.log(`  │   URL:   http://localhost:${PORT}           │`);
  console.log(`  │   Admin: http://localhost:${PORT}/admin.html │`);
  console.log('  │                                         │');
  console.log('  │   Set ADMIN_PASSWORD env var before     │');
  console.log('  │   deploying to production!              │');
  console.log('  └─────────────────────────────────────────┘');
  console.log('');
});
