import { getLang, setLang, applyDocumentLang, t } from './i18n.js';
import {
  isShortlisted,
  toggleShortlist,
  loadState,
  getCustomerSession,
  logoutCustomer,
  bookAppointment,
  syncFromServer,
  parseVoiceSearchQuery,
  safeImageUrl
} from './store.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message) {
  let wrap = document.querySelector('.ks-toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'ks-toast-wrap';
    wrap.setAttribute('aria-live', 'polite');
    document.body.appendChild(wrap);
  }
  const toast = document.createElement('div');
  toast.className = 'ks-toast';
  toast.textContent = message;
  wrap.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

export function initRevealAnimations() {
  const targets = document.querySelectorAll('.reveal-up');
  if (!targets.length) return;
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  targets.forEach((el, idx) => {
    el.style.transitionDelay = `${Math.min(idx % 6, 5) * 45}ms`;
    obs.observe(el);
  });
}

export function openBookingModal(worker) {
  const session = getCustomerSession();
  if (!session?.customer) {
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `auth.html?next=${returnUrl}&book=${encodeURIComponent(worker.id)}`;
    return;
  }

  let dlg = document.getElementById('globalBookingDialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'globalBookingDialog';
    dlg.className = 'ks-dialog';
    dlg.setAttribute('aria-labelledby', 'globalBookingTitle');
    dlg.innerHTML = `
      <div class="dialog-head">
        <h3 id="globalBookingTitle">Book Worker Appointment</h3>
        <button type="button" class="btn btn-subtle btn-sm" id="closeGlobalBookX" aria-label="Close booking dialog">Close</button>
      </div>
      <form id="globalBookingForm">
        <div class="dialog-body" style="display:flex;flex-direction:column;gap:12px;">
          <div id="gbWorkerBanner" style="display:flex;gap:12px;align-items:center;padding:10px 12px;background:var(--bg-inset);border:1px solid var(--border);border-radius:8px;"></div>
          <div style="font-size:12.5px;color:var(--verified);font-weight:600;" id="gbCustomerBanner"></div>
          <div class="grid-2">
            <div class="field">
              <label class="field-label" for="gbDate">Preferred Appointment Date</label>
              <input class="input" type="date" id="gbDate" required>
            </div>
            <div class="field">
              <label class="field-label" for="gbSlot">Time Window</label>
              <select class="select" id="gbSlot">
                <option>09:00 AM – 11:00 AM</option>
                <option>11:30 AM – 01:30 PM</option>
                <option>03:00 PM – 05:00 PM</option>
                <option>05:30 PM – 07:00 PM</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="gbService">Service / Inspection Scope</label>
            <input class="input" id="gbService" required placeholder="e.g. Site measurement, repair estimate, or full-day work">
          </div>
          <div class="field">
            <label class="field-label" for="gbAddress">Site Address &amp; Landmark</label>
            <textarea class="textarea" id="gbAddress" required style="min-height:68px;" placeholder="Flat / Plot No., Society, Locality, City..."></textarea>
          </div>
        </div>
        <div class="dialog-foot">
          <button type="button" class="btn btn-outline btn-sm" id="cancelGlobalBook">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm">Confirm Appointment Booking</button>
        </div>
      </form>
    `;
    document.body.appendChild(dlg);
    dlg.querySelector('#closeGlobalBookX').addEventListener('click', () => dlg.close());
    dlg.querySelector('#cancelGlobalBook').addEventListener('click', () => dlg.close());
  }

  const c = session.customer;
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  dlg.querySelector('#gbDate').value = tomorrow;
  dlg.querySelector('#gbDate').min = new Date().toISOString().split('T')[0];
  dlg.querySelector('#gbAddress').value = `${c.locality}, ${c.city}`;
  dlg.querySelector('#gbService').value = `${worker.trade} Site Visit & Work Estimate`;
  dlg.querySelector('#gbCustomerBanner').textContent = `✓ Booking as Verified Customer: ${c.name} (${c.id}) • ${c.phone}`;
  dlg.querySelector('#gbWorkerBanner').innerHTML = `
    <img src="${escapeHtml(safeImageUrl(worker.avatar))}" alt="${escapeHtml(worker.name)}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;">
    <div>
      <strong>${escapeHtml(worker.name)}</strong> <span class="mono" style="font-size:11px;color:var(--navy);">(${escapeHtml(worker.id)})</span>
      <div style="font-size:12.5px;color:var(--text-muted);">${escapeHtml(worker.trade)} • ${escapeHtml(worker.locality)}, ${escapeHtml(worker.city)} • ₹${worker.dailyRate}/day</div>
    </div>
  `;

  const form = dlg.querySelector('#globalBookingForm');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const apt = await bookAppointment({
      workerId: worker.id,
      date: dlg.querySelector('#gbDate').value,
      timeSlot: dlg.querySelector('#gbSlot').value,
      serviceType: dlg.querySelector('#gbService').value.trim(),
      siteAddress: dlg.querySelector('#gbAddress').value.trim()
    });
    dlg.close();
    showToast(`Slot booked (${apt.id})! Added to My Bookings & sent to ${worker.name}'s profile notifications.`);
    window.dispatchEvent(new CustomEvent('kaamsetu:booking-created', { detail: { apt, worker } }));
  };

  dlg.showModal();
}

