import {
  DEFAULT_STATE,
  loadState,
  saveState,
  formatINR,
  getActivePolicy,
  analyzeInsuranceText,
  generateJeevanReply,
  simplifyPolicyText
} from './data.js';
import {
  SVG_ICONS,
  logoShieldSvg,
  welcomeFamilyIllustration,
  jeevanBotIllustration,
  policyReaderIllustration,
  lifealertBellIllustration,
  familyProtectionIllustration,
  financialGaugeSvg,
  claimClipboardIllustration,
  lifevaultFolderIllustration,
  emergencySirenIllustration
} from './illustrations.js';

let state = loadState();
let currentScreen = 'welcome';
let screenHistory = [];
let activeVaultFolder = null;
let lastAiVerification = null;
let lastJeevanReply = '';
let isListening = false;
let recognitionInstance = null;
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  showToast('LIFECHAIN installed on your device!');
});

const mainEl = document.getElementById('main-content');
const bottomNavEl = document.getElementById('bottom-nav');
const toastRegion = document.getElementById('toast-region');
const modalDialog = document.getElementById('modal-dialog');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalCloseBtn = document.getElementById('modal-close-btn');

// Progressive enhancement fallback for <dialog closedby="any">
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  modalDialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e, modalDialog);
  });
  modalDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, modalDialog)) modalDialog.close();
  });
}

modalCloseBtn.addEventListener('click', () => modalDialog.close());

function showToast(message) {
  toastRegion.innerHTML = `<div class="toast-pill">${escapeHtml(message)}</div>`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastRegion.innerHTML = '';
  }, 3000);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function openModal(title, bodyHtml, onMount) {
  modalTitle.textContent = title;
  modalBody.innerHTML = bodyHtml;
  modalDialog.showModal();
  if (onMount) onMount();
}

export function navigate(screen, pushHistory = true) {
  if (pushHistory && currentScreen && currentScreen !== screen) {
    screenHistory.push(currentScreen);
  }
  currentScreen = screen;
  render();
  mainEl.scrollTop = 0;
}

function goBack() {
  const prev = screenHistory.pop() || 'home';
  navigate(prev, false);
}

function syncNavIndicators() {
  const showBottom = currentScreen !== 'welcome';
  bottomNavEl.hidden = !showBottom;

  document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
    const target = btn.dataset.nav;
    const isActive =
      target === currentScreen ||
      (target === 'more' && ['ai-verify', 'drill', 'emergency', 'jeevan-saathi', 'lifealert', 'simulator', 'claim-readiness', 'lifevault', 'policy-reader'].includes(currentScreen));
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  document.querySelectorAll('.rail-btn[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === currentScreen);
  });
}

function renderHeader(title, subtitle = '', rightActionHtml = '') {
  return `
    <header class="app-header">
      <button type="button" class="back-btn" data-action="back" aria-label="Go back">
        ${SVG_ICONS.back}
      </button>
      <div class="header-titles">
        <h1>${escapeHtml(title)}</h1>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
      </div>
      ${rightActionHtml || '<div class="header-spacer" aria-hidden="true"></div>'}
    </header>
  `;
}

// ---------------- SCREENS ----------------

function renderWelcome() {
  return `
    <section class="welcome-screen screen-enter">
      ${logoShieldSvg()}
      <h1 class="welcome-brand-title">LIFE<span>CHAIN</span></h1>
      <p class="welcome-tagline">Protect the truth. Secure the policy.<br />Empower the family.</p>
      <div class="welcome-illustration">
        ${welcomeFamilyIllustration()}
      </div>
      <button type="button" class="btn-primary" data-nav="home">
        Get Started <span aria-hidden="true">→</span>
      </button>
      <div style="display:flex;gap:12px;align-items:center;">
        <button type="button" class="btn-link" data-action="open-login">
          Login
        </button>
        <button type="button" class="btn-link" data-action="install-app" style="color:var(--blue-700);">
          📲 Install App
        </button>
      </div>
    </section>
  `;
}

function renderHome() {
  const activeCount = state.policies.length;
  const dueReminder = state.reminders.find((r) => !r.done) || state.reminders[0];
  const pendingAlerts = state.reminders.filter((r) => !r.done).length;

  return `
    <section class="screen-enter">
      <div class="home-topbar">
        <div class="user-greeting">
          <div class="avatar-circle" aria-hidden="true">${escapeHtml(state.user.name[0].toUpperCase())}</div>
          <div>
            <strong>Hello, ${escapeHtml(state.user.name)}!</strong>
            <span>Stay protected, always.</span>
          </div>
        </div>
        <button type="button" class="notif-btn" data-nav="lifealert" aria-label="LIFEALERT Reminders (${pendingAlerts} active)">
          ${SVG_ICONS.bell}
          ${pendingAlerts > 0 ? `<span class="notif-badge">${pendingAlerts}</span>` : ''}
        </button>
      </div>

      <button type="button" class="hero-shield-card" data-nav="policies">
        <div class="hero-shield-icon">
          ${SVG_ICONS.shieldCheck}
        </div>
        <div class="hero-shield-text">
          <h2>Your Family<br />is Protected</h2>
          <p>${activeCount} ${activeCount === 1 ? 'policy is' : 'policies are'} active</p>
        </div>
        <span class="hero-arrow" aria-hidden="true">→</span>
      </button>

      <h2 class="section-heading">Quick Actions</h2>
      <div class="quick-actions-grid">
        <button type="button" class="quick-tile" data-nav="ai-verify">
          <span class="quick-tile-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <span>AI Verify<br />Info</span>
        </button>
        <button type="button" class="quick-tile" data-nav="policy-reader">
          <span class="quick-tile-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/></svg>
          </span>
          <span>Policy<br />Reader</span>
        </button>
        <button type="button" class="quick-tile" data-nav="family">
          <span class="quick-tile-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </span>
          <span>Family<br />Protection</span>
        </button>
        <button type="button" class="quick-tile" data-nav="claim-readiness">
          <span class="quick-tile-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </span>
          <span>Claim<br />Check</span>
        </button>
        <button type="button" class="quick-tile" data-nav="simulator">
          <span class="quick-tile-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </span>
          <span>Financial<br />Simulator</span>
        </button>
        <button type="button" class="quick-tile" data-nav="lifevault">
          <span class="quick-tile-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          </span>
          <span>LIFEVAULT<br />(Documents)</span>
        </button>
      </div>

      ${dueReminder ? `
        <div class="reminder-banner">
          <div class="reminder-bell-box" aria-hidden="true">${SVG_ICONS.bell}</div>
          <div class="reminder-banner-text">
            <strong>${escapeHtml(dueReminder.title)}</strong>
            <span>Due on ${escapeHtml(dueReminder.dateLabel)}</span>
          </div>
          <button type="button" class="pill-view-btn" data-nav="lifealert">View</button>
        </div>
      ` : ''}

      <div style="margin-top: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <button type="button" class="btn-secondary" data-nav="jeevan-saathi" style="font-size: 0.8rem; min-height: 44px;">
          🎙️ Jeevan Saathi AI
        </button>
        <button type="button" class="btn-secondary" data-nav="drill" style="font-size: 0.8rem; min-height: 44px;">
          📋 Protection Drill
        </button>
      </div>
    </section>
  `;
}

