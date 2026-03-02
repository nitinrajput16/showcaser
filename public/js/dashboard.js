/* ========================================
   SHOWCASER - Dashboard Page Logic
   ======================================== */

document.addEventListener('DOMContentLoaded', async () => {
  'use strict';

  // ---- Mobile menu ----
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => mobileNav.classList.toggle('active'));
  }

  // ---- Sidebar navigation ----
  document.querySelectorAll('.sidebar-link[data-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-link').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
      btn.classList.add('active');
      const sec = document.getElementById(`section-${btn.dataset.section}`);
      if (sec) sec.classList.add('active');
    });
  });

  // ---- Section sub-tabs ----
  document.addEventListener('click', (e) => {
    const tab = e.target.closest('.sect-tab');
    if (!tab) return;
    const group = tab.closest('.dash-section');
    if (!group) return;
    group.querySelectorAll('.sect-tab').forEach(t => t.classList.remove('active'));
    group.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const pane = group.querySelector(`#${tab.dataset.tab}`);
    if (pane) pane.classList.add('active');
  });

  // ---- Load user data ----
  const token = Auth.getToken();
  if (!token) return;

  let userData = null;
  try {
    const res = await fetch('/api/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) { Auth.logout(); return; }
    const data = await res.json();
    userData = data.user;
  } catch (err) {
    App.showToast('Failed to load profile', 'error');
    return;
  }

  // ---- Populate sidebar ----
  const avatarEl = document.getElementById('sidebarAvatar');
  if (userData.avatar) {
    avatarEl.innerHTML = `<img src="${userData.avatar}" alt="${escapeHtml(userData.name)}">`;
  } else {
    avatarEl.textContent = userData.name.charAt(0).toUpperCase();
  }
  document.getElementById('sidebarName').textContent = userData.name;
  document.getElementById('sidebarEmail').textContent = userData.email;
  document.getElementById('sidebarBadge').textContent =
    userData.provider === 'google' ? 'Google Account' : 'Member';

  const savedC = userData.savedComponents || [];
  const savedB = userData.savedBackgrounds || [];
  const likedC = userData.likedComponents || [];
  const likedB = userData.likedBackgrounds || [];

  // ---- Stats ----
  document.getElementById('statLiked').textContent = likedC.length + likedB.length;
  document.getElementById('statSaved').textContent = savedC.length + savedB.length;
  document.getElementById('statComponents').textContent = savedC.length;
  document.getElementById('statBackgrounds').textContent = savedB.length;

  // ---- Build item card (compact list row) ----
  function buildItemCard(item, type) {
    const div = document.createElement('div');
    div.className = 'item-card';

    const thumb = document.createElement('div');
    thumb.className = 'item-thumb';

    if (type === 'component') {
      App.renderCardPreview(thumb, { html: item.html, css: item.css, js: item.js });
    } else {
      // Background thumbnail via Shadow DOM
      const host = document.createElement('div');
      host.style.cssText = 'width:100%;height:100%;';
      thumb.appendChild(host);
      const shadow = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = `.bg { ${item.css} width:100%;height:100%;min-height:48px; }`;
      const bg = document.createElement('div');
      bg.className = 'bg';
      shadow.appendChild(style);
      shadow.appendChild(bg);
    }

    const info = document.createElement('div');
    info.className = 'item-info';
    info.innerHTML = `
      <div class="item-title">${escapeHtml(item.title)}</div>
      <div class="item-meta">
        <span class="tag">${escapeHtml(item.category)}</span>
        <span><i class="fas fa-heart"></i> ${item.likes || 0}</span>
        <span style="margin-left:6px;"><i class="fas fa-eye"></i> ${item.views || 0}</span>
      </div>
    `;

    const actions = document.createElement('div');
    actions.className = 'item-actions';
    actions.innerHTML = `
      <button class="btn btn-outline btn-sm" title="Open preview">
        <i class="fas fa-eye"></i>
      </button>
    `;
    actions.querySelector('button').addEventListener('click', (e) => {
      e.stopPropagation();
      if (type === 'component') App.openComponentModal(item);
      else App.openBackgroundModal(item);
    });

    div.appendChild(thumb);
    div.appendChild(info);
    div.appendChild(actions);
    div.addEventListener('click', () => {
      if (type === 'component') App.openComponentModal(item);
      else App.openBackgroundModal(item);
    });
    return div;
  }

  function escapeHtml(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function renderList(container, items, type, emptyMsg) {
    container.innerHTML = '';
    if (!items || items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding:32px 0;">
          <i class="fas fa-${type === 'component' ? 'puzzle-piece' : 'palette'}"></i>
          <h3>${emptyMsg}</h3>
          <p><a href="/${type}s" style="color:var(--primary-light)">Browse ${type}s</a> to find something you like.</p>
        </div>`;
      return;
    }
    items.forEach(item => container.appendChild(buildItemCard(item, type)));
  }

  // ---- Populate sections ----
  renderList(document.getElementById('savedComponentsList'), savedC, 'component', 'No saved components yet');
  renderList(document.getElementById('savedBackgroundsList'), savedB, 'background', 'No saved backgrounds yet');
  renderList(document.getElementById('likedComponentsList'), likedC, 'component', 'No liked components yet');
  renderList(document.getElementById('likedBackgroundsList'), likedB, 'background', 'No liked backgrounds yet');

  // ---- Recent saved (overview) ----
  const recentAll = [
    ...savedC.map(i => ({ ...i, _type: 'component' })),
    ...savedB.map(i => ({ ...i, _type: 'background' }))
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentEl = document.getElementById('recentSaved');
  if (recentAll.length > 0) {
    recentEl.innerHTML = '';
    recentAll.forEach(item => recentEl.appendChild(buildItemCard(item, item._type)));
  }
});
