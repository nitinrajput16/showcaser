/* ========================================
   SHOWCASER - Shared Application Logic
   ======================================== */

const App = (() => {
  'use strict';

  // ---- API Helper ----
  // Automatically attaches Authorization header when user is logged in.
  // Auth module is loaded after app.js, so we access it lazily.
  function getAuthHeaders() {
    try { return (typeof Auth !== 'undefined') ? Auth.authHeaders() : {}; } catch { return {}; }
  }

  const api = {
    async get(url) {
      try {
        const res = await fetch(url, { headers: getAuthHeaders() });
        if (res.status === 401) { try { Auth.logout(); } catch {} return; }
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || `HTTP ${res.status}`);
        }
        return res.json();
      } catch (error) {
        console.error(`API GET ${url}:`, error);
        throw error;
      }
    },

    async post(url, data) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
          body: JSON.stringify(data)
        });
        if (res.status === 401) {
          sessionStorage.setItem('sc_return', window.location.pathname);
          window.location.replace('/login');
          return;
        }
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || `HTTP ${res.status}`);
        }
        return res.json();
      } catch (error) {
        console.error(`API POST ${url}:`, error);
        throw error;
      }
    },

    async patch(url) {
      try {
        const res = await fetch(url, { method: 'PATCH', headers: getAuthHeaders() });
        if (res.status === 401) {
          sessionStorage.setItem('sc_return', window.location.pathname);
          window.location.replace('/login');
          return;
        }
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || `HTTP ${res.status}`);
        }
        return res.json();
      } catch (error) {
        console.error(`API PATCH ${url}:`, error);
        throw error;
      }
    }
  };

  // ---- Toast Notifications ----
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      info: 'fas fa-info-circle'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="toast-icon ${icons[type] || icons.info}"></i>
      <span class="toast-message">${escapeHtml(message)}</span>
      <button class="toast-close" aria-label="Close"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => removeToast(toast));

    setTimeout(() => removeToast(toast), 4000);
  }

  function removeToast(toast) {
    if (toast.classList.contains('removing')) return;
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }

  // ---- HTML Escaping ----
  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Preview Renderer ----
  function renderPreview(container, { html = '', css = '', js = '' } = {}, isBackground = false) {
    if (!container) return;

    if (isBackground) {
      container.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'width:100%;min-height:200px;border:none;display:block;';
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('sandbox', 'allow-scripts');

      // CSS-only backgrounds have raw property declarations (no selector).
      // Wrap them in html,body {} and keep @-rules (like @keyframes) at top level.
      let finalCss;
      if (!html.trim()) {
        const atRules = [];
        const props = css.replace(/@[\w-]+[^{]*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g,
          m => { atRules.push(m); return ''; }).trim();
        finalCss = (props
          ? `html, body { width:100%; height:100%; margin:0; padding:0; overflow:hidden; ${props} }\n`
          : '') + atRules.join('\n');
      } else {
        finalCss = css;
      }

      const bgContent = `<!DOCTYPE html>
<html>
<head>
<style>
*, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
html, body { width:100%; height:100%; overflow:hidden; background:#0d0d15; }
${finalCss}
</style>
</head>
<body>
${html}
<script>
try { ${js} } catch(e) { console.error(e); }
<\/script>
</body>
</html>`;

      iframe.srcdoc = bgContent;
      container.appendChild(iframe);
      return;
    }

    container.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width:100%;min-height:200px;border:none;display:block;background:#1a1a2e;';
    iframe.setAttribute('loading', 'lazy');
    iframe.setAttribute('sandbox', 'allow-scripts');

    const content = `<!DOCTYPE html>
<html>
<head>
<style>
*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
body {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: 24px;
  background: #1a1a2e;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #f0f0f5;
  overflow: auto;
}
${css}
</style>
</head>
<body>
${html}
<script>
try { ${js} } catch(e) { console.error(e); }
window.addEventListener('message', function(e) {
  if (e.data === '__getHeight__') {
    parent.postMessage({ __showcaserHeight: document.body.scrollHeight }, '*');
  }
});
<\/script>
</body>
</html>`;

    iframe.srcdoc = content;
    container.appendChild(iframe);

    // Auto-resize iframe after load
    // Note: sandbox="allow-scripts" gives the iframe an opaque origin,
    // so contentDocument access is blocked — we use postMessage instead.
    iframe.addEventListener('load', () => {
      try {
        iframe.contentWindow.postMessage('__getHeight__', '*');
      } catch (e) { /* sandboxed iframe, skip resize */ }
    });
    window.addEventListener('message', (e) => {
      if (e.data && e.data.__showcaserHeight && e.source === iframe.contentWindow) {
        iframe.style.height = Math.max(200, Math.min(e.data.__showcaserHeight + 10, 500)) + 'px';
      }
    }, { once: false });
  }

  // ---- Card Preview (thumbnail) ----
  function renderCardPreview(container, { html = '', css = '', js = '' } = {}, isBackground = false) {
    if (!container) return;
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width:100%;height:100%;border:none;pointer-events:none;background:#1a1a2e;';
    iframe.setAttribute('loading', 'lazy');
    iframe.setAttribute('sandbox', 'allow-scripts');

    let cardCss;
    if (isBackground && !html.trim()) {
      const atRules = [];
      const props = css.replace(/@[\w-]+[^{]*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g,
        m => { atRules.push(m); return ''; }).trim();
      cardCss = (props
        ? `html, body { width:100%; height:100%; margin:0; padding:0; overflow:hidden; ${props} }\n`
        : '') + atRules.join('\n');
    } else {
      const bodyStyle = isBackground
        ? 'margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#0d0d15;'
        : "display:flex;align-items:center;justify-content:center;min-height:100vh;padding:16px;background:#1a1a2e;font-family:'Inter',sans-serif;color:#f0f0f5;overflow:hidden;";
      cardCss = `html, body { ${bodyStyle} }\n${css}`;
    }

    const content = `<!DOCTYPE html><html><head><style>
*, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
${cardCss}
</style></head><body>${html}<script>try{${js}}catch(e){}<\/script></body></html>`;

    iframe.srcdoc = content;
    container.appendChild(iframe);
  }

  // ---- Build Showcase Card ----
  function createComponentCard(item) {
    const card = document.createElement('div');
    card.className = 'showcase-card';
    card.dataset.id = item._id;

    const tagsHtml = (item.tags || []).slice(0, 3).map(t =>
      `<span class="tag">${escapeHtml(t)}</span>`
    ).join('');

    card.innerHTML = `
      <div class="card-preview"></div>
      <span class="card-category">${escapeHtml(item.category)}</span>
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-description">${escapeHtml(item.description)}</p>
        <div class="card-meta">
          <div class="card-tags">${tagsHtml}</div>
          <div class="card-stats">
            <span><i class="fas fa-heart"></i> ${item.likes || 0}</span>
            <span><i class="fas fa-eye"></i> ${item.views || 0}</span>
          </div>
        </div>
      </div>
    `;

    const previewEl = card.querySelector('.card-preview');
    renderCardPreview(previewEl, { html: item.html, css: item.css, js: item.js });

    card.addEventListener('click', () => openComponentModal(item));

    return card;
  }

  function createBackgroundCard(item) {
    const card = document.createElement('div');
    card.className = 'showcase-card';
    card.dataset.id = item._id;

    const tagsHtml = (item.tags || []).slice(0, 3).map(t =>
      `<span class="tag">${escapeHtml(t)}</span>`
    ).join('');

    card.innerHTML = `
      <div class="bg-card-preview"></div>
      <span class="card-category">${escapeHtml(item.category)}</span>
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-description">${escapeHtml(item.description)}</p>
        <div class="card-meta">
          <div class="card-tags">${tagsHtml}</div>
          <div class="card-stats">
            <span><i class="fas fa-heart"></i> ${item.likes || 0}</span>
            <span><i class="fas fa-eye"></i> ${item.views || 0}</span>
          </div>
        </div>
      </div>
    `;

    const previewEl = card.querySelector('.bg-card-preview');
    renderCardPreview(previewEl, { html: item.html || '', css: item.css || '', js: item.js || '' }, true);

    card.addEventListener('click', () => openBackgroundModal(item));

    return card;
  }

  // ---- Modal Logic ----
  let currentModalItem = null;
  let currentModalType = null;

  function openComponentModal(item) {
    currentModalItem = item;
    currentModalType = 'component';
    const modal = document.getElementById('previewModal');
    if (!modal) return;

    document.getElementById('modalTitle').textContent = item.title;
    document.getElementById('modalAuthor').innerHTML = `<i class="fas fa-user"></i> ${escapeHtml(item.author || 'Anonymous')}`;
    document.getElementById('modalCategory').innerHTML = `<i class="fas fa-tag"></i> ${escapeHtml(item.category)}`;

    // Update like/save button state
    updateModalButtons(item);

    // Render preview
    const previewContainer = document.getElementById('modalPreview');
    renderPreview(previewContainer, { html: item.html, css: item.css, js: item.js });

    // Set code
    document.getElementById('modalHtml').textContent = item.html || '';
    document.getElementById('modalCss').textContent = item.css || '';
    const jsEl = document.getElementById('modalJs');
    if (jsEl) jsEl.textContent = item.js || '// No JavaScript';

    resetCodeTabs();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function openBackgroundModal(item) {
    currentModalItem = item;
    currentModalType = 'background';
    const modal = document.getElementById('previewModal');
    if (!modal) return;

    document.getElementById('modalTitle').textContent = item.title;
    document.getElementById('modalAuthor').innerHTML = `<i class="fas fa-user"></i> ${escapeHtml(item.author || 'Anonymous')}`;
    document.getElementById('modalCategory').innerHTML = `<i class="fas fa-tag"></i> ${escapeHtml(item.category)}`;

    // Update like/save button state
    updateModalButtons(item);

    // Render background preview
    const previewContainer = document.getElementById('modalPreview');
    renderPreview(previewContainer, { html: item.html || '', css: item.css || '', js: item.js || '' }, true);

    // Set code
    const htmlEl = document.getElementById('modalHtml');
    if (htmlEl) htmlEl.textContent = item.html || '';
    const cssEl = document.getElementById('modalCss');
    if (cssEl) cssEl.textContent = item.css || '';
    const jsEl = document.getElementById('modalJs');
    if (jsEl) jsEl.textContent = item.js || '// No JavaScript';

    resetCodeTabs();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function updateModalButtons(item) {
    const likeBtn = document.getElementById('modalLikeBtn');
    const saveBtn = document.getElementById('modalSaveBtn');
    if (likeBtn) {
      const liked = !!item.hasLiked;
      const likeCount = item.likes || 0;
      likeBtn.innerHTML = liked
        ? `<i class="fas fa-heart" style="color:var(--danger)"></i> ${likeCount}`
        : `<i class="far fa-heart"></i> ${likeCount}`;
      likeBtn.classList.toggle('btn-danger', liked);
    }
    if (saveBtn) {
      const saved = !!item.hasSaved;
      saveBtn.innerHTML = saved
        ? '<i class="fas fa-bookmark" style="color:var(--primary-light)"></i> Saved'
        : '<i class="far fa-bookmark"></i> Save';
    }
  }

  function closeModal() {
    const modal = document.getElementById('previewModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
    currentModalItem = null;
    currentModalType = null;
  }

  function resetCodeTabs() {
    document.querySelectorAll('.code-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.code-panel').forEach(panel => panel.classList.remove('active'));

    const firstBtn = document.querySelector('.code-tab-btn');
    const firstPanel = document.querySelector('.code-panel');
    if (firstBtn) firstBtn.classList.add('active');
    if (firstPanel) firstPanel.classList.add('active');
  }

  // ---- Copy to Clipboard ----
  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(ta);
        return true;
      } catch {
        document.body.removeChild(ta);
        return false;
      }
    }
  }

  // ---- Pagination ----
  function renderPagination(container, { page, pages, onPageChange }) {
    if (!container || pages <= 1) {
      if (container) container.innerHTML = '';
      return;
    }

    let html = '';

    html += `<button class="page-btn" ${page <= 1 ? 'disabled' : ''} data-page="${page - 1}">
      <i class="fas fa-chevron-left"></i>
    </button>`;

    const range = 2;
    const start = Math.max(1, page - range);
    const end = Math.min(pages, page + range);

    if (start > 1) {
      html += `<button class="page-btn" data-page="1">1</button>`;
      if (start > 2) html += `<span class="page-btn" style="border:none;cursor:default">...</span>`;
    }

    for (let i = start; i <= end; i++) {
      html += `<button class="page-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    if (end < pages) {
      if (end < pages - 1) html += `<span class="page-btn" style="border:none;cursor:default">...</span>`;
      html += `<button class="page-btn" data-page="${pages}">${pages}</button>`;
    }

    html += `<button class="page-btn" ${page >= pages ? 'disabled' : ''} data-page="${page + 1}">
      <i class="fas fa-chevron-right"></i>
    </button>`;

    container.innerHTML = html;

    container.querySelectorAll('.page-btn[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = parseInt(btn.dataset.page);
        if (p >= 1 && p <= pages) {
          onPageChange(p);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  // ---- Debounce ----
  function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  // ---- Init Common Listeners ----
  function initCommon() {
    // Mobile menu
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', () => {
        mobileNav.classList.toggle('active');
        const icon = menuBtn.querySelector('i');
        icon.className = mobileNav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
      });
    }

    // Modal close
    const modalClose = document.getElementById('modalClose');
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }

    const modalOverlay = document.getElementById('previewModal');
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Code tabs
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.code-tab-btn');
      if (tabBtn) {
        const tab = tabBtn.dataset.tab;
        const parent = tabBtn.closest('.code-tabs') || document;

        parent.querySelectorAll('.code-tab-btn').forEach(b => b.classList.remove('active'));
        parent.querySelectorAll('.code-panel').forEach(p => p.classList.remove('active'));

        tabBtn.classList.add('active');
        const panel = parent.querySelector(`[data-panel="${tab}"]`);
        if (panel) panel.classList.add('active');
      }
    });

    // Copy buttons
    document.addEventListener('click', async (e) => {
      const copyBtn = e.target.closest('.copy-btn');
      if (copyBtn && currentModalItem) {
        const type = copyBtn.dataset.copy;
        let text = '';
        if (type === 'html') text = currentModalItem.html || '';
        else if (type === 'css') text = currentModalItem.css || '';
        else if (type === 'js') text = currentModalItem.js || '';

        const success = await copyToClipboard(text);
        if (success) {
          copyBtn.classList.add('copied');
          copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
          showToast('Code copied to clipboard!', 'success');
          setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = `<i class="fas fa-copy"></i> Copy`;
          }, 2000);
        } else {
          showToast('Failed to copy code', 'error');
        }
      }
    });

    // Like button — toggle with auth guard
    const likeBtn = document.getElementById('modalLikeBtn');
    if (likeBtn) {
      likeBtn.addEventListener('click', async () => {
        if (!currentModalItem) return;
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) {
          sessionStorage.setItem('sc_return', window.location.pathname);
          showToast('Please sign in to like items', 'info');
          setTimeout(() => window.location.replace('/login'), 1200);
          return;
        }
        try {
          const endpoint = currentModalType === 'component'
            ? `/api/components/${currentModalItem._id}/like`
            : `/api/backgrounds/${currentModalItem._id}/like`;
          const result = await api.patch(endpoint);
          if (!result) return;
          currentModalItem.likes = result.data.likes;
          currentModalItem.hasLiked = result.data.hasLiked;
          updateModalButtons(currentModalItem);
          showToast(result.data.hasLiked ? 'Added to your likes!' : 'Removed from your likes', 'success');
        } catch (err) {
          showToast('Failed to update like', 'error');
        }
      });
    }

    // Save button — toggle with auth guard
    const saveBtn = document.getElementById('modalSaveBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        if (!currentModalItem) return;
        if (typeof Auth === 'undefined' || !Auth.isLoggedIn()) {
          sessionStorage.setItem('sc_return', window.location.pathname);
          showToast('Please sign in to save items', 'info');
          setTimeout(() => window.location.replace('/login'), 1200);
          return;
        }
        try {
          const endpoint = currentModalType === 'component'
            ? `/api/components/${currentModalItem._id}/save`
            : `/api/backgrounds/${currentModalItem._id}/save`;
          const result = await api.patch(endpoint);
          if (!result) return;
          currentModalItem.hasSaved = result.data.hasSaved;
          updateModalButtons(currentModalItem);
          showToast(result.data.hasSaved ? 'Saved to your dashboard!' : 'Removed from saved', 'success');
        } catch (err) {
          showToast('Failed to update save', 'error');
        }
      });
    }
  }

  // Init on DOM ready
  document.addEventListener('DOMContentLoaded', initCommon);

  return {
    api,
    showToast,
    escapeHtml,
    renderPreview,
    renderCardPreview,
    createComponentCard,
    createBackgroundCard,
    openComponentModal,
    openBackgroundModal,
    closeModal,
    renderPagination,
    debounce
  };
})();