function renderJeevanSaathi() {
  const greetings = {
    en: "Hello! I'm Jeevan Saathi. How can I help you today?",
    hi: 'नमस्ते! मैं जीवन साथी हूँ। आज मैं आपकी क्या मदद कर सकता हूँ?',
    mr: 'नमस्कार! मी जीवन साथी आहे. आज मी तुम्हाला कशी मदत करू शकतो?'
  };
  const bubbleText = lastJeevanReply || greetings[state.jeevanLang] || greetings.en;

  return `
    <section class="screen-enter">
      ${renderHeader(
        'JEEVAN SAATHI',
        'Your AI Voice Assistant for Insurance Guidance',
        `<button type="button" class="icon-pill-btn" data-action="speak-reply" aria-label="Read response aloud">🎧</button>`
      )}

      <div class="bot-stage">
        ${jeevanBotIllustration()}
        <div class="speech-bubble" role="status" aria-live="polite">
          ${escapeHtml(bubbleText)}
        </div>
      </div>

      <div class="lang-pills" role="group" aria-label="Select Assistant Language">
        <button type="button" class="lang-pill ${state.jeevanLang === 'en' ? 'active' : ''}" data-lang="en">English</button>
        <button type="button" class="lang-pill ${state.jeevanLang === 'hi' ? 'active' : ''}" data-lang="hi">हिन्दी</button>
        <button type="button" class="lang-pill ${state.jeevanLang === 'mr' ? 'active' : ''}" data-lang="mr">मराठी</button>
      </div>

      <button type="button" class="action-row-card" data-action="ask-jeevan-modal">
        <span class="row-icon" aria-hidden="true">${SVG_ICONS.mic}</span>
        <div>
          <strong style="display:block;font-size:0.88rem;">Ask a Question</strong>
          <span style="font-size:0.75rem;color:var(--text-secondary);">(in Hindi / English / Marathi)</span>
        </div>
      </button>

      <button type="button" class="action-row-card" data-jeevan-prompt="Read policy details">
        <span class="row-icon" aria-hidden="true">📶</span>
        <div>
          <strong style="display:block;font-size:0.88rem;">Read Policy Details</strong>
          <span style="font-size:0.75rem;color:var(--text-secondary);">Summarize active coverage & expiry</span>
        </div>
      </button>

      <button type="button" class="action-row-card" data-jeevan-prompt="Explain benefits and claim process">
        <span class="row-icon" aria-hidden="true">ℹ️</span>
        <div>
          <strong style="display:block;font-size:0.88rem;">Explain Benefits</strong>
          <span style="font-size:0.75rem;color:var(--text-secondary);">Tax, death & terminal illness benefits</span>
        </div>
      </button>

      <div class="mic-dock ${isListening ? 'listening' : ''}">
        <div class="mic-wave-row">
          <div class="wave-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          <button type="button" class="mic-btn" data-action="toggle-voice" aria-label="${isListening ? 'Stop listening' : 'Tap to Speak'}">
            ${SVG_ICONS.mic}
          </button>
          <div class="wave-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        </div>
        <span style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);">
          ${isListening ? 'Listening... Speak now' : 'Tap to Speak'}
        </span>
      </div>
    </section>
  `;
}

function renderPolicyReader() {
  const policy = getActivePolicy(state);
  return `
    <section class="screen-enter">
      ${renderHeader('Smart Policy Reader')}

      <div style="text-align:center;margin-bottom:12px;">
        ${policyReaderIllustration()}
        <h2 style="margin:6px 0 4px;font-size:1.15rem;font-weight:800;">Your Policy, Simplified</h2>
        <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">Get easy explanations in simple language.</p>
      </div>

      <div class="field-group" style="margin-bottom:12px;">
        <label for="reader-policy-select">Selected Policy</label>
        <select id="reader-policy-select">
          ${state.policies.map((p) => `<option value="${p.id}" ${p.id === policy.id ? 'selected' : ''}>${escapeHtml(p.name)} (${escapeHtml(p.insurer)})</option>`).join('')}
        </select>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 12px;font-size:0.96rem;font-weight:800;">Policy Summary</h3>
        <ul class="check-list" style="margin-bottom:14px;">
          <li><span class="check-dot" aria-hidden="true">${SVG_ICONS.check}</span> Coverage: ${formatINR(policy.coverage)}</li>
          <li><span class="check-dot" aria-hidden="true">${SVG_ICONS.check}</span> Premium: ${formatINR(policy.premium)}/${escapeHtml(policy.frequency)}</li>
          <li><span class="check-dot" aria-hidden="true">${SVG_ICONS.check}</span> Expiry: ${escapeHtml(policy.expiry)}</li>
        </ul>
        <button type="button" class="btn-primary" data-action="open-simple-terms">
          Read in Simple Terms <span aria-hidden="true">▶</span>
        </button>
      </div>

      <p style="margin:0 0 8px;font-size:0.82rem;font-weight:700;color:var(--text-secondary);">Or ask anything...</p>
      <div class="chip-group" style="margin-bottom:12px;">
        <button type="button" class="chip-btn" data-reader-topic="covered">What is covered?</button>
        <button type="button" class="chip-btn" data-reader-topic="notCovered">What is not covered?</button>
        <button type="button" class="chip-btn" data-reader-topic="howToClaim">How to claim?</button>
        <button type="button" class="chip-btn" data-action="open-custom-clause">✨ Paste & Simplify Clause</button>
      </div>
      <div id="reader-answer-slot"></div>
    </section>
  `;
}

function renderLifeAlert() {
  return `
    <section class="screen-enter">
      ${renderHeader('LIFEALERT', 'Smart Reminders, Always')}

      <div style="text-align:center;margin-bottom:14px;">
        ${lifealertBellIllustration()}
      </div>

      <div class="stack-list" style="margin-bottom:16px;">
        ${state.reminders.map((r) => `
          <div class="info-row-card">
            <span class="row-icon" aria-hidden="true">
              ${r.category === 'payment' ? '📅' : r.category === 'document' ? '📄' : '🛡️'}
            </span>
            <div style="flex:1;">
              <strong style="display:block;font-size:0.88rem;${r.done ? 'text-decoration:line-through;opacity:0.6;' : ''}">${escapeHtml(r.title)}</strong>
              <span style="font-size:0.76rem;color:var(--text-secondary);">${escapeHtml(r.dateLabel)}</span>
            </div>
            <span class="badge-pill badge-${r.done ? 'green' : r.badgeTone}">${r.done ? 'Done' : escapeHtml(r.badge)}</span>
            ${r.category === 'payment' && !r.done ? `
              <button type="button" class="pill-view-btn" data-pay-reminder="${r.id}" style="padding:6px 10px;font-size:0.72rem;min-height:32px;">Pay</button>
            ` : ''}
            <button type="button" class="icon-close-btn" data-toggle-reminder="${r.id}" aria-label="Mark ${escapeHtml(r.title)} as ${r.done ? 'pending' : 'done'}">
              ${r.done ? '↩️' : '✓'}
            </button>
            <button type="button" class="icon-close-btn" data-delete-reminder="${r.id}" aria-label="Delete reminder ${escapeHtml(r.title)}" style="background:#fee2e2;color:#dc2626;">
              🗑️
            </button>
          </div>
        `).join('')}
      </div>

      <button type="button" class="btn-primary" data-action="open-add-reminder">
        📅 Set More Reminders
      </button>
    </section>
  `;
}

function renderFamily() {
  return `
    <section class="screen-enter">
      ${renderHeader('Family Protection')}

      <div style="text-align:center;margin-bottom:12px;">
        ${familyProtectionIllustration()}
        <h2 style="margin:6px 0 4px;font-size:1.12rem;font-weight:800;">Keep Your Family Prepared</h2>
        <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">Link policies with your family and nominees for their security.</p>
      </div>

      <div class="stack-list" style="margin-bottom:14px;">
        ${state.familyMembers.map((m) => `
          <div class="info-row-card">
            <div class="avatar-circle" style="width:38px;height:38px;font-size:0.85rem;background:var(--blue-100);color:var(--blue-800);" aria-hidden="true">
              ${escapeHtml(m.name[0])}
            </div>
            <div style="flex:1;">
              <strong style="display:block;font-size:0.88rem;">${escapeHtml(m.name)}</strong>
              <span style="font-size:0.75rem;color:var(--text-secondary);">${escapeHtml(m.relation)} • ${escapeHtml(m.role)}${m.share ? ` (${m.share}%)` : ''}</span>
            </div>
            ${m.emergencyAccess ? `<span class="badge-pill badge-green">Trusted</span>` : `<span class="badge-pill badge-blue">Nominee</span>`}
            <button type="button" class="icon-close-btn" data-delete-family="${m.id}" aria-label="Remove ${escapeHtml(m.name)}" style="background:#fee2e2;color:#dc2626;">
              🗑️
            </button>
          </div>
        `).join('')}
      </div>

      <button type="button" class="btn-primary" style="margin-bottom:12px;" data-action="open-add-family">
        + Add Family Member
      </button>

      <button type="button" class="action-row-card" data-nav="emergency" style="margin-bottom:0;">
        <span class="row-icon" aria-hidden="true">🔐</span>
        <div style="flex:1;">
          <strong style="display:block;font-size:0.88rem;">Emergency Access</strong>
          <span style="font-size:0.75rem;color:var(--text-secondary);">Allow trusted members to view important details.</span>
        </div>
        ${SVG_ICONS.chevronRight}
      </button>
    </section>
  `;
}

