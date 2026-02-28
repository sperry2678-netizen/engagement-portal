/* ============================================================
   ENGAGEMENT PORTAL — MAIN APP
   Handles: tabs, map, pin submission, renders, project info
============================================================ */

(function () {
  'use strict';

  // ── APPLY CONFIG ─────────────────────────────────────────
  const cfg = PROJECT_CONFIG;

  document.title = cfg.projectTitle || 'Community Engagement Portal';

  const logoName = document.getElementById('project-logo-name');
  const logoSub  = document.getElementById('project-logo-sub');
  if (logoName) logoName.textContent = cfg.projectName || 'ENGAGE';
  if (logoSub)  logoSub.textContent  = cfg.projectSubtitle || 'Community Portal';

  // Consultation badge visibility
  const badge = document.getElementById('consultation-badge');
  if (badge && !cfg.consultationOpen) badge.style.display = 'none';

  // Info tab
  setEl('info-address',  cfg.projectAddress);
  setEl('info-type',     cfg.applicationType);
  setEl('info-authority',cfg.consentAuthority);
  setEl('info-date',     cfg.consultationEndDate);
  setEl('da-ref',        `DA Reference: ${cfg.daNumber}`);

  const infoContent = document.getElementById('info-content');
  if (infoContent && cfg.projectDescription) {
    infoContent.innerHTML = cfg.projectDescription;
  }

  // Documents
  const docsWrap = document.getElementById('info-docs');
  const docsList = document.getElementById('info-docs-list');
  if (cfg.documents && cfg.documents.length > 0 && docsWrap && docsList) {
    docsWrap.style.display = 'block';
    docsList.innerHTML = cfg.documents.map(d => `
      <a class="doc-link" href="${escHtml(d.url)}" target="_blank" rel="noopener">
        <span class="doc-link-icon">${d.type === 'LINK' ? '🔗' : '📄'}</span>
        ${escHtml(d.label)}
        ${d.type ? `<span class="doc-link-meta">${escHtml(d.type)}</span>` : ''}
      </a>
    `).join('');
  }

  // ── TAB SWITCHING ─────────────────────────────────────────
  const navTabs  = document.querySelectorAll('.nav-tab');
  const panels   = document.querySelectorAll('.tab-panel');

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      navTabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(`tab-${tab.dataset.tab}`);
      if (target) target.classList.add('active');
      // Resize map when switching back to it
      if (tab.dataset.tab === 'map' && map) {
        setTimeout(() => map.resize(), 50);
      }
    });
  });

  // ── 3D RENDERS ────────────────────────────────────────────
  const gallery = document.getElementById('renders-gallery');

  if (cfg.renders && cfg.renders.length > 0 && gallery) {
    gallery.innerHTML = cfg.renders.map((r, i) => `
      <div class="render-card" data-index="${i}" role="button" tabindex="0"
           aria-label="View render: ${escHtml(r.caption || `Render ${i + 1}`)}">
        <img src="${escHtml(r.url)}"
             alt="${escHtml(r.caption || `3D Render ${i + 1}`)}"
             loading="lazy"
             onerror="this.style.height='210px';this.style.background='var(--bg-sidebar)'">
        <div class="render-card-caption">
          <div class="render-card-num">RENDER ${String(i + 1).padStart(2, '0')}</div>
          ${escHtml(r.caption || '')}
        </div>
      </div>
    `).join('');

    gallery.querySelectorAll('.render-card').forEach(card => {
      card.addEventListener('click', () => openLightbox(+card.dataset.index));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') openLightbox(+card.dataset.index);
      });
    });
  }

  // Lightbox
  let currentRenderIdx = 0;
  const lightbox      = document.getElementById('lightbox');
  const lbImg         = document.getElementById('lightbox-img');
  const lbCaption     = document.getElementById('lightbox-caption');
  const lbCounter     = document.getElementById('lightbox-counter');

  function openLightbox(idx) {
    if (!cfg.renders || !cfg.renders.length) return;
    currentRenderIdx = idx;
    const r = cfg.renders[idx];
    lbImg.src           = r.url;
    lbCaption.textContent = r.caption || '';
    lbCounter.textContent = `${idx + 1} / ${cfg.renders.length}`;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.getElementById('lightbox-prev').addEventListener('click', () => {
    const n = cfg.renders.length;
    openLightbox((currentRenderIdx - 1 + n) % n);
  });

  document.getElementById('lightbox-next').addEventListener('click', () => {
    openLightbox((currentRenderIdx + 1) % cfg.renders.length);
  });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  document.getElementById('lightbox-prev').click();
    if (e.key === 'ArrowRight') document.getElementById('lightbox-next').click();
  });

  // ── MAP ───────────────────────────────────────────────────
  if (!cfg.mapboxToken || cfg.mapboxToken === 'YOUR_MAPBOX_TOKEN_HERE') {
    document.getElementById('map').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100%;
                  flex-direction:column;gap:12px;color:var(--text-muted)">
        <div style="font-size:32px;opacity:0.3">⊕</div>
        <div style="font-family:'Rajdhani',sans-serif;letter-spacing:2px;font-size:14px">
          MAP NOT CONFIGURED
        </div>
        <div style="font-size:12px;max-width:300px;text-align:center;line-height:1.6">
          Add your Mapbox token to <code style="color:var(--accent)">js/config.js</code>
          to enable the interactive map.
        </div>
      </div>`;
  } else {
    initMap();
  }

  function initMap() {
    mapboxgl.accessToken = cfg.mapboxToken;

    const map = new mapboxgl.Map({
      container: 'map',
      style:     cfg.mapStyle || 'mapbox://styles/mapbox/dark-v11',
      center:    cfg.mapCenter,
      zoom:      cfg.mapZoom || 16,
    });

    // Expose map so tab-switcher can resize it
    window.map = map;

    map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ unit: 'metric' }), 'bottom-right');
    map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

    // State
    let addingPin   = false;
    let pendingMarker = null;
    let pendingLngLat = null;
    let allPins     = [];
    let pinMarkers  = [];

    const mapHint     = document.getElementById('map-hint');
    const addPinBtn   = document.getElementById('add-pin-btn');
    const pinList     = document.getElementById('pin-list');
    const pinCount    = document.getElementById('pin-count');

    // ── LOAD APPROVED PINS ──────────────────────────────────
    async function loadPins() {
      try {
        const res = await fetch('/api/pins');
        if (!res.ok) return;
        allPins = await res.json();
        renderPins();
      } catch (e) {
        console.warn('Could not load pins:', e);
      }
    }

    function getCatColor(cat) {
      return { support: '#39e96b', concern: '#ff4d4d',
               question: '#f5a623', suggestion: '#4d9fff' }[cat] || '#39e96b';
    }

    function makePinEl(cat, pending = false) {
      const el = document.createElement('div');
      const color = pending ? '#ffffff' : getCatColor(cat);
      el.style.cssText = `
        width: 28px; height: 28px;
        background: ${color};
        border: 2px solid rgba(0,0,0,0.35);
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(0,0,0,0.5);
        transition: transform 0.15s;
        ${pending ? 'animation: pin-pulse 1.2s infinite;' : ''}
      `;
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'rotate(-45deg) scale(1.18)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'rotate(-45deg) scale(1)';
      });
      return el;
    }

    function renderPins() {
      // Get active filter values
      const active = new Set(
        Array.from(document.querySelectorAll('.filter-item input:checked'))
             .map(cb => cb.value)
      );

      // Clear existing markers
      pinMarkers.forEach(m => m.remove());
      pinMarkers = [];

      const filtered = allPins.filter(p => active.has(p.category));

      filtered.forEach(pin => {
        const el = makePinEl(pin.category);
        const popup = new mapboxgl.Popup({ offset: 25, closeButton: true })
          .setHTML(`
            <div class="popup-name">${escHtml(pin.name)}</div>
            <div class="popup-cat">${escHtml(pin.category)}</div>
            <div class="popup-comment">${escHtml(pin.comment)}</div>
          `);

        const marker = new mapboxgl.Marker(el)
          .setLngLat([pin.lng, pin.lat])
          .setPopup(popup)
          .addTo(map);

        pinMarkers.push(marker);
      });

      // Sidebar list
      pinCount.textContent = filtered.length;
      if (filtered.length === 0) {
        pinList.innerHTML = '<p class="no-pins-msg">No comments yet. Be the first to share your view.</p>';
      } else {
        pinList.innerHTML = filtered.map((pin, i) => `
          <div class="pin-item ${escHtml(pin.category)}" data-idx="${i}">
            <div class="pin-item-header">
              <div class="pin-item-name">${escHtml(pin.name)}</div>
              <div class="pin-item-category">${escHtml(pin.category)}</div>
            </div>
            <div class="pin-item-comment">${escHtml(pin.comment)}</div>
          </div>
        `).join('');

        // Click sidebar item → fly to & open popup
        pinList.querySelectorAll('.pin-item').forEach(item => {
          item.addEventListener('click', () => {
            const pin = filtered[+item.dataset.idx];
            map.flyTo({ center: [pin.lng, pin.lat], zoom: Math.max(map.getZoom(), 17) });
            const marker = pinMarkers[+item.dataset.idx];
            if (marker) marker.getPopup().addTo(map);
          });
        });
      }
    }

    // Filter checkboxes
    document.querySelectorAll('.filter-item input').forEach(cb => {
      cb.addEventListener('change', renderPins);
    });

    // ── ADD PIN MODE ────────────────────────────────────────
    function enterAddMode() {
      addingPin = true;
      map.getCanvas().style.cursor = 'crosshair';
      addPinBtn.textContent = '✕ CANCEL';
      mapHint.classList.add('visible');
    }

    function exitAddMode() {
      addingPin = false;
      map.getCanvas().style.cursor = '';
      addPinBtn.textContent = '+ ADD COMMENT';
      mapHint.classList.remove('visible');
      if (pendingMarker) { pendingMarker.remove(); pendingMarker = null; }
      pendingLngLat = null;
    }

    addPinBtn.addEventListener('click', () => {
      addingPin ? exitAddMode() : enterAddMode();
    });

    map.on('click', e => {
      if (!addingPin) return;
      pendingLngLat = e.lngLat;

      // Place ghost marker
      if (pendingMarker) pendingMarker.remove();
      const el = makePinEl('support', true);
      pendingMarker = new mapboxgl.Marker(el)
        .setLngLat(pendingLngLat)
        .addTo(map);

      // Update modal coords display
      const coordEl = document.getElementById('modal-coords');
      if (coordEl) {
        coordEl.textContent =
          `${pendingLngLat.lat.toFixed(5)}, ${pendingLngLat.lng.toFixed(5)}`;
      }

      exitAddMode();
      openModal();
    });

    // ── MAP LAYERS ──────────────────────────────────────────
    map.on('load', () => {
      if (cfg.siteBoundary) {
        map.addSource('site', { type: 'geojson', data: cfg.siteBoundary });
        map.addLayer({
          id: 'site-fill', type: 'fill', source: 'site',
          paint: { 'fill-color': '#39e96b', 'fill-opacity': 0.12 }
        });
        map.addLayer({
          id: 'site-line', type: 'line', source: 'site',
          paint: { 'line-color': '#39e96b', 'line-width': 2, 'line-dasharray': [3, 2] }
        });
      }
      loadPins();
    });

    // ── MODAL ───────────────────────────────────────────────
    const modal     = document.getElementById('pin-modal');
    const pinForm   = document.getElementById('pin-form');
    const formError = document.getElementById('form-error');
    const submitBtn = document.getElementById('submit-pin');
    const charCount = document.getElementById('char-count');
    const commentTA = document.getElementById('pin-comment');

    commentTA.addEventListener('input', () => {
      charCount.textContent = commentTA.value.length;
    });

    function openModal() {
      modal.classList.add('active');
      document.getElementById('pin-name').focus();
    }

    function closeModal() {
      modal.classList.remove('active');
      pinForm.reset();
      charCount.textContent = '0';
      formError.textContent = '';
      if (pendingMarker) { pendingMarker.remove(); pendingMarker = null; }
      pendingLngLat = null;
    }

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('cancel-pin').addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    pinForm.addEventListener('submit', async e => {
      e.preventDefault();
      formError.textContent = '';

      if (!pendingLngLat) {
        formError.textContent = 'Please place a pin on the map first.';
        return;
      }

      const name     = document.getElementById('pin-name').value.trim();
      const email    = document.getElementById('pin-email').value.trim();
      const category = document.getElementById('pin-category').value;
      const comment  = commentTA.value.trim();

      if (!name || !email || !category || !comment) {
        formError.textContent = 'Please fill in all required fields.';
        return;
      }

      submitBtn.textContent = 'SUBMITTING...';
      submitBtn.disabled    = true;

      try {
        const res = await fetch('/api/pins', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name, email, category, comment,
            lng: pendingLngLat.lng,
            lat: pendingLngLat.lat,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          closeModal();
          showToast('Comment submitted for review. Thank you!');
        } else {
          formError.textContent = data.error || 'Submission failed. Please try again.';
        }
      } catch {
        formError.textContent = 'Network error. Please check your connection and try again.';
      } finally {
        submitBtn.textContent = 'SUBMIT COMMENT';
        submitBtn.disabled    = false;
      }
    });
  } // end initMap

  // ── SIDEBAR TOGGLE ────────────────────────────────────────
  const sidebar   = document.getElementById('map-sidebar');
  const openBtn   = document.getElementById('sidebar-open-btn');
  const closeBtn  = document.getElementById('sidebar-toggle');

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      sidebar.style.display = 'none';
      openBtn.style.display = 'flex';
      if (window.map) setTimeout(() => window.map.resize(), 50);
    });
  }

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      sidebar.style.display = 'flex';
      openBtn.style.display = 'none';
      if (window.map) setTimeout(() => window.map.resize(), 50);
    });
  }

  // ── TOAST ─────────────────────────────────────────────────
  function showToast(msg) {
    const toast = document.getElementById('toast');
    document.querySelector('.toast-msg').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 5000);
  }

  // ── UTILITIES ─────────────────────────────────────────────
  function setEl(id, text) {
    const el = document.getElementById(id);
    if (el && text) el.textContent = text;
  }

  function escHtml(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
  }

})();