export function renderHeader(activePage) {
  applyDocumentLang();
  syncFromServer();
  const mainEl = document.querySelector('main');
  if (mainEl) {
    if (!mainEl.id) mainEl.id = 'main-content';
    if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1');
  }
  if (!document.querySelector('link[rel="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.type = 'image/svg+xml';
    icon.href = 'assets/brand/kaam-setu-logo.svg';
    document.head.appendChild(icon);
  }
  const lang = getLang();
  const state = loadState();
  const session = getCustomerSession();
  const unreadCount = (state.notifications || []).filter((n) => !n.read).length;
  const myBookingsCount = session?.customer
    ? (state.appointments || []).filter((a) => a.customerId === session.customer.id).length
    : (state.appointments || []).length;

  const navItems = [
    { href: 'index.html', key: 'navHome', id: 'home' },
    { href: 'discover.html', key: 'navDiscover', id: 'discover' },
    { href: 'my-bookings.html', key: 'navMyBookings', id: 'my-bookings', count: myBookingsCount },
    { href: 'jobs.html', key: 'navJobs', id: 'jobs' },
    { href: 'ai-tools.html', key: 'navAiTools', id: 'ai-tools' },
    { href: 'verify.html', key: 'navVerify', id: 'verify' },
    { href: 'worker-dashboard.html', key: 'navWorkerDash', id: 'worker-dashboard' },
    { href: 'customer-dashboard.html', key: 'navCustomerDash', id: 'customer-dashboard' }
  ];

  const topbar = document.createElement('div');
  topbar.className = 'site-topbar';
  topbar.innerHTML = `
    <div class="container site-topbar-inner">
      <div class="topbar-meta">
        <span><span class="dot-live"></span>${escapeHtml(t('topbarNote'))}</span>
        <span class="hide-mobile">|</span>
        <span class="hide-mobile">${state.workers.length} Verified Workers • ${(state.customers || []).length} Registered Customers</span>
      </div>
      <div class="topbar-controls">
        ${
          session?.customer
            ? `<span style="font-size:12px;color:#34d399;font-weight:600;">Customer: ${escapeHtml(session.customer.name)}</span>
               <button type="button" id="topLogoutBtn" class="lang-btn" style="border:1px solid rgba(255,255,255,0.2);">Logout</button>`
            : `<a href="auth.html" class="lang-btn" style="border:1px solid rgba(255,255,255,0.22);color:#fff;">Customer Login / Register</a>`
        }
        <div class="lang-switcher" role="group" aria-label="Language selector">
          <button type="button" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
          <button type="button" class="lang-btn ${lang === 'hi' ? 'active' : ''}" data-lang="hi">हिन्दी</button>
          <button type="button" class="lang-btn ${lang === 'mr' ? 'active' : ''}" data-lang="mr">मराठी</button>
        </div>
      </div>
    </div>
  `;

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="container site-header-inner">
      <a href="index.html" class="brand-mark">
        <div class="brand-emblem"><img src="assets/brand/kaam-setu-logo.svg" alt="KAAM-SETU Logo" style="width:100%;height:100%;object-fit:cover;"></div>
        <div class="brand-text">
          <strong>KAAM-SETU</strong>
          <span>${escapeHtml(t('brandTag'))}</span>
        </div>
      </a>

      <nav class="main-nav" id="mainNav" aria-label="Primary navigation">
        ${navItems
          .map(
            (n) => `<a href="${n.href}" class="nav-link ${activePage === n.id ? 'active' : ''}">
              ${escapeHtml(t(n.key))}
              ${n.id === 'my-bookings' && n.count > 0 ? `<span class="badge badge-navy" id="navBookingBadge" style="margin-left:3px;padding:1px 6px;font-size:10px;">${n.count}</span>` : ''}
            </a>`
          )
          .join('')}
        <a href="notifications.html" class="nav-link ${activePage === 'notifications' ? 'active' : ''}" title="Notifications" aria-label="Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}">
          <span aria-hidden="true">🔔</span> ${unreadCount > 0 ? `<span class="badge badge-accent" id="navNotifBadge" style="margin-left:2px;padding:1px 6px;font-size:10px;">${unreadCount}</span>` : ''}
        </a>
        <a href="auth.html" class="nav-link show-mobile-only">${session?.customer ? `Account (${escapeHtml(session.customer.name.split(' ')[0])})` : escapeHtml(t('btnSignIn'))}</a>
      </nav>

      <div class="header-actions">
        <a href="notifications.html" class="btn btn-outline btn-sm show-mobile-only" aria-label="Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}"><span aria-hidden="true">🔔</span> ${unreadCount > 0 ? unreadCount : ''}</a>
        <a href="auth.html" class="btn btn-outline btn-sm hide-mobile">${session?.customer ? escapeHtml(session.customer.name.split(' ')[0]) : escapeHtml(t('btnSignIn'))}</a>
        <a href="create-profile.html" class="btn btn-primary btn-sm">${escapeHtml(t('btnCreateProfile'))}</a>
        <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-expanded="false" aria-controls="mainNav">Menu</button>
      </div>
    </div>
  `;

  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.className = 'skip-link';
  skipLink.textContent = t('skipToContent');

  document.body.prepend(header);
  document.body.prepend(topbar);
  document.body.prepend(skipLink);

  topbar.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.lang);
      window.location.reload();
    });
  });

  const logoutBtn = topbar.querySelector('#topLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logoutCustomer();
      showToast('Logged out of customer session.');
      setTimeout(() => window.location.reload(), 400);
    });
  }

  const menuBtn = header.querySelector('#mobileMenuBtn');
  const nav = header.querySelector('#mainNav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    }
  });

  window.addEventListener('kaamsetu:booking-created', () => {
    const st = loadState();
    const s = getCustomerSession();
    const uCount = (st.notifications || []).filter((n) => !n.read).length;
    const bCount = s?.customer
      ? (st.appointments || []).filter((a) => a.customerId === s.customer.id).length
      : (st.appointments || []).length;
    const nb = document.getElementById('navNotifBadge');
    if (nb) nb.textContent = uCount;
    const bb = document.getElementById('navBookingBadge');
    if (bb) bb.textContent = bCount;
  });

  requestAnimationFrame(() => initRevealAnimations());
}

export function renderFooter() {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
            <div class="brand-emblem" style="width:34px;height:34px;"><img src="assets/brand/kaam-setu-logo.svg" alt="KAAM-SETU Logo" style="width:100%;height:100%;object-fit:cover;"></div>
            <strong style="font-size:16px;color:#fff;">KAAM-SETU</strong>
          </div>
          <p style="margin:0 0 12px;font-size:13.5px;color:rgba(247,244,238,0.75);max-width:340px;">
            ${escapeHtml(t('footerMission'))}
          </p>
          <span class="badge badge-verified">Making Every Skill Visible</span>
        </div>
        <div class="footer-col">
          <h4>For Skilled Workers</h4>
          <ul class="footer-links">
            <li><a href="create-profile.html">Voice Onboarding &amp; Worker ID</a></li>
            <li><a href="worker-dashboard.html">Manage Portfolio &amp; Work History</a></li>
            <li><a href="jobs.html">Smart Matched Opportunities</a></li>
            <li><a href="id-card.html">Print QR Identity Card</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>For Customers &amp; Contractors</h4>
          <ul class="footer-links">
            <li><a href="auth.html">Customer Login / Register</a></li>
            <li><a href="discover.html">Search, Compare &amp; Book Workers</a></li>
            <li><a href="post-job.html">Post Work Requirement</a></li>
            <li><a href="customer-dashboard.html">Bookings &amp; Customer Database</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>AI &amp; Fair Employment Tools</h4>
          <ul class="footer-links">
            <li><a href="ai-tools.html">AI Workforce Studio</a></li>
            <li><a href="ai-tools.html#assessment">Skill Assessment &amp; Badges</a></li>
            <li><a href="ai-tools.html#fair-wage">Fair Wage &amp; Rate Transparency</a></li>
            <li><a href="verify.html">Trust &amp; QR Verification Center</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 KAAM-SETU • Digital Workforce Identity, Portfolio &amp; Appointment Ecosystem</span>
        <span>6 Cities • 132+ Verified Workers • Real-Time Persistent Database</span>
      </div>
    </div>
  `;
  document.body.appendChild(footer);
  mountVoiceAgentWidget();
}

function mountVoiceAgentWidget() {
  if (document.getElementById('vaFab')) return;
  const fab = document.createElement('button');
  fab.type = 'button';
  fab.id = 'vaFab';
  fab.className = 'va-fab no-print';
  fab.setAttribute('aria-label', 'Open KAAM-SETU AI Voice Assistant');
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'vaPanel');
  fab.innerHTML = `<span class="va-fab-dot" aria-hidden="true"></span><span><span aria-hidden="true">🎙</span> AI Voice Agent</span>`;

  const panel = document.createElement('section');
  panel.id = 'vaPanel';
  panel.className = 'va-panel no-print';
  panel.setAttribute('aria-label', 'KAAM-SETU AI Voice Assistant');
  panel.innerHTML = `
    <div class="va-head">
      <div>
        <strong style="font-size:14.5px;display:block;">KAAM-SETU AI Voice Saathi</strong>
        <span style="font-size:11px;opacity:0.86;">Listen • Speak • Search Skilled Workers</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <label class="sr-only" for="vaLang">Voice assistant language</label>
        <select id="vaLang" class="select" style="width:auto;padding:3px 7px;font-size:11.5px;background:#fff;color:var(--text-primary);">
          <option value="en-IN">EN</option>
          <option value="hi-IN">हिन्दी</option>
          <option value="mr-IN">मराठी</option>
        </select>
        <button type="button" id="vaClose" class="btn btn-subtle btn-sm" style="padding:3px 8px;" aria-label="Close voice assistant">✕</button>
      </div>
    </div>
    <div class="va-body">
      <div style="display:flex;gap:8px;align-items:center;">
        <button type="button" id="vaListenBtn" class="btn btn-primary btn-sm" style="flex:1;"><span aria-hidden="true">🎙</span> Listen &amp; Search</button>
        <button type="button" id="vaSpeakToggle" class="btn btn-outline btn-sm" aria-pressed="true" title="Toggle spoken voice replies"><span aria-hidden="true">🔊</span> Voice On</button>
      </div>
      <div id="vaWaveRow" style="display:none;align-items:center;gap:8px;padding:6px 10px;background:var(--navy);color:#fff;border-radius:6px;font-size:12px;">
        <span class="voice-wave" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></span>
        <span>Listening... say "Available mason in Pune"</span>
      </div>
      <form id="vaTextForm" style="display:flex;gap:6px;">
        <label class="sr-only" for="vaTextInput">Search or ask voice assistant</label>
        <input class="input" id="vaTextInput" style="font-size:13px;padding:7px 10px;" placeholder="Or type / ask: Available carpenter in Jaipur...">
        <button type="submit" class="btn btn-navy btn-sm">Ask</button>
      </form>
      <div style="display:flex;flex-wrap:wrap;gap:5px;">
        <button type="button" class="skill-chip va-preset" data-q="Available mason in Pune">Available mason in Pune</button>
        <button type="button" class="skill-chip va-preset" data-q="Carpenter in Jaipur">Carpenter in Jaipur</button>
        <button type="button" class="skill-chip va-preset" data-q="Available electrician in Mumbai">Electrician in Mumbai</button>
        <button type="button" class="skill-chip va-preset" data-q="Plumber in Surat">Plumber in Surat</button>
      </div>
      <div id="vaReplyBox" aria-live="polite" style="padding:9px 11px;background:var(--bg-inset);border:1px solid var(--border);border-radius:6px;font-size:12.5px;color:var(--text-secondary);">
        Tap <strong>Listen &amp; Search</strong> or pick a prompt above. I will speak the best matches and open their profiles or booking slots.
      </div>
      <div id="vaResults" aria-live="polite" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  let voiceEnabled = true;
  const speakBtn = panel.querySelector('#vaSpeakToggle');
  speakBtn.addEventListener('click', () => {
    voiceEnabled = !voiceEnabled;
    speakBtn.setAttribute('aria-pressed', String(voiceEnabled));
    speakBtn.textContent = voiceEnabled ? '🔊 Voice On' : '🔇 Muted';
    if (!voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  function speakAloud(text) {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = panel.querySelector('#vaLang').value || 'en-IN';
    window.speechSynthesis.speak(u);
  }

  function runVoiceQuery(queryText) {
    const parsed = parseVoiceSearchQuery(queryText);
    const workers = loadState().workers;
    let matches = workers.filter((w) => {
      if (parsed.trade && w.trade !== parsed.trade) return false;
      if (parsed.city && w.city !== parsed.city) return false;
      if (parsed.onlyToday && w.availability !== 'Available Today') return false;
      if (!parsed.trade && !parsed.city) {
        const hay = [w.name, w.trade, w.city, w.locality, ...(w.skills || [])].join(' ').toLowerCase();
        return hay.includes(parsed.raw.toLowerCase());
      }
      return true;
    });
    matches.sort((a, b) => b.rating - a.rating);
    const totalCount = matches.length;
    const top3 = matches.slice(0, 3);

    const discoverUrl = new URL('discover.html', window.location.href);
    if (parsed.trade) discoverUrl.searchParams.set('trade', parsed.trade);
    if (parsed.city) discoverUrl.searchParams.set('city', parsed.city);
    if (parsed.onlyToday) discoverUrl.searchParams.set('avail', 'Available Today');

    const replyBox = panel.querySelector('#vaReplyBox');
    const resWrap = panel.querySelector('#vaResults');

    if (totalCount === 0) {
      const msg = `No exact workers matched "${parsed.raw}". Try searching by trade and city such as mason in Pune.`;
      replyBox.innerHTML = `${escapeHtml(msg)}`;
      resWrap.innerHTML = '';
      speakAloud(msg);
      return;
    }

    const spokenSummary = `Found ${totalCount} ${parsed.onlyToday ? 'available today ' : ''}${parsed.trade || 'skilled'} workers${parsed.city ? ' in ' + parsed.city : ''}. Top match is ${top3[0].name} in ${top3[0].locality} at ${top3[0].dailyRate} rupees per day.`;
    replyBox.innerHTML = `
      <div><strong>${totalCount} matching workers</strong> found${parsed.city ? ' in ' + escapeHtml(parsed.city) : ''}.</div>
      <a href="${escapeHtml(discoverUrl.pathname + discoverUrl.search)}" style="color:var(--accent);font-weight:700;text-decoration:underline;">Open all ${totalCount} results in Find Workers →</a>
    `;

    resWrap.innerHTML = '';
    top3.forEach((w) => {
      const row = document.createElement('div');
      row.className = 'va-result-item';
      row.innerHTML = `
        <img src="${escapeHtml(safeImageUrl(w.avatar))}" alt="${escapeHtml(w.name)}" style="width:42px;height:42px;border-radius:7px;object-fit:cover;">
        <div style="flex:1;min-width:0;">
          <a href="worker-profile.html?id=${encodeURIComponent(w.id)}" style="font-weight:700;font-size:13px;display:block;">${escapeHtml(w.name)}</a>
          <div style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(w.trade)} • ${escapeHtml(w.locality)} • ₹${w.dailyRate}/d</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm va-book-btn" style="padding:4px 9px;font-size:11.5px;">Book</button>
      `;
      row.querySelector('.va-book-btn').addEventListener('click', () => openBookingModal(w));
      resWrap.appendChild(row);
    });

    speakAloud(spokenSummary);
  }

  function setPanelOpen(open) {
    panel.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.querySelector('#vaTextInput').focus();
    }
  }

  fab.addEventListener('click', () => setPanelOpen(!panel.classList.contains('open')));
  panel.querySelector('#vaClose').addEventListener('click', () => {
    setPanelOpen(false);
    fab.focus();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && panel.classList.contains('open')) {
      setPanelOpen(false);
      fab.focus();
    }
  });
  panel.querySelector('#vaTextForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = panel.querySelector('#vaTextInput').value.trim();
    if (val) runVoiceQuery(val);
  });
  panel.querySelectorAll('.va-preset').forEach((btn) =>
    btn.addEventListener('click', () => {
      panel.querySelector('#vaTextInput').value = btn.dataset.q;
      runVoiceQuery(btn.dataset.q);
    })
  );

  panel.querySelector('#vaListenBtn').addEventListener('click', () => {
    const wave = panel.querySelector('#vaWaveRow');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      wave.style.display = 'flex';
      setTimeout(() => {
        wave.style.display = 'none';
        const fallback = 'Available mason in Pune';
        panel.querySelector('#vaTextInput').value = fallback;
        runVoiceQuery(fallback);
      }, 1100);
      showToast('Mic Speech API unavailable here — running sample voice query!');
      return;
    }
    const rec = new SR();
    rec.lang = panel.querySelector('#vaLang').value || 'en-IN';
    rec.interimResults = false;
    wave.style.display = 'flex';
    rec.onresult = (ev) => {
      wave.style.display = 'none';
      const transcript = ev.results[0][0].transcript;
      panel.querySelector('#vaTextInput').value = transcript;
      runVoiceQuery(transcript);
    };
    rec.onerror = () => {
      wave.style.display = 'none';
      showToast('Could not capture microphone audio; try typing or clicking a voice preset.');
    };
    rec.onend = () => (wave.style.display = 'none');
    rec.start();
  });
}

export function availabilityBadge(avail) {
  if (avail === 'Available Today') {
    return `<span class="badge badge-verified"><span class="pulse-dot"></span>${escapeHtml(t('availableToday'))}</span>`;
  }
  if (avail === 'Available This Week') return `<span class="badge badge-amber">● ${escapeHtml(t('availableWeek'))}</span>`;
  return `<span class="badge badge-neutral">● ${escapeHtml(t('onSite'))}</span>`;
}

export function renderWorkerCard(worker, options = {}) {
  const shortlisted = isShortlisted(worker.id);
  const coverProject = worker.portfolio?.[0];
  const compareMode = Boolean(options.showCompare);
  const isCompared = (options.compareIds || []).includes(worker.id);

  const el = document.createElement('article');
  el.className = 'card card-hover worker-card reveal-up is-visible';
  el.innerHTML = `
    <div class="worker-card-top">
      <img class="worker-avatar" src="${escapeHtml(safeImageUrl(worker.avatar))}" alt="${escapeHtml(worker.name)} portrait" loading="lazy">
      <div class="worker-card-meta">
        <span class="worker-id-pill">${escapeHtml(worker.id)}</span>
        <h3 class="worker-card-name">
          <a href="worker-profile.html?id=${encodeURIComponent(worker.id)}">${escapeHtml(worker.name)}</a>
        </h3>
        <div class="worker-card-trade">${escapeHtml(worker.trade)}</div>
        <div class="worker-card-loc">${escapeHtml(worker.locality)}, ${escapeHtml(worker.city)} • ${worker.serviceRadiusKm} km radius</div>
      </div>
    </div>

    <div class="worker-card-body">
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        ${availabilityBadge(worker.availability)}
        ${worker.verification?.kyc ? '<span class="badge badge-navy">✓ KYC</span>' : ''}
        ${worker.verification?.skillTested ? '<span class="badge badge-verified">★ Skill Tested</span>' : ''}
      </div>

      <p style="margin:0;font-size:13px;color:var(--text-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
        ${escapeHtml(worker.specialty)}
      </p>

      ${
        coverProject
          ? `<a href="worker-profile.html?id=${encodeURIComponent(worker.id)}#portfolio" class="worker-card-thumb" aria-label="View ${escapeHtml(worker.name)}'s portfolio project">
              <img src="${escapeHtml(safeImageUrl(coverProject.afterImage, 'assets/images/real/w_masonry_1.jpg'))}" alt="${escapeHtml(coverProject.title)}" loading="lazy">
              <span class="worker-card-thumb-tag">${coverProject.hasBeforeAfter ? 'Before & After • ' : ''}${escapeHtml(coverProject.location)}</span>
            </a>`
          : ''
      }

      <div class="worker-stats-row">
        <div>
          <span class="worker-stat-val">★ ${worker.rating}</span>
          <span class="worker-stat-lbl">${worker.completedJobsCount} ${escapeHtml(t('verifiedJobs'))}</span>
        </div>
        <div>
          <span class="worker-stat-val">${worker.experienceYears} ${escapeHtml(t('yearsExp'))}</span>
          <span class="worker-stat-lbl">${worker.portfolio?.length || 0} works</span>
        </div>
        <div>
          <span class="worker-stat-val">₹${worker.dailyRate}</span>
          <span class="worker-stat-lbl">${escapeHtml(t('perDay'))}</span>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:5px;">
        ${(worker.skills || []).slice(0, 3).map((s) => `<span class="skill-chip">${escapeHtml(s)}</span>`).join('')}
      </div>
    </div>

    <div class="worker-card-footer" style="flex-wrap:wrap;">
      <div style="display:flex;gap:6px;align-items:center;">
        <a href="worker-profile.html?id=${encodeURIComponent(worker.id)}" class="btn btn-primary btn-sm">${escapeHtml(t('viewProfile'))}</a>
        <button type="button" class="btn btn-navy btn-sm book-apt-btn">Book Slot</button>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        ${
          compareMode
            ? `<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;cursor:pointer;">
                <input type="checkbox" class="compare-check" data-id="${escapeHtml(worker.id)}" ${isCompared ? 'checked' : ''}> Compare
              </label>`
            : ''
        }
        <button type="button" class="btn btn-subtle btn-sm shortlist-btn" data-id="${escapeHtml(worker.id)}">
          ${shortlisted ? '★ ' + escapeHtml(t('shortlisted')) : '☆ ' + escapeHtml(t('shortlist'))}
        </button>
      </div>
    </div>
  `;

  el.querySelector('.book-apt-btn').addEventListener('click', () => openBookingModal(worker));

  const slBtn = el.querySelector('.shortlist-btn');
  slBtn.addEventListener('click', () => {
    const added = toggleShortlist(worker.id);
    slBtn.textContent = added ? `★ ${t('shortlisted')}` : `☆ ${t('shortlist')}`;
    showToast(added ? `${worker.name} added to your shortlist.` : `${worker.name} removed from shortlist.`);
    if (options.onShortlistChange) options.onShortlistChange(worker.id, added);
  });

  if (compareMode) {
    el.querySelector('.compare-check').addEventListener('change', (e) => {
      if (options.onCompareToggle) options.onCompareToggle(worker.id, e.target);
    });
  }

  return el;
}

export function createBeforeAfterElement(beforeSrc, afterSrc, altText = 'Project comparison') {
  const wrap = document.createElement('div');
  wrap.className = 'ba-slider';
  wrap.innerHTML = `
    <img class="ba-img-after" src="${escapeHtml(afterSrc)}" alt="${escapeHtml(altText)} after completion">
    <div class="ba-before-wrap">
      <img class="ba-img-before" src="${escapeHtml(beforeSrc)}" alt="${escapeHtml(altText)} before work">
    </div>
    <span class="ba-label ba-label-before">BEFORE</span>
    <span class="ba-label ba-label-after">AFTER</span>
    <div class="ba-handle" aria-hidden="true">⇄</div>
    <input type="range" class="ba-range" min="5" max="95" value="50" aria-label="Slide to compare before and after project photos">
  `;

  const range = wrap.querySelector('.ba-range');
  const beforeWrap = wrap.querySelector('.ba-before-wrap');
  const handle = wrap.querySelector('.ba-handle');

  const update = (val) => {
    beforeWrap.style.width = `${val}%`;
    handle.style.left = `${val}%`;
  };
  range.addEventListener('input', (e) => update(e.target.value));
  return wrap;
}