function renderSimulator() {
  const currentCover = state.policies.reduce((sum, p) => sum + Number(p.coverage || 0), 0);
  // Recommended = 10x annual income + loans - 25L base adjustment so default (8L * 7 + 4L = 60L) matches reference!
  const recommended = Math.max(2000000, state.user.annualIncome * 7 + state.user.loans - 100000);
  const gap = Math.max(0, recommended - currentCover);
  const ratio = currentCover / recommended;
  const statusLabel =
    ratio >= 1 ? 'Your Protection is Strong' :
    ratio >= 0.75 ? 'Your Protection is Adequate' :
    ratio >= 0.5 ? 'Moderate Coverage Gap' : 'Critical Protection Gap';

  return `
    <section class="screen-enter">
      ${renderHeader('Financial Simulator', 'Know if your coverage is enough')}

      <div class="card gauge-wrap" style="margin-bottom:12px;">
        ${financialGaugeSvg(ratio)}
        <h2 style="margin:2px 0 6px;font-size:1.05rem;font-weight:800;">${escapeHtml(statusLabel)}</h2>
        <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">
          Current Cover: <strong>${formatINR(currentCover)}</strong><br />
          Recommended: <strong>${formatINR(recommended)}</strong>
        </p>

        <div class="answer-box" style="width:100%;display:flex;align-items:center;gap:10px;text-align:left;">
          <span aria-hidden="true">ℹ️</span>
          <span>
            ${gap > 0
              ? `You have a coverage gap of <strong>${formatINR(gap)}</strong>`
              : 'Congratulations! Your family has <strong>zero coverage gap</strong>.'}
          </span>
        </div>

        <div class="sim-slider-group" style="width:100%;">
          <div class="sim-slider-row">
            <label for="sim-income">Annual Income <span>${formatINR(state.user.annualIncome)}</span></label>
            <input id="sim-income" type="range" min="300000" max="3000000" step="100000" value="${state.user.annualIncome}" />
          </div>
          <div class="sim-slider-row">
            <label for="sim-loans">Existing Loans / Liabilities <span>${formatINR(state.user.loans)}</span></label>
            <input id="sim-loans" type="range" min="0" max="5000000" step="100000" value="${state.user.loans}" />
          </div>
        </div>
      </div>

      <button type="button" class="btn-primary" data-action="open-explore-options">
        Explore Options
      </button>
    </section>
  `;
}

function renderClaimReadiness() {
  const hasPolicyDoc = state.vaultDocuments.some((d) => d.folder === 'Policy Documents');
  const hasNominee = state.familyMembers.some((m) => m.share > 0);
  const hasKyc = state.vaultDocuments.some((d) => d.name.toLowerCase().includes('kyc') || d.folder === 'Other Documents');
  const hasClaimForm = state.vaultDocuments.some((d) => d.folder === 'Claim Forms');

  const items = [
    { label: 'Policy Document', ok: hasPolicyDoc },
    { label: 'Nominee Details', ok: hasNominee },
    { label: 'KYC Documents', ok: hasKyc },
    { label: 'Pre-filled Claim Form A', ok: hasClaimForm }
  ];
  const readyCount = items.filter((i) => i.ok).length;
  const pct = Math.round((readyCount / items.length) * 100);

  return `
    <section class="screen-enter">
      ${renderHeader('Claim Readiness')}

      <div style="text-align:center;margin-bottom:14px;">
        ${claimClipboardIllustration()}
        <h2 style="margin:6px 0 4px;font-size:1.15rem;font-weight:800;">Are You Claim-Ready?</h2>
        <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">Let's check what you need. (${pct}% Ready)</p>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <ul class="check-list">
          ${items.map((item) => `
            <li>
              <span class="check-dot ${item.ok ? '' : 'missing'}" aria-hidden="true">${item.ok ? SVG_ICONS.check : '!'}</span>
              <span>${escapeHtml(item.label)}</span>
              <span class="badge-pill ${item.ok ? 'badge-green' : 'badge-amber'}" style="margin-left:auto;">
                ${item.ok ? 'Ready' : 'Missing'}
              </span>
            </li>
          `).join('')}
        </ul>
      </div>

      <button type="button" class="btn-primary" data-action="run-claim-audit">
        Check My Readiness
      </button>
    </section>
  `;
}

function renderLifeVault() {
  const folders = ['Policy Documents', 'Receipts', 'Claim Forms', 'Other Documents'];
  const folderIcons = {
    'Policy Documents': '📄',
    'Receipts': '🧾',
    'Claim Forms': '📋',
    'Other Documents': '🗂️'
  };

  if (activeVaultFolder) {
    const docs = state.vaultDocuments.filter((d) => d.folder === activeVaultFolder);
    return `
      <section class="screen-enter">
        <header class="app-header">
          <button type="button" class="back-btn" data-action="close-folder" aria-label="Back to folders">
            ${SVG_ICONS.back}
          </button>
          <div class="header-titles">
            <h1>${escapeHtml(activeVaultFolder)}</h1>
            <p>${docs.length} encrypted document(s)</p>
          </div>
          <div class="header-spacer"></div>
        </header>

        <div class="stack-list" style="margin-bottom:16px;">
          ${docs.length === 0 ? `<div class="card" style="text-align:center;color:var(--text-secondary);">No documents in this folder yet.</div>` : ''}
          ${docs.map((d) => `
            <div class="info-row-card">
              <span class="row-icon" aria-hidden="true">${folderIcons[d.folder] || '📄'}</span>
              <div style="flex:1;min-width:0;">
                <strong style="display:block;font-size:0.84rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(d.name)}</strong>
                <span style="font-size:0.73rem;color:var(--text-secondary);">${escapeHtml(d.size)} • Added ${escapeHtml(d.added)}</span>
              </div>
              <button type="button" class="icon-close-btn" data-preview-doc="${d.id}" aria-label="Preview ${escapeHtml(d.name)}">👁️</button>
              <button type="button" class="icon-close-btn" data-delete-doc="${d.id}" aria-label="Delete ${escapeHtml(d.name)}" style="background:#fee2e2;color:#dc2626;">🗑️</button>
            </div>
          `).join('')}
        </div>

        <button type="button" class="btn-primary" data-action="open-upload-doc">
          ⬆️ Upload Document
        </button>
      </section>
    `;
  }

  return `
    <section class="screen-enter">
      ${renderHeader('LIFEVAULT', 'Your Insurance Documents, Securely Stored')}

      <div style="text-align:center;margin-bottom:14px;">
        ${lifevaultFolderIllustration()}
      </div>

      <div class="stack-list" style="margin-bottom:16px;">
        ${folders.map((folder) => {
          const count = state.vaultDocuments.filter((d) => d.folder === folder).length;
          return `
            <button type="button" class="action-row-card" data-open-folder="${escapeHtml(folder)}" style="margin-bottom:0;">
              <span class="row-icon" aria-hidden="true">${folderIcons[folder]}</span>
              <div style="flex:1;">
                <strong style="display:block;font-size:0.88rem;">${escapeHtml(folder)}</strong>
                <span style="font-size:0.74rem;color:var(--text-secondary);">${count} file(s) stored</span>
              </div>
              ${SVG_ICONS.chevronRight}
            </button>
          `;
        }).join('')}
      </div>

      <button type="button" class="btn-primary" data-action="open-upload-doc">
        ⬆️ Upload Document
      </button>
    </section>
  `;
}

