/* ========================================
   SHOWCASER - Shared Auth Module
   Loaded on every page. Updates navbar,
   guards protected pages, exposes Auth API.
   ======================================== */

const Auth = (() => {
  'use strict';

  const TOKEN_KEY = 'sc_token';
  const USER_KEY  = 'sc_user';

  // Pages that REQUIRE login
  const PROTECTED = ['/submit', '/dashboard'];

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || null;
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function isLoggedIn() {
    return !!getToken();
  }

  function logout() {
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.replace('/login');
  }

  /**
   * Attach the Authorization header to every API call.
   * Wraps the global fetch — used in app.js api helpers.
   */
  function authHeaders() {
    const token = getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  /**
   * Guard: if current page is protected and user is not logged in,
   * save intended URL and redirect to /login.
   */
  function guardPage() {
    const path = window.location.pathname;
    if (PROTECTED.includes(path) && !isLoggedIn()) {
      sessionStorage.setItem('sc_return', path + window.location.search);
      window.location.replace('/login');
    }
  }

  /**
   * Update the navbar to show user-aware controls.
   * Called on every page load.
   */
  function updateNavbar() {
    const user = getUser();
    const loggedIn = isLoggedIn();

    // Inject auth section into nav if not already present
    const navLinks = document.querySelector('#navLinks, .nav-links');
    if (!navLinks) return;

    // Remove any previously injected auth UI to avoid duplicates
    navLinks.querySelectorAll('[data-auth]').forEach(el => el.remove());

    if (loggedIn && user) {
      // Replace login/register links with avatar + dropdown
      const avatarBtn = document.createElement('div');
      avatarBtn.dataset.auth = 'user';
      avatarBtn.style.cssText = 'display:flex;align-items:center;gap:10px;margin-left:8px;';
      avatarBtn.innerHTML = `
        <a href="/dashboard" style="
          display:flex;align-items:center;gap:8px;padding:6px 14px;
          background:rgba(108,92,231,.1);border:1px solid rgba(108,92,231,.2);
          border-radius:50px;font-size:.85rem;font-weight:600;color:var(--primary-light);
          transition:all .15s;
        " onmouseover="this.style.background='rgba(108,92,231,.18)'" onmouseout="this.style.background='rgba(108,92,231,.1)'">
          <i class="fas fa-user-circle"></i> ${escapeHtmlSafe(user.name.split(' ')[0])}
        </a>
        <button data-auth="logout" style="
          padding:6px 14px;background:transparent;border:1px solid var(--border);
          border-radius:50px;font-size:.85rem;color:var(--text-secondary);
          cursor:pointer;font-family:inherit;transition:all .15s;
        " onmouseover="this.style.color='var(--danger)';this.style.borderColor='var(--danger)'"
          onmouseout="this.style.color='var(--text-secondary)';this.style.borderColor='var(--border)'">
          <i class="fas fa-sign-out-alt"></i>
        </button>
      `;
      // Remove existing login/register links
      navLinks.querySelectorAll('.nav-link-login, .nav-link-register').forEach(el => el.remove());
      navLinks.appendChild(avatarBtn);
    } else {
      // Not logged in — show login + register
      const loginGroup = document.createElement('div');
      loginGroup.dataset.auth = 'guest';
      loginGroup.style.cssText = 'display:flex;align-items:center;gap:6px;margin-left:8px;';
      loginGroup.innerHTML = `
        <a href="/login" class="nav-link nav-link-login" style="font-size:.88rem;">Sign In</a>
        <a href="/register" class="btn btn-primary btn-sm">Get Started</a>
      `;
      navLinks.appendChild(loginGroup);
    }

    // Update logout button in mobile nav too
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav) {
      mobileNav.querySelectorAll('[data-auth]').forEach(el => el.remove());
      if (loggedIn) {
        const mobileAuth = document.createElement('button');
        mobileAuth.className = 'nav-link';
        mobileAuth.dataset.auth = 'logout';
        mobileAuth.innerHTML = '<i class="fas fa-sign-out-alt"></i> Sign Out';
        mobileNav.appendChild(mobileAuth);
      } else {
        const mobileAuth = document.createElement('a');
        mobileAuth.href = '/login';
        mobileAuth.className = 'nav-link';
        mobileAuth.dataset.auth = 'mobile-login';
        mobileAuth.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
        mobileNav.appendChild(mobileAuth);
      }
    }
  }

  function escapeHtmlSafe(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  /**
   * Refresh local user cache from server.
   * Called after like/save to ensure counts stay accurate.
   */
  async function refreshUser() {
    try {
      const token = getToken();
      if (!token) return null;
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        if (res.status === 401) { logout(); return null; }
        return null;
      }
      const { user } = await res.json();
      localStorage.setItem(USER_KEY, JSON.stringify({
        _id: user._id, name: user.name, email: user.email,
        avatar: user.avatar, provider: user.provider, role: user.role
      }));
      return user;
    } catch { return null; }
  }

  // ---- Bootstrap on every page ----
  document.addEventListener('DOMContentLoaded', () => {
    guardPage();
    updateNavbar();

    // Wire up any static logout buttons (e.g. sidebar) via attribute selector
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-auth="logout"]');
      if (btn) logout();
    });
  });

  return {
    getToken,
    getUser,
    isLoggedIn,
    logout,
    authHeaders,
    refreshUser,
    updateNavbar
  };
})();
