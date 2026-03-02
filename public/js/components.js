/* ========================================
   SHOWCASER - Components Page Logic
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const grid = document.getElementById('componentsGrid');
  const pagination = document.getElementById('pagination');
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortFilter = document.getElementById('sortFilter');
  const resultsCount = document.getElementById('resultsCount');

  let currentPage = 1;

  // Read initial category from URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('category')) {
    categoryFilter.value = urlParams.get('category');
  }

  // Load components
  async function loadComponents(page = 1) {
    currentPage = page;
    const category = categoryFilter.value;
    const sort = sortFilter.value;
    const search = searchInput.value.trim();

    let url = `/api/components?page=${page}&limit=12`;
    if (category !== 'all') url += `&category=${encodeURIComponent(category)}`;
    if (sort) url += `&sort=${sort}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;

    try {
      grid.innerHTML = `
        <div class="loading-skeleton">
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
          <div class="skeleton-card"></div>
        </div>
      `;

      const res = await App.api.get(url);
      const items = res.data || [];
      const pag = res.pagination || {};

      resultsCount.textContent = `Showing ${items.length} of ${pag.total || 0} components`;

      grid.innerHTML = '';
      if (items.length === 0) {
        grid.innerHTML = `
          <div class="empty-state">
            <i class="fas fa-search"></i>
            <h3>No components found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        `;
        if (pagination) pagination.innerHTML = '';
        return;
      }

      items.forEach(item => {
        grid.appendChild(App.createComponentCard(item));
      });

      App.renderPagination(pagination, {
        page: pag.page,
        pages: pag.pages,
        onPageChange: loadComponents
      });

    } catch (err) {
      grid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Failed to load components</h3>
          <p>${App.escapeHtml(err.message)}</p>
        </div>
      `;
    }
  }

  // Event listeners
  const debouncedSearch = App.debounce(() => loadComponents(1), 400);

  searchInput.addEventListener('input', debouncedSearch);
  categoryFilter.addEventListener('change', () => loadComponents(1));
  sortFilter.addEventListener('change', () => loadComponents(1));

  // Initial load
  loadComponents(1);
});
