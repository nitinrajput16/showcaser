/* ========================================
   SHOWCASER - Submit Page Logic
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ── Element refs ──────────────────────────────────────────────────────────
  const form              = document.getElementById('submitForm');
  const typeComponent     = document.getElementById('typeComponent');
  const typeBackground    = document.getElementById('typeBackground');
  const typeLabelComp     = document.getElementById('typeComponentLabel');
  const typeLabelBg       = document.getElementById('typeBackgroundLabel');
  const htmlGroup         = document.getElementById('htmlGroup');
  const jsGroup           = document.getElementById('jsGroup');
  const htmlRequired      = document.getElementById('htmlRequired');
  const htmlOptional      = document.getElementById('htmlOptional');
  const categorySelect    = document.getElementById('categorySelect');
  const titleInput        = document.getElementById('titleInput');
  const descInput         = document.getElementById('descInput');
  const descCount         = document.getElementById('descCount');
  const authorInput       = document.getElementById('authorInput');
  const tagsInput         = document.getElementById('tagsInput');
  const htmlCode          = document.getElementById('htmlCode');
  const cssCode           = document.getElementById('cssCode');
  const jsCode            = document.getElementById('jsCode');
  const livePreview       = document.getElementById('livePreview');
  const refreshPreview    = document.getElementById('refreshPreview');
  const submitBtn         = document.getElementById('submitBtn');

  // Guard: abort early if we're not actually on the submit page
  if (!form) return;

  let currentType = 'component';

  // ── Categories ────────────────────────────────────────────────────────────
  const componentCategories = [
    { value: 'buttons',       label: 'Buttons'       },
    { value: 'cards',         label: 'Cards'         },
    { value: 'forms',         label: 'Forms'         },
    { value: 'navigation',    label: 'Navigation'    },
    { value: 'modals',        label: 'Modals'        },
    { value: 'loaders',       label: 'Loaders'       },
    { value: 'tooltips',      label: 'Tooltips'      },
    { value: 'badges',        label: 'Badges'        },
    { value: 'alerts',        label: 'Alerts'        },
    { value: 'tabs',          label: 'Tabs'          },
    { value: 'toggles',       label: 'Toggles'       },
    { value: 'inputs',        label: 'Inputs'        },
    { value: 'other',         label: 'Other'         }
  ];

  const backgroundCategories = [
    { value: 'gradients',     label: 'Gradients'     },
    { value: 'patterns',      label: 'Patterns'      },
    { value: 'animated',      label: 'Animated'      },
    { value: 'glassmorphism', label: 'Glassmorphism' },
    { value: 'neumorphism',   label: 'Neumorphism'   },
    { value: 'mesh',          label: 'Mesh'          },
    { value: 'geometric',     label: 'Geometric'     },
    { value: 'abstract',      label: 'Abstract'      },
    { value: 'particles',     label: 'Particles'     },
    { value: 'other',         label: 'Other'         }
  ];

  // ── Type switching ────────────────────────────────────────────────────────
  function setType(type) {
    currentType = type;

    // Toggle active class on label wrappers
    typeLabelComp.classList.toggle('active', type === 'component');
    typeLabelBg.classList.toggle('active',   type === 'background');

    // HTML group: always visible, but badge changes
    htmlRequired.style.display = type === 'component' ? 'inline' : 'none';
    htmlOptional.style.display = type === 'background' ? 'inline' : 'none';

    // CSS placeholder hint changes for background
    cssCode.placeholder = type === 'background'
      ? 'body {\n  background: linear-gradient(135deg, #0d0d0d, #1a1a2e);\n}'
      : '.my-component {\n  /* styles */\n}';

    updateCategories();
    updatePreview();
  }

  function updateCategories() {
    const cats = currentType === 'component' ? componentCategories : backgroundCategories;
    categorySelect.innerHTML = '<option value="">Select category</option>';
    cats.forEach(({ value, label }) => {
      categorySelect.innerHTML += `<option value="${value}">${label}</option>`;
    });
  }

  // Radio change listeners
  typeComponent.addEventListener('change', () => setType('component'));
  typeBackground.addEventListener('change', () => setType('background'));
  // Also handle label clicks (for the card UI)
  typeLabelComp.addEventListener('click', () => setType('component'));
  typeLabelBg.addEventListener('click',   () => setType('background'));

  // ── Description char count ────────────────────────────────────────────────
  descInput.addEventListener('input', () => {
    descCount.textContent = descInput.value.length;
  });

  // ── Preview ───────────────────────────────────────────────────────────────
  function updatePreview() {
    const css  = cssCode.value.trim();
    const html = htmlCode.value.trim();
    const js   = jsCode.value.trim();

    if (!css && !html) {
      livePreview.innerHTML = `
        <div class="preview-placeholder">
          <i class="fas fa-code"></i>
          <p>Write some CSS (or HTML) to see a live preview</p>
        </div>`;
      return;
    }

    if (currentType === 'background') {
      // Backgrounds: full-page preview (isBackground=true) but include html/js if provided
      App.renderPreview(livePreview, { html, css, js }, true);
    } else {
      App.renderPreview(livePreview, { html, css, js });
    }
  }

  refreshPreview.addEventListener('click', updatePreview);

  // Auto-preview with debounce
  const debouncedPreview = App.debounce(updatePreview, 700);
  htmlCode.addEventListener('input', debouncedPreview);
  cssCode.addEventListener('input',  debouncedPreview);
  jsCode.addEventListener('input',   debouncedPreview);

  // ── Submit ────────────────────────────────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title       = titleInput.value.trim();
    const description = descInput.value.trim();
    const category    = categorySelect.value;
    const author      = authorInput.value.trim();
    const tagsRaw     = tagsInput.value.trim();
    const css         = cssCode.value.trim();
    const html        = htmlCode.value.trim();
    const js          = jsCode.value.trim();

    // Validation
    if (!title) {
      App.showToast('Please enter a title', 'error');
      titleInput.focus();
      return;
    }
    if (!description) {
      App.showToast('Please enter a description', 'error');
      descInput.focus();
      return;
    }
    if (!category) {
      App.showToast('Please select a category', 'error');
      categorySelect.focus();
      return;
    }
    if (!css) {
      App.showToast('CSS code is required', 'error');
      cssCode.focus();
      return;
    }
    if (currentType === 'component' && !html) {
      App.showToast('HTML code is required for components', 'error');
      htmlCode.focus();
      return;
    }

    const tags = tagsRaw
      ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean).slice(0, 10)
      : [];

    const payload = { title, description, category, css, html, js, author, tags };
    const endpoint = currentType === 'component' ? '/api/components' : '/api/backgrounds';

    try {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting…';

      await App.api.post(endpoint, payload);
      App.showToast('Submitted successfully! Redirecting…', 'success');

      setTimeout(() => {
        window.location.href = currentType === 'component' ? '/components' : '/backgrounds';
      }, 1800);

    } catch (err) {
      App.showToast(err.message || 'Submission failed. Please try again.', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit for Review';
    }
  });

  // ── Init ──────────────────────────────────────────────────────────────────
  updateCategories();
});
