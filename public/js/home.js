/* ========================================
   SHOWCASER - Home Page Logic
   ======================================== */

document.addEventListener('DOMContentLoaded', async () => {
  'use strict';

  await Promise.all([
    loadFeaturedComponents(),
    loadFeaturedBackgrounds(),
    loadCategories(),
    loadStats()
  ]);

  async function loadFeaturedComponents() {
    const grid = document.getElementById('featuredComponents');
    if (!grid) return;

    try {
      const res = await App.api.get('/api/components?featured=true&limit=6');
      const items = res.data || [];

      if (items.length === 0) {
        // Show latest if no featured
        const latest = await App.api.get('/api/components?limit=6');
        renderComponentCards(grid, latest.data || []);
      } else {
        renderComponentCards(grid, items);
      }
    } catch (err) {
      grid.innerHTML = `<div class="empty-state"><i class="fas fa-puzzle-piece"></i><h3>No components yet</h3><p>Be the first to submit a component!</p></div>`;
    }
  }

  async function loadFeaturedBackgrounds() {
    const grid = document.getElementById('featuredBackgrounds');
    if (!grid) return;

    try {
      const res = await App.api.get('/api/backgrounds?featured=true&limit=6');
      const items = res.data || [];

      if (items.length === 0) {
        const latest = await App.api.get('/api/backgrounds?limit=6');
        renderBackgroundCards(grid, latest.data || []);
      } else {
        renderBackgroundCards(grid, items);
      }
    } catch (err) {
      grid.innerHTML = `<div class="empty-state"><i class="fas fa-palette"></i><h3>No backgrounds yet</h3><p>Be the first to submit a background!</p></div>`;
    }
  }

  function renderComponentCards(container, items) {
    container.innerHTML = '';
    if (items.length === 0) {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-puzzle-piece"></i><h3>No components yet</h3><p>Be the first to <a href="/submit" style="color:var(--primary-light)">submit a component</a>!</p></div>`;
      return;
    }
    items.forEach(item => {
      container.appendChild(App.createComponentCard(item));
    });
  }

  function renderBackgroundCards(container, items) {
    container.innerHTML = '';
    if (items.length === 0) {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-palette"></i><h3>No backgrounds yet</h3><p>Be the first to <a href="/submit" style="color:var(--primary-light)">submit a background</a>!</p></div>`;
      return;
    }
    items.forEach(item => {
      container.appendChild(App.createBackgroundCard(item));
    });
  }

  async function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;

    try {
      const res = await App.api.get('/api/categories');
      const cats = res.data || {};
      grid.innerHTML = '';

      (cats.components || []).forEach(cat => {
        const card = document.createElement('a');
        card.href = `/components?category=${cat.value}`;
        card.className = 'category-card';
        card.innerHTML = `
          <span class="category-icon">${cat.icon}</span>
          <span class="category-name">${App.escapeHtml(cat.label)}</span>
          <span class="category-type">Components</span>
        `;
        grid.appendChild(card);
      });

      (cats.backgrounds || []).forEach(cat => {
        const card = document.createElement('a');
        card.href = `/backgrounds?category=${cat.value}`;
        card.className = 'category-card';
        card.innerHTML = `
          <span class="category-icon">${cat.icon}</span>
          <span class="category-name">${App.escapeHtml(cat.label)}</span>
          <span class="category-type">Backgrounds</span>
        `;
        grid.appendChild(card);
      });
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }

  async function loadStats() {
    try {
      const [compRes, bgRes, usersRes] = await Promise.all([
        App.api.get('/api/components?limit=1'),
        App.api.get('/api/backgrounds?limit=1'),
        App.api.get('/api/users?limit=1')
      ]);

      const compTotal = compRes.pagination?.total || 0;
      const bgTotal = bgRes.pagination?.total || 0;
      const usersTotal = usersRes.pagination?.total || 0;

      animateNumber('totalComponents', compTotal);
      animateNumber('totalBackgrounds', bgTotal);
      animateNumber('totalContributors', usersTotal);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  }

  function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;

    if (target === 0) {
      el.textContent = '0';
      return;
    }

    let current = 0;
    const increment = Math.max(1, Math.ceil(target / 30));
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current;
    }, 30);
  }
});