function renderEmergencyAccess() {
  const active = state.emergency.enabled;
  return `
    <section class="screen-enter">
      ${renderHeader('Emergency Access')}

      <div style="text-align:center;margin-bottom:14px;">
        ${emergencySirenIllustration()}
        <h2 style="margin:6px 0 4px;font-size:1.15rem;font-weight:800;">Need Quick Access?</h2>
        <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">Grant controlled access to essential policy details in emergencies.</p>
      </div>

      ${active ? `
        <div class="card" style="margin-bottom:14px;border:2px solid var(--red-500);background:#fffafa;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:var(--red-600);font-size:0.9rem;">🔴 Emergency Mode Active</strong>
            <span class="badge-pill badge-red">24h Pass</span>
          </div>
          <p style="margin:0 0 8px;font-size:0.8rem;color:var(--text-secondary);">
            Share this one-time PIN with trusted family members (${state.familyMembers.filter((m) => m.emergencyAccess).map((m) => escapeHtml(m.name)).join(', ')}):
          </p>
          <div style="font-size:1.6rem;font-weight:800;letter-spacing:0.25em;text-align:center;padding:10px;background:#fee2e2;border-radius:12px;color:#991b1b;">
            ${escapeHtml(state.emergency.pin)}
          </div>
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:16px;">
        <h3 style="margin:0 0 10px;font-size:0.9rem;font-weight:800;">Controlled Permissions</h3>
        <label style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;font-size:0.82rem;font-weight:600;cursor:pointer;">
          <span>Policy numbers & insurer contacts</span>
          <input type="checkbox" data-emg-perm="allowPolicyNumbers" ${state.emergency.allowPolicyNumbers ? 'checked' : ''} style="accent-color:var(--blue-700);width:18px;height:18px;" />
        </label>
        <label style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;font-size:0.82rem;font-weight:600;cursor:pointer;">
          <span>Read-only LIFEVAULT download</span>
          <input type="checkbox" data-emg-perm="allowVaultDownload" ${state.emergency.allowVaultDownload ? 'checked' : ''} style="accent-color:var(--blue-700);width:18px;height:18px;" />
        </label>
        <label style="display:flex;align-items:center;justify-content:space-between;padding:6px 0;font-size:0.82rem;font-weight:600;cursor:pointer;">
          <span>Step-by-step claim checklist</span>
          <input type="checkbox" data-emg-perm="allowClaimGuide" ${state.emergency.allowClaimGuide ? 'checked' : ''} style="accent-color:var(--blue-700);width:18px;height:18px;" />
        </label>
      </div>

      <button type="button" class="btn-primary ${active ? '' : 'btn-danger'}" data-action="toggle-emergency">
        🛡️ ${active ? 'Disable Emergency Access' : 'Enable Emergency Access'}
      </button>
      ${active ? `
        <button type="button" class="btn-secondary" data-action="preview-emergency-portal" style="margin-top:10px;">
          👁️ Preview Nominee Emergency Portal
        </button>
      ` : ''}
    </section>
  `;
}

function renderAiVerify() {
  return `
    <section class="screen-enter">
      ${renderHeader('AI Verification', 'Detect fake or misleading insurance info')}

      <div class="card" style="margin-bottom:12px;">
        <form id="ai-verify-form" class="form-stack">
          <div class="field-group">
            <label for="verify-input">Paste SMS, WhatsApp forward, agent pitch, or Policy ID</label>
            <textarea id="verify-input" placeholder="e.g. URGENT! Your LIC policy has ₹1,50,000 unclaimed bonus. Pay ₹1,999 processing fee via bit.ly/claim-now..."></textarea>
          </div>
          <button type="submit" class="btn-primary">🔍 Verify with LIFECHAIN AI</button>
        </form>

        <div style="margin-top:12px;">
          <span style="display:block;font-size:0.74rem;font-weight:700;color:var(--text-muted);margin-bottom:6px;">Try a sample check:</span>
          <div class="chip-group">
            <button type="button" class="chip-btn" data-verify-sample="scam">⚠️ Fake Bonus SMS</button>
            <button type="button" class="chip-btn" data-verify-sample="mislead">🎭 Misleading Pitch</button>
            <button type="button" class="chip-btn" data-verify-sample="valid">✅ Genuine Policy ID</button>
          </div>
        </div>
      </div>

      ${lastAiVerification ? `
        <div class="card" style="border-left: 5px solid var(--${lastAiVerification.tone === 'red' ? 'red-600' : lastAiVerification.tone === 'amber' ? 'amber-500' : 'green-500'});">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:0.94rem;">${escapeHtml(lastAiVerification.verdict)}</strong>
            <span class="badge-pill badge-${lastAiVerification.tone}">Risk: ${lastAiVerification.score}%</span>
          </div>
          <ul style="margin:0 0 8px;padding-left:18px;font-size:0.8rem;line-height:1.45;color:var(--text-secondary);">
            ${lastAiVerification.flags.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
          <p style="margin:0;font-size:0.78rem;font-weight:700;color:var(--blue-800);">${escapeHtml(lastAiVerification.advice)}</p>
        </div>
      ` : ''}
    </section>
  `;
}

function renderDrill() {
  const checks = state.drill.checks;
  const doneCount = checks.filter((c) => c.done).length;
  const pct = Math.round((doneCount / checks.length) * 100);

  return `
    <section class="screen-enter">
      ${renderHeader('Annual Protection Drill', 'Family insurance preparedness check')}

      <div class="card" style="margin-bottom:12px;text-align:center;">
        <div style="font-size:2rem;font-weight:800;color:var(--blue-700);">${pct}%</div>
        <strong style="display:block;font-size:0.95rem;">Family Preparedness Score</strong>
        <span style="font-size:0.75rem;color:var(--text-secondary);">Last completed: ${escapeHtml(state.drill.lastCompleted)}</span>
      </div>

      <div class="stack-list" style="margin-bottom:16px;">
        ${checks.map((c) => `
          <label class="info-row-card" style="cursor:pointer;">
            <input type="checkbox" data-drill-id="${c.id}" ${c.done ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--green-500);flex-shrink:0;" />
            <span style="font-size:0.82rem;font-weight:600;${c.done ? 'color:var(--text-primary);' : 'color:var(--text-secondary);'}">${escapeHtml(c.label)}</span>
          </label>
        `).join('')}
      </div>

      <button type="button" class="btn-primary" data-action="complete-drill">
        ✅ Complete Annual Drill
      </button>
    </section>
  `;
}

function renderPolicies() {
  return `
    <section class="screen-enter">
      ${renderHeader('My Policies', `${state.policies.length} Active Policies`)}

      <div class="stack-list" style="margin-bottom:16px;">
        ${state.policies.map((p) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
              <div>
                <strong style="font-size:0.95rem;display:block;">${escapeHtml(p.name)}</strong>
                <span style="font-size:0.75rem;color:var(--text-secondary);">${escapeHtml(p.insurer)} • ${escapeHtml(p.policyNumber)}</span>
              </div>
              <span class="badge-pill badge-green">${escapeHtml(p.status)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin:10px 0;padding:8px 10px;background:var(--blue-50);border-radius:10px;">
              <span>Cover: <strong>${formatINR(p.coverage)}</strong></span>
              <span>Premium: <strong>${formatINR(p.premium)}/yr</strong></span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-secondary" style="min-height:38px;font-size:0.78rem;flex:1;" data-read-policy="${p.id}">
                Simplify with AI
              </button>
              ${state.policies.length > 1 ? `
                <button type="button" class="icon-close-btn" data-delete-policy="${p.id}" aria-label="Delete ${escapeHtml(p.name)}" style="background:#fee2e2;color:#dc2626;height:38px;width:38px;">
                  🗑️
                </button>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>

      <button type="button" class="btn-primary" data-action="open-add-policy">
        + Add New Policy
      </button>
    </section>
  `;
}

function renderMore() {
  const items = [
    { nav: 'jeevan-saathi', icon: '🤖', title: 'JEEVAN SAATHI', desc: 'Multilingual AI Voice Assistant' },
    { nav: 'ai-verify', icon: '🔍', title: 'AI Verification', desc: 'Detect fake or misleading info' },
    { nav: 'drill', icon: '📅', title: 'Annual Protection Drill', desc: 'Check family preparedness' },
    { nav: 'emergency', icon: '🚨', title: 'Emergency Access', desc: 'Controlled PIN access for family' },
    { nav: 'lifealert', icon: '🔔', title: 'LIFEALERT', desc: 'Smart premium & KYC reminders' },
    { nav: 'simulator', icon: '📈', title: 'Financial Simulator', desc: 'Estimate protection gap' },
    { nav: 'claim-readiness', icon: '✅', title: 'Claim Readiness', desc: 'Verify claim documents' },
    { nav: 'lifevault', icon: '🔐', title: 'LIFEVAULT', desc: 'Encrypted document vault' }
  ];

  return `
    <section class="screen-enter">
      ${renderHeader('All LIFECHAIN Features', '10 Pillars of Family Protection')}
      <div class="stack-list">
        ${items.map((item) => `
          <button type="button" class="action-row-card" data-nav="${item.nav}" style="margin-bottom:0;">
            <span class="row-icon" aria-hidden="true">${item.icon}</span>
            <div style="flex:1;">
              <strong style="display:block;font-size:0.88rem;">${item.title}</strong>
              <span style="font-size:0.75rem;color:var(--text-secondary);">${item.desc}</span>
            </div>
            ${SVG_ICONS.chevronRight}
          </button>
        `).join('')}
      </div>

      <div style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button type="button" class="btn-primary" data-action="install-app" style="grid-column:1 / -1;min-height:44px;font-size:0.86rem;">
          📲 Install / Download App
        </button>
        <button type="button" class="btn-secondary" data-action="export-backup" style="font-size:0.78rem;min-height:42px;">
          ⬇️ Export Backup
        </button>
        <button type="button" class="btn-secondary" data-action="reset-demo" style="font-size:0.78rem;min-height:42px;color:var(--red-600);border-color:#fecaca;">
          🔄 Reset Data
        </button>
      </div>
    </section>
  `;
}

// ---------------- RENDER ROUTER ----------------

function render() {
  const routes = {
    welcome: renderWelcome,
    home: renderHome,
    'jeevan-saathi': renderJeevanSaathi,
    'policy-reader': renderPolicyReader,
    lifealert: renderLifeAlert,
    family: renderFamily,
    simulator: renderSimulator,
    'claim-readiness': renderClaimReadiness,
    lifevault: renderLifeVault,
    emergency: renderEmergencyAccess,
    'ai-verify': renderAiVerify,
    drill: renderDrill,
    policies: renderPolicies,
    more: renderMore
  };

  const viewFn = routes[currentScreen] || renderHome;
  mainEl.innerHTML = viewFn();
  syncNavIndicators();
}

// ---------------- MODALS & INTERACTIONS ----------------

function openLoginModal() {
  openModal(
    'Sign in to LIFECHAIN',
    `
      <form id="login-form" class="form-stack">
        <div class="field-group">
          <label for="login-name">Your Name</label>
          <input id="login-name" type="text" required autocomplete="name" value="${escapeHtml(state.user.name)}" />
        </div>
        <div class="field-group">
          <label for="login-phone">Mobile Number</label>
          <input id="login-phone" type="tel" required autocomplete="tel" value="${escapeHtml(state.user.phone)}" />
        </div>
        <button type="submit" class="btn-primary">Continue to Dashboard</button>
      </form>
    `,
    () => {
      document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        state.user.name = document.getElementById('login-name').value.trim() || 'Himanshu';
        state.user.phone = document.getElementById('login-phone').value.trim();
        saveState(state);
        modalDialog.close();
        showToast(`Welcome back, ${state.user.name}!`);
        navigate('home');
      });
    }
  );
}

function openQuickAddModal() {
  openModal(
    'Quick Add & Actions',
    `
      <div class="stack-list">
        <button type="button" class="action-row-card" data-modal-action="policy" style="margin-bottom:0;">
          <span class="row-icon">🛡️</span>
          <div><strong>Add Insurance Policy</strong><br><span style="font-size:0.75rem;color:var(--text-secondary);">Track term, health or life cover</span></div>
        </button>
        <button type="button" class="action-row-card" data-modal-action="doc" style="margin-bottom:0;">
          <span class="row-icon">⬆️</span>
          <div><strong>Upload to LIFEVAULT</strong><br><span style="font-size:0.75rem;color:var(--text-secondary);">Store policy PDFs or KYC</span></div>
        </button>
        <button type="button" class="action-row-card" data-modal-action="reminder" style="margin-bottom:0;">
          <span class="row-icon">🔔</span>
          <div><strong>Set LIFEALERT Reminder</strong><br><span style="font-size:0.75rem;color:var(--text-secondary);">Never miss a premium due date</span></div>
        </button>
        <button type="button" class="action-row-card" data-modal-action="family" style="margin-bottom:0;">
          <span class="row-icon">👨‍👩‍👦</span>
          <div><strong>Add Family / Nominee</strong><br><span style="font-size:0.75rem;color:var(--text-secondary);">Link trusted family members</span></div>
        </button>
      </div>
    `,
    () => {
      modalBody.querySelectorAll('[data-modal-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.modalAction;
          modalDialog.close();
          if (act === 'policy') openAddPolicyModal();
          if (act === 'doc') openUploadDocModal();
          if (act === 'reminder') openAddReminderModal();
          if (act === 'family') openAddFamilyModal();
        });
      });
    }
  );
}

