/* ============================================================
   ENGAGEMENT PORTAL — ADMIN DASHBOARD
   Handles: login, pin moderation (approve / reject / delete)
============================================================ */

(function () {
  'use strict';

  const SESSION_KEY = 'ep_admin_pw';
  let adminPassword = '';
  let allPins = [];

  // ── LOGIN ─────────────────────────────────────────────────
  const loginScreen    = document.getElementById('login-screen');
  const dashboard      = document.getElementById('admin-dashboard');
  const loginError     = document.getElementById('login-error');
  const passwordInput  = document.getElementById('admin-password');
  const loginBtn       = document.getElementById('login-btn');

  // Restore session
  const saved = sessionStorage.getItem(SESSION_KEY);
  if (saved) tryLogin(saved, true);

  loginBtn.addEventListener('click', () => tryLogin(passwordInput.value));
  passwordInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') tryLogin(passwordInput.value);
  });

  async function tryLogin(pw, silent = false) {
    if (!pw) {
      if (!silent) loginError.textContent = 'Please enter the admin password.';
      return;
    }

    try {
      const res = await fetch('/api/admin/pins', {
        headers: { 'X-Admin-Password': pw }
      });

      if (res.status === 401) {
        loginError.textContent = 'Incorrect password.';
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }

      if (!res.ok) throw new Error('Server error');

      adminPassword = pw;
      sessionStorage.setItem(SESSION_KEY, pw);
      allPins = await res.json();
      showDashboard();

    } catch (e) {
      if (!silent) loginError.textContent = 'Could not connect to server. Is it running?';
    }
  }

  function showDashboard() {
    loginScreen.style.display = 'none';
    dashboard.style.display = 'block';

    // Apply config values
    const cfg = PROJECT_CONFIG;
    const navDa = document.getElementById('nav-da-ref');
    if (navDa && cfg.daNumber) navDa.textContent = cfg.daNumber;

    renderAll();
  }

  // ── LOGOUT ────────────────────────────────────────────────
  document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    adminPassword = '';
    dashboard.style.display = 'none';
    loginScreen.style.display = 'flex';
    passwordInput.value = '';
    loginError.textContent = '';
  });

  // ── TABS ──────────────────────────────────────────────────
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`panel-${tab.dataset.panel}`).classList.add('active');
    });
  });

  // ── REFRESH ───────────────────────────────────────────────
  document.getElementById('refresh-btn').addEventListener('click', async () => {
    try {
      const res = await fetch('/api/admin/pins', {
        headers: { 'X-Admin-Password': adminPassword }
      });
      allPins = await res.json();
      renderAll();
      showToast('Refreshed');
    } catch {
      showToast('Refresh failed', true);
    }
  });

  // ── RENDER ────────────────────────────────────────────────
  function renderAll() {
    const pending  = allPins.filter(p => p.status === 'pending');
    const approved = allPins.filter(p => p.status === 'approved');
    const rejected = allPins.filter(p => p.status === 'rejected');

    // Stats
    document.getElementById('stat-pending').textContent  = pending.length;
    document.getElementById('stat-approved').textContent = approved.length;
    document.getElementById('stat-rejected').textContent = rejected.length;
    document.getElementById('stat-total').textContent    = allPins.length;

    // Count labels
    setLabel('pending-count-label',  pending.length,  'comment awaiting review');
    setLabel('approved-count-label', approved.length, 'approved comment');
    setLabel('rejected-count-label', rejected.length, 'rejected comment');
    setLabel('all-count-label',      allPins.length,  'total submission');

    // Tables
    renderTable('pending-table-wrap',  pending,  ['approve', 'reject', 'delete']);
    renderTable('approved-table-wrap', approved, ['reject', 'delete']);
    renderTable('rejected-table-wrap', rejected, ['approve', 'delete']);
    renderTable('all-table-wrap',      allPins,  ['approve', 'reject', 'delete'], true);
  }

  function setLabel(id, count, noun) {
    const el = document.getElementById(id);
    if (el) el.textContent = `${count} ${noun}${count === 1 ? '' : 's'}`;
  }

  function renderTable(wrapperId, pins, actions, showStatus = false) {
    const wrap = document.getElementById(wrapperId);
    if (!wrap) return;

    if (pins.length === 0) {
      wrap.innerHTML = `
        <div class="empty-table">
          <div class="empty-table-icon">◈</div>
          No entries to display.
        </div>`;
      return;
    }

    const statusCol = showStatus ? '<th>STATUS</th>' : '';
    const rows = pins.map(pin => {
      const statusBadge = showStatus
        ? `<td><span class="status-pill ${pin.status}">${pin.status}</span></td>`
        : '';

      const actionBtns = actions.map(a => {
        if (a === 'approve' && pin.status === 'approved') return '';
        if (a === 'reject'  && pin.status === 'rejected') return '';
        const labels = { approve: 'APPROVE', reject: 'REJECT', delete: 'DELETE' };
        return `<button class="btn-${a}" data-id="${escHtml(pin.id)}" data-action="${a}">
                  ${labels[a]}
                </button>`;
      }).join('');

      const date = pin.createdAt
        ? new Date(pin.createdAt).toLocaleString('en-AU', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
          })
        : '—';

      return `
        <tr>
          <td>${escHtml(pin.name)}</td>
          <td class="email-cell">${escHtml(pin.email)}</td>
          <td><span class="cat-badge ${escHtml(pin.category)}">${escHtml(pin.category)}</span></td>
          <td class="comment-cell">${escHtml(pin.comment)}</td>
          <td class="coords-cell">
            ${pin.lat.toFixed(5)},<br>${pin.lng.toFixed(5)}
          </td>
          <td class="date-cell">${date}</td>
          ${statusBadge}
          <td><div class="action-btns">${actionBtns}</div></td>
        </tr>`;
    }).join('');

    wrap.innerHTML = `
      <table class="pin-table">
        <thead>
          <tr>
            <th>NAME</th>
            <th>EMAIL</th>
            <th>TYPE</th>
            <th>COMMENT</th>
            <th>LOCATION</th>
            <th>SUBMITTED</th>
            ${statusCol}
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;

    // Bind action buttons
    wrap.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => handleAction(btn.dataset.id, btn.dataset.action));
    });
  }

  // ── ACTIONS ───────────────────────────────────────────────
  async function handleAction(id, action) {
    if (action === 'delete') {
      if (!confirm('Permanently delete this comment?')) return;
    }

    try {
      let res;
      if (action === 'delete') {
        res = await fetch(`/api/admin/pins/${id}`, {
          method: 'DELETE',
          headers: { 'X-Admin-Password': adminPassword }
        });
      } else {
        const status = action === 'approve' ? 'approved' : 'rejected';
        res = await fetch(`/api/admin/pins/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Password': adminPassword
          },
          body: JSON.stringify({ status })
        });
      }

      if (res.status === 401) {
        showToast('Session expired. Please log in again.', true);
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }

      if (!res.ok) throw new Error();

      const data = await res.json();
      if (!data.success) throw new Error();

      // Update local state
      if (action === 'delete') {
        allPins = allPins.filter(p => p.id !== id);
      } else {
        const pin = allPins.find(p => p.id === id);
        if (pin) pin.status = action === 'approve' ? 'approved' : 'rejected';
      }

      renderAll();
      showToast(
        action === 'approve' ? 'Comment approved — now visible on map.' :
        action === 'reject'  ? 'Comment rejected.' :
                               'Comment deleted.'
      );
    } catch {
      showToast('Action failed. Please try again.', true);
    }
  }

  // ── TOAST ─────────────────────────────────────────────────
  function showToast(msg, isError = false) {
    const toast   = document.getElementById('toast');
    const msgEl   = toast.querySelector('.toast-msg');
    const iconEl  = toast.querySelector('.toast-icon');
    msgEl.textContent  = msg;
    iconEl.textContent = isError ? '✕' : '✓';
    toast.style.borderColor = isError ? '#ff4d4d' : 'var(--accent)';
    iconEl.style.color      = isError ? '#ff4d4d' : 'var(--accent)';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4500);
  }

  // ── UTILS ─────────────────────────────────────────────────
  function escHtml(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
  }

})();
