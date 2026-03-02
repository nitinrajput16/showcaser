const express = require('express');
const router = express.Router();

// GET /api/categories - Get all available categories
router.get('/', (req, res) => {
  const categories = {
    components: [
      { value: 'buttons', label: 'Buttons', icon: '🔘' },
      { value: 'cards', label: 'Cards', icon: '🃏' },
      { value: 'forms', label: 'Forms', icon: '📝' },
      { value: 'navigation', label: 'Navigation', icon: '🧭' },
      { value: 'modals', label: 'Modals', icon: '💬' },
      { value: 'loaders', label: 'Loaders', icon: '⏳' },
      { value: 'tooltips', label: 'Tooltips', icon: '💡' },
      { value: 'badges', label: 'Badges', icon: '🏷️' },
      { value: 'alerts', label: 'Alerts', icon: '🔔' },
      { value: 'tabs', label: 'Tabs', icon: '📑' },
      { value: 'toggles', label: 'Toggles', icon: '🔀' },
      { value: 'inputs', label: 'Inputs', icon: '✏️' },
      { value: 'other', label: 'Other', icon: '📦' }
    ],
    backgrounds: [
      { value: 'gradients', label: 'Gradients', icon: '🌈' },
      { value: 'patterns', label: 'Patterns', icon: '🔲' },
      { value: 'animated', label: 'Animated', icon: '✨' },
      { value: 'glassmorphism', label: 'Glassmorphism', icon: '🪟' },
      { value: 'neumorphism', label: 'Neumorphism', icon: '🔮' },
      { value: 'mesh', label: 'Mesh', icon: '🕸️' },
      { value: 'geometric', label: 'Geometric', icon: '📐' },
      { value: 'abstract', label: 'Abstract', icon: '🎨' },
      { value: 'other', label: 'Other', icon: '📦' }
    ]
  };

  res.json({ data: categories });
});

module.exports = router;