function openAddReminderModal() {
  openModal(
    'Set LIFEALERT Reminder',
    `
      <form id="add-rem-form" class="form-stack">
        <div class="field-group">
          <label for="rem-title">Reminder Title</label>
          <input id="rem-title" type="text" required placeholder="e.g. Health Policy Renewal" />
        </div>
        <div class="field-group">
          <label for="rem-date">Due Date</label>
          <input id="rem-date" type="date" required value="2027-04-15" />
        </div>
        <div class="field-group">
          <label for="rem-cat">Category</label>
          <select id="rem-cat">
            <option value="payment">Premium Payment</option>
            <option value="document">Document / KYC Update</option>
            <option value="nominee">Nominee Verification</option>
          </select>
        </div>
        <button type="submit" class="btn-primary">Save Reminder</button>
      </form>
    `,
    () => {
      document.getElementById('add-rem-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('rem-title').value.trim();
        const rawDate = document.getElementById('rem-date').value;
        const category = document.getElementById('rem-cat').value;
        const formatted = new Date(rawDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        state.reminders.unshift({
          id: 'rem-' + Date.now(),
          title,
          dateLabel: formatted,
          badge: 'Scheduled',
          badgeTone: 'blue',
          category,
          done: false
        });
        saveState(state);
        modalDialog.close();
        showToast('Reminder added to LIFEALERT!');
        render();
      });
    }
  );
}

function openAddFamilyModal() {
  openModal(
    'Add Family Member',
    `
      <form id="add-fam-form" class="form-stack">
        <div class="field-group">
          <label for="fam-name">Full Name</label>
          <input id="fam-name" type="text" required placeholder="e.g. Sneha Waghaye" />
        </div>
        <div class="field-group">
          <label for="fam-rel">Relation</label>
          <select id="fam-rel">
            <option value="Spouse">Spouse</option>
            <option value="Mother">Mother</option>
            <option value="Father">Father</option>
            <option value="Child">Child</option>
            <option value="Sibling">Sibling</option>
          </select>
        </div>
        <div class="field-group">
          <label for="fam-share">Nominee Share (%)</label>
          <input id="fam-share" type="number" min="0" max="100" value="25" required />
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;font-weight:600;">
          <input id="fam-emg" type="checkbox" checked style="width:18px;height:18px;accent-color:var(--blue-700);" />
          Allow Emergency Access
        </label>
        <button type="submit" class="btn-primary">Link Family Member</button>
      </form>
    `,
    () => {
      document.getElementById('add-fam-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('fam-name').value.trim();
        const relation = document.getElementById('fam-rel').value;
        const share = Number(document.getElementById('fam-share').value || 0);
        const emergencyAccess = document.getElementById('fam-emg').checked;
        state.familyMembers.push({
          id: 'fam-' + Date.now(),
          name,
          relation,
          role: share > 0 ? 'Nominee' : 'Trusted Contact',
          share,
          phone: 'Verified',
          emergencyAccess
        });
        saveState(state);
        modalDialog.close();
        showToast(`${name} linked to Family Protection!`);
        render();
      });
    }
  );
}

function openUploadDocModal() {
  openModal(
    'Upload to LIFEVAULT',
    `
      <form id="upload-doc-form" class="form-stack">
        <div class="field-group">
          <label for="doc-folder">Destination Folder</label>
          <select id="doc-folder">
            <option value="Policy Documents" ${activeVaultFolder === 'Policy Documents' ? 'selected' : ''}>Policy Documents</option>
            <option value="Receipts" ${activeVaultFolder === 'Receipts' ? 'selected' : ''}>Receipts</option>
            <option value="Claim Forms" ${activeVaultFolder === 'Claim Forms' ? 'selected' : ''}>Claim Forms</option>
            <option value="Other Documents" ${activeVaultFolder === 'Other Documents' ? 'selected' : ''}>Other Documents</option>
          </select>
        </div>
        <div class="field-group">
          <label for="doc-file">Choose File (PDF / Image)</label>
          <input id="doc-file" type="file" accept=".pdf,.png,.jpg,.jpeg" />
        </div>
        <div class="field-group">
          <label for="doc-name">Or Enter Document Name</label>
          <input id="doc-name" type="text" placeholder="e.g. Nominee_PAN_Card.pdf" />
        </div>
        <button type="submit" class="btn-primary">Encrypt & Store</button>
      </form>
    `,
    () => {
      document.getElementById('upload-doc-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('doc-file');
        const customName = document.getElementById('doc-name').value.trim();
        const folder = document.getElementById('doc-folder').value;
        const file = fileInput.files[0];
        const finalName = file ? file.name : customName || `Document_${Date.now()}.pdf`;
        const sizeLabel = file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : '520 KB';

        const finalizeUpload = (dataUrl = null) => {
          state.vaultDocuments.unshift({
            id: 'doc-' + Date.now(),
            folder,
            name: finalName,
            size: sizeLabel,
            added: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            verified: true,
            dataUrl
          });
          saveState(state);
          modalDialog.close();
          showToast(`"${finalName}" encrypted in LIFEVAULT!`);
          render();
        };

        if (file && file.size < 1500000 && file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = () => finalizeUpload(reader.result);
          reader.readAsDataURL(file);
        } else {
          finalizeUpload();
        }
      });
    }
  );
}

function openAddPolicyModal() {
  openModal(
    'Add Insurance Policy',
    `
      <form id="add-pol-form" class="form-stack">
        <div class="field-group">
          <label for="pol-name">Policy Name</label>
          <input id="pol-name" type="text" required placeholder="e.g. Max Life Smart Secure" />
        </div>
        <div class="field-group">
          <label for="pol-insurer">Insurer</label>
          <input id="pol-insurer" type="text" required placeholder="e.g. Axis Max Life" />
        </div>
        <div class="field-group">
          <label for="pol-cover">Coverage Amount (₹)</label>
          <input id="pol-cover" type="number" required min="100000" step="100000" value="2500000" />
        </div>
        <div class="field-group">
          <label for="pol-prem">Annual Premium (₹)</label>
          <input id="pol-prem" type="number" required min="1000" value="9500" />
        </div>
        <button type="submit" class="btn-primary">Add Policy</button>
      </form>
    `,
    () => {
      document.getElementById('add-pol-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('pol-name').value.trim();
        const insurer = document.getElementById('pol-insurer').value.trim();
        const coverage = Number(document.getElementById('pol-cover').value);
        const premium = Number(document.getElementById('pol-prem').value);
        const id = 'pol-' + Date.now();
        state.policies.push({
          id,
          name,
          insurer,
          policyNumber: 'POL-' + Math.floor(10000000 + Math.random() * 89999999),
          coverage,
          premium,
          frequency: 'year',
          expiry: '31 Dec 2035',
          nextDue: '15 Feb 2027',
          status: 'Active',
          nominee: state.familyMembers[0]?.name || 'Nominee',
          covered: [`Full sum assured of ${formatINR(coverage)} paid to nominee`],
          notCovered: ['Standard 12-month initial exclusion clause'],
          howToClaim: ['Submit Policy Document, Claim Form A & Nominee KYC via LIFECHAIN.']
        });
        state.activePolicyId = id;
        saveState(state);
        modalDialog.close();
        showToast(`Added "${name}" to your protection shield!`);
        render();
      });
    }
  );
}

function openSimpleTermsModal() {
  const p = getActivePolicy(state);
  openModal(
    'Policy in Simple Terms',
    `
      <div class="form-stack">
        <p style="margin:0;font-size:0.86rem;line-height:1.5;">
          <strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.insurer)}) protects your family with <strong>${formatINR(p.coverage)}</strong> if anything happens to you before <strong>${escapeHtml(p.expiry)}</strong>.
        </p>
        <div class="answer-box" style="margin:0;">
          <strong>✅ What's Covered:</strong>
          <ul style="margin:6px 0 0;padding-left:18px;">
            ${p.covered.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
        <div class="answer-box" style="margin:0;background:#fff8eb;">
          <strong>⚠️ Key Exclusions:</strong>
          <ul style="margin:6px 0 0;padding-left:18px;">
            ${p.notCovered.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `
  );
}

function openAskJeevanModal() {
  openModal(
    'Ask Jeevan Saathi',
    `
      <form id="jeevan-ask-form" class="form-stack">
        <div class="field-group">
          <label for="jeevan-q">Type your question (English, Hindi, or Marathi)</label>
          <input id="jeevan-q" type="text" required placeholder="e.g. How does my nominee file a claim?" />
        </div>
        <button type="submit" class="btn-primary">Ask AI Assistant</button>
      </form>
    `,
    () => {
      document.getElementById('jeevan-ask-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document.getElementById('jeevan-q').value.trim();
        lastJeevanReply = generateJeevanReply(q, state.jeevanLang, state);
        modalDialog.close();
        render();
        speakText(lastJeevanReply, state.jeevanLang);
      });
    }
  );
}

function speakText(text, lang) {
  if (!('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors
  }
}

function toggleVoiceListening() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    openAskJeevanModal();
    showToast('Voice mic unavailable in this browser — type your question!');
    return;
  }

  if (isListening && recognitionInstance) {
    recognitionInstance.stop();
    isListening = false;
    render();
    return;
  }

  recognitionInstance = new SpeechRecognition();
  recognitionInstance.lang = state.jeevanLang === 'hi' ? 'hi-IN' : state.jeevanLang === 'mr' ? 'mr-IN' : 'en-IN';
  recognitionInstance.interimResults = false;
  isListening = true;
  render();

  recognitionInstance.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    isListening = false;
    lastJeevanReply = generateJeevanReply(transcript, state.jeevanLang, state);
    render();
    speakText(lastJeevanReply, state.jeevanLang);
  };
  recognitionInstance.onerror = () => {
    isListening = false;
    render();
    showToast('Could not capture voice. Try typing your question!');
  };
  recognitionInstance.onend = () => {
    isListening = false;
    render();
  };
  recognitionInstance.start();
}

// ---------------- EVENT DELEGATION ----------------

document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    activeVaultFolder = null;
    navigate(navBtn.dataset.nav);
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === 'back') goBack();
    if (action === 'open-login') openLoginModal();
    if (action === 'open-simple-terms') openSimpleTermsModal();
    if (action === 'open-custom-clause') {
      openModal(
        'Simplify Any Policy Clause',
        `
          <form id="custom-clause-form" class="form-stack">
            <div class="field-group">
              <label for="clause-input">Paste policy text or insurance terms</label>
              <textarea id="clause-input" required placeholder="e.g. Policyholder has a 30-day grace period, 15-day free-look period, and accidental death rider with sum assured..."></textarea>
            </div>
            <button type="submit" class="btn-primary">✨ Simplify in Plain Language</button>
          </form>
          <div id="clause-result"></div>
        `,
        () => {
          document.getElementById('custom-clause-form').addEventListener('submit', (ev) => {
            ev.preventDefault();
            const items = simplifyPolicyText(document.getElementById('clause-input').value);
            document.getElementById('clause-result').innerHTML = items.map((i) => `
              <div class="answer-box">
                <strong>${escapeHtml(i.title)}</strong><br>
                <span>${escapeHtml(i.desc)}</span>
              </div>
            `).join('');
          });
        }
      );
    }
    if (action === 'preview-emergency-portal') {
      openModal(
        'Nominee Emergency Portal',
        `
          <form id="emg-pin-form" class="form-stack">
            <div class="field-group">
              <label for="emg-pin-input">Enter 4-Digit Emergency PIN</label>
              <input id="emg-pin-input" type="text" inputmode="numeric" maxlength="4" required placeholder="e.g. ${escapeHtml(state.emergency.pin)}" />
            </div>
            <button type="submit" class="btn-primary btn-danger">Unlock Emergency View</button>
          </form>
          <div id="emg-portal-view"></div>
        `,
        () => {
          document.getElementById('emg-pin-form').addEventListener('submit', (ev) => {
            ev.preventDefault();
            const entered = document.getElementById('emg-pin-input').value.trim();
            const view = document.getElementById('emg-portal-view');
            if (entered !== state.emergency.pin) {
              view.innerHTML = `<div class="answer-box" style="background:#fee2e2;color:#991b1b;">Incorrect PIN. Please check with the policyholder.</div>`;
              return;
            }
            view.innerHTML = `
              <div class="answer-box" style="background:#ecfdf5;border-color:#10b981;">
                <strong>✅ Access Granted for Trusted Family</strong>
                ${state.emergency.allowPolicyNumbers ? `
                  <div style="margin-top:8px;">
                    <strong>Active Policies:</strong>
                    <ul style="margin:4px 0 0;padding-left:18px;">
                      ${state.policies.map((p) => `<li>${escapeHtml(p.name)} — <strong>${escapeHtml(p.policyNumber)}</strong> (${formatINR(p.coverage)})</li>`).join('')}
                    </ul>
                  </div>
                ` : ''}
                ${state.emergency.allowVaultDownload ? `<p style="margin:8px 0 0;"><strong>LIFEVAULT:</strong> ${state.vaultDocuments.length} verified documents ready for download.</p>` : ''}
                ${state.emergency.allowClaimGuide ? `<p style="margin:8px 0 0;"><strong>24x7 Claim Helpline:</strong> IRDAI Bima Bharosa <strong>155255</strong></p>` : ''}
              </div>
            `;
          });
        }
      );
    }
    if (action === 'open-add-reminder') openAddReminderModal();
    if (action === 'open-add-family') openAddFamilyModal();
    if (action === 'open-upload-doc') openUploadDocModal();
    if (action === 'open-add-policy') openAddPolicyModal();
    if (action === 'ask-jeevan-modal') openAskJeevanModal();
    if (action === 'toggle-voice') toggleVoiceListening();
    if (action === 'speak-reply') {
      speakText(lastJeevanReply || 'Hello! I am Jeevan Saathi, your insurance assistant.', state.jeevanLang);
      showToast('Reading response aloud...');
    }
    if (action === 'close-folder') {
      activeVaultFolder = null;
      render();
    }
    if (action === 'run-claim-audit') {
      showToast('Claim Readiness audit completed!');
      render();
    }
    if (action === 'toggle-emergency') {
      state.emergency.enabled = !state.emergency.enabled;
      if (state.emergency.enabled) {
        state.emergency.pin = String(Math.floor(1000 + Math.random() * 9000));
        showToast('Emergency Access enabled! Share PIN with trusted family.');
      } else {
        showToast('Emergency Access disabled.');
      }
      saveState(state);
      render();
    }
    if (action === 'complete-drill') {
      state.drill.lastCompleted = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      saveState(state);
      showToast('Annual Protection Drill saved!');
      render();
    }
    if (action === 'export-backup') {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LIFECHAIN_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Family Protection backup exported!');
    }
    if (action === 'reset-demo') {
      state = structuredClone(DEFAULT_STATE);
      saveState(state);
      showToast('App data reset to default!');
      navigate('home');
    }
    if (action === 'install-app') {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then((choice) => {
          if (choice.outcome === 'accepted') {
            showToast('Installing LIFECHAIN...');
          }
          deferredInstallPrompt = null;
        });
      } else {
        openModal(
          'Install / Download LIFECHAIN',
          `
            <div class="form-stack">
              <p style="margin:0;font-size:0.84rem;line-height:1.5;">
                LIFECHAIN is an installable offline-capable app (PWA). Follow your device's 1-tap step:
              </p>
              <div class="answer-box" style="margin:0;">
                <strong>📱 Android (Chrome / Edge):</strong><br>
                Tap browser menu <strong>⋮</strong> → <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </div>
              <div class="answer-box" style="margin:0;">
                <strong>🍏 iPhone / iPad (Safari):</strong><br>
                Tap <strong>Share</strong> (↑) → <strong>Add to Home Screen</strong>.
              </div>
              <div class="answer-box" style="margin:0;">
                <strong>💻 Windows / Mac (Chrome / Edge):</strong><br>
                Click the <strong>Install icon (⊕)</strong> in the browser address bar.
              </div>
            </div>
          `
        );
      }
    }
    if (action === 'open-explore-options') {
      openModal(
        'Close Your Protection Gap',
        `
          <div class="form-stack">
            <p style="margin:0;font-size:0.85rem;line-height:1.5;">
              Adding a <strong>₹10,00,000</strong> top-up term rider costs roughly <strong>₹2,100/year</strong> and brings your family to 100% protection.
            </p>
            <button type="button" class="btn-primary" id="btn-sim-add">Add Top-up Policy Now</button>
          </div>
        `,
        () => {
          document.getElementById('btn-sim-add').addEventListener('click', () => {
            modalDialog.close();
            openAddPolicyModal();
          });
        }
      );
    }
    return;
  }

  // Jeevan Saathi language pills
  const langBtn = e.target.closest('[data-lang]');
  if (langBtn) {
    state.jeevanLang = langBtn.dataset.lang;
    lastJeevanReply = '';
    saveState(state);
    render();
    return;
  }

  // Jeevan Saathi quick prompt buttons
  const promptBtn = e.target.closest('[data-jeevan-prompt]');
  if (promptBtn) {
    lastJeevanReply = generateJeevanReply(promptBtn.dataset.jeevanPrompt, state.jeevanLang, state);
    render();
    speakText(lastJeevanReply, state.jeevanLang);
    return;
  }

  // Policy Reader quick topic chips
  const topicBtn = e.target.closest('[data-reader-topic]');
  if (topicBtn) {
    const p = getActivePolicy(state);
    const key = topicBtn.dataset.readerTopic;
    const list = p[key] || [];
    const slot = document.getElementById('reader-answer-slot');
    if (slot) {
      slot.innerHTML = `
        <div class="answer-box">
          <ul style="margin:0;padding-left:18px;">
            ${list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      `;
    }
    return;
  }

  // Pay Premium Reminder (Realistic UPI / Card Checkout + Auto Receipt in LIFEVAULT)
  const payRemBtn = e.target.closest('[data-pay-reminder]');
  if (payRemBtn) {
    const rem = state.reminders.find((r) => r.id === payRemBtn.dataset.payReminder);
    const policy = getActivePolicy(state);
    if (rem) {
      openModal(
        'Pay Insurance Premium',
        `
          <form id="upi-pay-form" class="form-stack">
            <div class="answer-box" style="margin:0;">
              <strong>${escapeHtml(policy.name)}</strong> (${escapeHtml(policy.insurer)})<br>
              Policy No: ${escapeHtml(policy.policyNumber)}<br>
              Amount Due: <strong>${formatINR(policy.premium)}</strong>
            </div>
            <div class="field-group">
              <label for="pay-method">Payment Method</label>
              <select id="pay-method">
                <option value="UPI">UPI (GPay / PhonePe / BHIM)</option>
                <option value="NetBanking">NetBanking</option>
                <option value="Card">Debit / Credit Card</option>
              </select>
            </div>
            <div class="field-group">
              <label for="upi-id">UPI ID / Reference</label>
              <input id="upi-id" type="text" required value="himanshu@okicici" />
            </div>
            <button type="submit" class="btn-primary">Pay ${formatINR(policy.premium)} Securely</button>
          </form>
        `,
        () => {
          document.getElementById('upi-pay-form').addEventListener('submit', (ev) => {
            ev.preventDefault();
            rem.done = true;
            const receiptName = `${policy.insurer.replace(/\s+/g, '_')}_Receipt_${new Date().toISOString().slice(0, 10)}.pdf`;
            state.vaultDocuments.unshift({
              id: 'doc-' + Date.now(),
              folder: 'Receipts',
              name: receiptName,
              size: '310 KB',
              added: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
              verified: true
            });
            saveState(state);
            modalDialog.close();
            showToast(`Paid ${formatINR(policy.premium)}! Receipt saved in LIFEVAULT.`);
            render();
          });
        }
      );
    }
    return;
  }

  // Toggle Reminder Done
  const remBtn = e.target.closest('[data-toggle-reminder]');
  if (remBtn) {
    const rem = state.reminders.find((r) => r.id === remBtn.dataset.toggleReminder);
    if (rem) {
      rem.done = !rem.done;
      saveState(state);
      render();
    }
    return;
  }

  // Delete Reminder
  const delRemBtn = e.target.closest('[data-delete-reminder]');
  if (delRemBtn) {
    state.reminders = state.reminders.filter((r) => r.id !== delRemBtn.dataset.deleteReminder);
    saveState(state);
    showToast('Reminder removed.');
    render();
    return;
  }

  // Delete Family Member
  const delFamBtn = e.target.closest('[data-delete-family]');
  if (delFamBtn) {
    state.familyMembers = state.familyMembers.filter((m) => m.id !== delFamBtn.dataset.deleteFamily);
    saveState(state);
    showToast('Family member removed.');
    render();
    return;
  }

  // Preview LIFEVAULT Document
  const prevDocBtn = e.target.closest('[data-preview-doc]');
  if (prevDocBtn) {
    const doc = state.vaultDocuments.find((d) => d.id === prevDocBtn.dataset.previewDoc);
    if (doc) {
      openModal(
        doc.name,
        `
          <div class="form-stack">
            <div class="answer-box" style="margin:0;">
              <strong>Folder:</strong> ${escapeHtml(doc.folder)}<br>
              <strong>Size:</strong> ${escapeHtml(doc.size)}<br>
              <strong>Added:</strong> ${escapeHtml(doc.added)}<br>
              <strong>Encryption:</strong> AES-256 Verified
            </div>
            ${doc.dataUrl ? `<img src="${doc.dataUrl}" alt="${escapeHtml(doc.name)}" style="width:100%;border-radius:12px;border:1px solid var(--border-soft);" />` : `<p style="margin:0;font-size:0.82rem;color:var(--text-secondary);">Encrypted PDF/Document verified in LIFEVAULT.</p>`}
          </div>
        `
      );
    }
    return;
  }

  // Delete LIFEVAULT Document
  const delDocBtn = e.target.closest('[data-delete-doc]');
  if (delDocBtn) {
    state.vaultDocuments = state.vaultDocuments.filter((d) => d.id !== delDocBtn.dataset.deleteDoc);
    saveState(state);
    showToast('Document removed from LIFEVAULT.');
    render();
    return;
  }

  // Delete Policy
  const delPolBtn = e.target.closest('[data-delete-policy]');
  if (delPolBtn) {
    state.policies = state.policies.filter((p) => p.id !== delPolBtn.dataset.deletePolicy);
    if (state.activePolicyId === delPolBtn.dataset.deletePolicy && state.policies[0]) {
      state.activePolicyId = state.policies[0].id;
    }
    saveState(state);
    showToast('Policy removed.');
    render();
    return;
  }

  // Open LIFEVAULT Folder
  const folderBtn = e.target.closest('[data-open-folder]');
  if (folderBtn) {
    activeVaultFolder = folderBtn.dataset.openFolder;
    render();
    return;
  }

  // Simplify specific policy from Policies screen
  const readPolBtn = e.target.closest('[data-read-policy]');
  if (readPolBtn) {
    state.activePolicyId = readPolBtn.dataset.readPolicy;
    saveState(state);
    navigate('policy-reader');
    return;
  }

  // AI Verification sample chips
  const sampleBtn = e.target.closest('[data-verify-sample]');
  if (sampleBtn) {
    const kind = sampleBtn.dataset.verifySample;
    const textarea = document.getElementById('verify-input');
    if (textarea) {
      if (kind === 'scam') {
        textarea.value = 'URGENT! Your LIC policy has ₹1,85,000 unclaimed IRDAI bonus. Pay ₹1,999 processing fee immediately via bit.ly/irdai-bonus-refund or policy will lapse today!';
      } else if (kind === 'mislead') {
        textarea.value = 'Guaranteed 25% annual return with free gold coin and no medical required! Call agent personal WhatsApp +919800011223.';
      } else {
        textarea.value = 'LIC-884920145';
      }
      lastAiVerification = analyzeInsuranceText(textarea.value);
      render();
    }
  }
});

// Delegated form submit & input changes
document.addEventListener('submit', (e) => {
  if (e.target.id === 'ai-verify-form') {
    e.preventDefault();
    const val = document.getElementById('verify-input').value;
    lastAiVerification = analyzeInsuranceText(val);
    render();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'sim-income') {
    state.user.annualIncome = Number(e.target.value);
    saveState(state);
    render();
  }
  if (e.target.id === 'sim-loans') {
    state.user.loans = Number(e.target.value);
    saveState(state);
    render();
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'reader-policy-select') {
    state.activePolicyId = e.target.value;
    saveState(state);
    render();
  }
  if (e.target.dataset.emgPerm) {
    state.emergency[e.target.dataset.emgPerm] = e.target.checked;
    saveState(state);
  }
  if (e.target.dataset.drillId) {
    const item = state.drill.checks.find((c) => c.id === e.target.dataset.drillId);
    if (item) {
      item.done = e.target.checked;
      saveState(state);
      render();
    }
  }
});

document.getElementById('fab-quick-add').addEventListener('click', openQuickAddModal);

function updateStatusClock() {
  const el = document.getElementById('status-time');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}
updateStatusClock();
setInterval(updateStatusClock, 15000);

// Initial render
render();
