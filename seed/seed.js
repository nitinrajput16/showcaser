require('dotenv').config();
const mongoose = require('mongoose');
const Component = require('../models/Component');
const Background = require('../models/Background');

const components = [
  {
    title: 'Neon Glow Button',
    description: 'A stunning neon glow button with hover animation effect. Perfect for dark-themed websites and landing pages.',
    category: 'buttons',
    html: `<button class="neon-btn">Hover Me</button>`,
    css: `.neon-btn {
  padding: 14px 36px;
  font-size: 16px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #00fff5;
  background: transparent;
  border: 2px solid #00fff5;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.4s ease;
  font-family: inherit;
}
.neon-btn:hover {
  color: #0a0a0f;
  background: #00fff5;
  box-shadow: 0 0 20px #00fff5, 0 0 60px rgba(0, 255, 245, 0.3), inset 0 0 20px rgba(0, 255, 245, 0.1);
  text-shadow: none;
}
.neon-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 245, 0.2), transparent);
  transition: left 0.5s ease;
}
.neon-btn:hover::before {
  left: 100%;
}`,
    js: '',
    author: 'Showcaser',
    tags: ['neon', 'glow', 'hover', 'animation', 'dark'],
    featured: true,
    likes: 42,
    views: 320
  },
  {
    title: 'Glassmorphism Card',
    description: 'A beautiful frosted glass card with backdrop blur effect. Ideal for profile cards or content containers.',
    category: 'cards',
    html: `<div class="glass-card">
  <div class="glass-icon">🚀</div>
  <h3>Glass Card</h3>
  <p>Beautiful frosted glass effect with backdrop blur and subtle borders.</p>
</div>`,
    css: `.glass-card {
  width: 300px;
  padding: 32px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.glass-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}
.glass-icon {
  font-size: 3rem;
  margin-bottom: 16px;
}
.glass-card h3 {
  font-size: 1.3rem;
  margin-bottom: 10px;
  color: #fff;
}
.glass-card p {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.7);
  line-height: 1.6;
}`,
    js: '',
    author: 'Showcaser',
    tags: ['glass', 'glassmorphism', 'card', 'blur', 'modern'],
    featured: true,
    likes: 56,
    views: 480
  },
  {
    title: 'Animated Loader Dots',
    description: 'Clean bouncing dots loader animation. Lightweight and smooth CSS-only animation.',
    category: 'loaders',
    html: `<div class="loader-dots">
  <span></span>
  <span></span>
  <span></span>
</div>`,
    css: `.loader-dots {
  display: flex;
  gap: 8px;
  align-items: center;
}
.loader-dots span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #6c5ce7;
  animation: dotBounce 1.4s ease-in-out infinite both;
}
.loader-dots span:nth-child(1) { animation-delay: -0.32s; }
.loader-dots span:nth-child(2) { animation-delay: -0.16s; }
.loader-dots span:nth-child(3) { animation-delay: 0s; }
@keyframes dotBounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}`,
    js: '',
    author: 'Showcaser',
    tags: ['loader', 'dots', 'animation', 'loading', 'css-only'],
    featured: true,
    likes: 38,
    views: 250
  },
  {
    title: 'Gradient Border Input',
    description: 'Modern input field with animated gradient border on focus. Clean and minimal design.',
    category: 'inputs',
    html: `<div class="gradient-input-wrapper">
  <input type="text" class="gradient-input" placeholder="Type something..." />
</div>`,
    css: `.gradient-input-wrapper {
  position: relative;
  padding: 2px;
  border-radius: 10px;
  background: #2a2a3e;
  transition: background 0.3s ease;
}
.gradient-input-wrapper:focus-within {
  background: linear-gradient(135deg, #6c5ce7, #00cec9, #fd79a8, #6c5ce7);
  background-size: 300% 300%;
  animation: gradientBorder 3s ease infinite;
}
.gradient-input {
  width: 300px;
  padding: 14px 18px;
  border: none;
  border-radius: 8px;
  background: #1a1a2e;
  color: #f0f0f5;
  font-size: 15px;
  outline: none;
  font-family: inherit;
}
.gradient-input::placeholder {
  color: #6b6b80;
}
@keyframes gradientBorder {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}`,
    js: '',
    author: 'Showcaser',
    tags: ['input', 'gradient', 'border', 'focus', 'animation'],
    featured: true,
    likes: 31,
    views: 190
  },
  {
    title: 'Pulse Badge',
    description: 'Notification badge with pulse animation. Great for status indicators and live features.',
    category: 'badges',
    html: `<div class="badge-container">
  <span class="pulse-badge">Live</span>
  <span class="pulse-badge pulse-badge-warning">3 New</span>
  <span class="pulse-badge pulse-badge-success">Online</span>
</div>`,
    css: `.badge-container {
  display: flex;
  gap: 16px;
  align-items: center;
}
.pulse-badge {
  position: relative;
  padding: 6px 16px;
  background: rgba(108, 92, 231, 0.2);
  color: #a29bfe;
  border-radius: 50px;
  font-size: 0.82rem;
  font-weight: 600;
}
.pulse-badge::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 8px;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6c5ce7;
  animation: pulse 2s ease-in-out infinite;
}
.pulse-badge {
  padding-left: 22px;
}
.pulse-badge-warning {
  background: rgba(253, 203, 110, 0.2);
  color: #fdcb6e;
}
.pulse-badge-warning::before {
  background: #fdcb6e;
}
.pulse-badge-success {
  background: rgba(0, 184, 148, 0.15);
  color: #55efc4;
}
.pulse-badge-success::before {
  background: #00b894;
}
@keyframes pulse {
  0%, 100% { opacity: 1; transform: translateY(-50%) scale(1); }
  50% { opacity: 0.4; transform: translateY(-50%) scale(1.8); }
}`,
    js: '',
    author: 'Showcaser',
    tags: ['badge', 'pulse', 'notification', 'status', 'live'],
    featured: true,
    likes: 25,
    views: 180
  },
  {
    title: 'Slide Toggle Switch',
    description: 'Smooth animated toggle switch with color transition. Pure CSS, no JavaScript needed.',
    category: 'toggles',
    html: `<label class="toggle-switch">
  <input type="checkbox" checked>
  <span class="toggle-slider"></span>
</label>`,
    css: `.toggle-switch {
  position: relative;
  display: inline-block;
  width: 56px;
  height: 30px;
  cursor: pointer;
}
.toggle-switch input {
  display: none;
}
.toggle-slider {
  position: absolute;
  inset: 0;
  background: #3a3a52;
  border-radius: 30px;
  transition: all 0.35s ease;
}
.toggle-slider::before {
  content: '';
  position: absolute;
  width: 24px;
  height: 24px;
  left: 3px;
  bottom: 3px;
  background: #fff;
  border-radius: 50%;
  transition: all 0.35s ease;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}
.toggle-switch input:checked + .toggle-slider {
  background: #6c5ce7;
  box-shadow: 0 0 12px rgba(108, 92, 231, 0.4);
}
.toggle-switch input:checked + .toggle-slider::before {
  transform: translateX(26px);
}`,
    js: '',
    author: 'Showcaser',
    tags: ['toggle', 'switch', 'css-only', 'form', 'modern'],
    featured: false,
    likes: 19,
    views: 150
  },
  {
    title: 'Animated Alert Box',
    description: 'Sleek alert/notification box with entrance animation and close button. Multiple color variants included.',
    category: 'alerts',
    html: `<div class="custom-alert alert-info">
  <i class="alert-icon">ℹ️</i>
  <div class="alert-content">
    <strong>Info:</strong> This is an informational alert message.
  </div>
</div>
<div class="custom-alert alert-success" style="margin-top: 12px;">
  <i class="alert-icon">✅</i>
  <div class="alert-content">
    <strong>Success:</strong> Operation completed successfully!
  </div>
</div>
<div class="custom-alert alert-danger" style="margin-top: 12px;">
  <i class="alert-icon">⚠️</i>
  <div class="alert-content">
    <strong>Error:</strong> Something went wrong. Please try again.
  </div>
</div>`,
    css: `.custom-alert {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  border-radius: 12px;
  animation: alertSlide 0.4s ease;
  width: 400px;
  max-width: 100%;
}
.alert-info {
  background: rgba(108, 92, 231, 0.12);
  border-left: 4px solid #6c5ce7;
  color: #c4b5fd;
}
.alert-success {
  background: rgba(0, 184, 148, 0.12);
  border-left: 4px solid #00b894;
  color: #6ee7b7;
}
.alert-danger {
  background: rgba(255, 107, 107, 0.12);
  border-left: 4px solid #ff6b6b;
  color: #fca5a5;
}
.alert-icon { font-size: 1.2rem; flex-shrink: 0; }
.alert-content { font-size: 0.9rem; line-height: 1.5; }
.alert-content strong { display: block; margin-bottom: 2px; }
@keyframes alertSlide {
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
}`,
    js: '',
    author: 'Showcaser',
    tags: ['alert', 'notification', 'animation', 'feedback'],
    featured: false,
    likes: 22,
    views: 175
  },
  {
    title: 'Morphing Hamburger Menu',
    description: 'Animated hamburger menu icon that morphs into a close icon on click. Pure CSS transitions.',
    category: 'navigation',
    html: `<button class="hamburger" id="hamburger" onclick="this.classList.toggle('active')">
  <span></span>
  <span></span>
  <span></span>
</button>`,
    css: `.hamburger {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.3s ease;
}
.hamburger:hover {
  background: rgba(255,255,255,0.08);
}
.hamburger span {
  display: block;
  width: 28px;
  height: 3px;
  background: #f0f0f5;
  border-radius: 3px;
  transition: all 0.35s ease;
  transform-origin: center;
}
.hamburger.active span:nth-child(1) {
  transform: translateY(9px) rotate(45deg);
}
.hamburger.active span:nth-child(2) {
  opacity: 0;
  transform: scaleX(0);
}
.hamburger.active span:nth-child(3) {
  transform: translateY(-9px) rotate(-45deg);
}`,
    js: '',
    author: 'Showcaser',
    tags: ['hamburger', 'menu', 'navigation', 'animation', 'morphing'],
    featured: true,
    likes: 35,
    views: 290
  },
  {
    title: 'Tooltip with Arrow',
    description: 'Custom CSS tooltip that appears on hover with a smooth animation and arrow pointer.',
    category: 'tooltips',
    html: `<div class="tooltip-demo">
  <button class="tooltip-trigger" data-tooltip="Hello! I'm a tooltip 👋">
    Hover me
  </button>
</div>`,
    css: `.tooltip-demo {
  padding: 40px;
}
.tooltip-trigger {
  position: relative;
  padding: 12px 24px;
  background: #6c5ce7;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.tooltip-trigger::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: calc(100% + 12px);
  left: 50%;
  transform: translateX(-50%) translateY(8px);
  padding: 8px 16px;
  background: #2d2d44;
  color: #f0f0f5;
  border-radius: 8px;
  font-size: 13px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.25s ease;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.tooltip-trigger::before {
  content: '';
  position: absolute;
  bottom: calc(100% + 4px);
  left: 50%;
  transform: translateX(-50%) translateY(8px);
  border: 6px solid transparent;
  border-top-color: #2d2d44;
  opacity: 0;
  pointer-events: none;
  transition: all 0.25s ease;
}
.tooltip-trigger:hover::after,
.tooltip-trigger:hover::before {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}`,
    js: '',
    author: 'Showcaser',
    tags: ['tooltip', 'hover', 'css-only', 'arrow', 'popup'],
    featured: false,
    likes: 18,
    views: 140
  },
  {
    title: 'Neumorphic Button Set',
    description: 'Soft neumorphic button design with pressed and raised states.',
    category: 'buttons',
    html: `<div class="neu-container">
  <button class="neu-btn">Default</button>
  <button class="neu-btn neu-btn-active">Active</button>
  <button class="neu-btn neu-btn-accent">Accent</button>
</div>`,
    css: `.neu-container {
  display: flex;
  gap: 16px;
  padding: 30px;
  background: #2a2a3e;
  border-radius: 20px;
}
.neu-btn {
  padding: 14px 28px;
  font-size: 14px;
  font-weight: 600;
  color: #a0a0b8;
  background: #2a2a3e;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-family: inherit;
  box-shadow: 6px 6px 16px rgba(0,0,0,0.4), -6px -6px 16px rgba(60,60,90,0.15);
  transition: all 0.2s ease;
}
.neu-btn:hover {
  color: #f0f0f5;
}
.neu-btn:active, .neu-btn-active {
  box-shadow: inset 4px 4px 10px rgba(0,0,0,0.4), inset -4px -4px 10px rgba(60,60,90,0.15);
  color: #f0f0f5;
}
.neu-btn-accent {
  color: #6c5ce7;
  box-shadow: 6px 6px 16px rgba(0,0,0,0.4), -6px -6px 16px rgba(108,92,231,0.08);
}
.neu-btn-accent:hover {
  color: #a29bfe;
}`,
    js: '',
    author: 'Showcaser',
    tags: ['neumorphism', 'button', 'soft-ui', 'modern'],
    featured: false,
    likes: 27,
    views: 210
  },
  {
    title: 'Animated Tab Bar',
    description: 'Smooth tab bar with animated underline indicator that follows the active tab.',
    category: 'tabs',
    html: `<div class="tab-bar">
  <button class="tab-item active" onclick="this.parentElement.querySelectorAll('.tab-item').forEach(t=>t.classList.remove('active'));this.classList.add('active')">Dashboard</button>
  <button class="tab-item" onclick="this.parentElement.querySelectorAll('.tab-item').forEach(t=>t.classList.remove('active'));this.classList.add('active')">Analytics</button>
  <button class="tab-item" onclick="this.parentElement.querySelectorAll('.tab-item').forEach(t=>t.classList.remove('active'));this.classList.add('active')">Settings</button>
</div>`,
    css: `.tab-bar {
  display: flex;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 12px;
  padding: 4px;
  gap: 4px;
}
.tab-item {
  padding: 10px 24px;
  border: none;
  background: transparent;
  color: #a0a0b8;
  font-size: 14px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: inherit;
}
.tab-item:hover {
  color: #f0f0f5;
  background: rgba(255,255,255,0.03);
}
.tab-item.active {
  color: #fff;
  background: #6c5ce7;
  box-shadow: 0 2px 12px rgba(108, 92, 231, 0.3);
}`,
    js: '',
    author: 'Showcaser',
    tags: ['tabs', 'navigation', 'animated', 'ui'],
    featured: false,
    likes: 24,
    views: 200
  },
  {
    title: 'Ripple Effect Button',
    description: 'Material Design inspired button with ripple click effect using minimal JavaScript.',
    category: 'buttons',
    html: `<button class="ripple-btn" onclick="(function(e){var r=document.createElement('span');r.className='ripple';var rect=e.target.getBoundingClientRect();r.style.left=(event.clientX-rect.left)+'px';r.style.top=(event.clientY-rect.top)+'px';e.target.appendChild(r);setTimeout(()=>r.remove(),600)})(event)">Click Me</button>`,
    css: `.ripple-btn {
  position: relative;
  padding: 14px 36px;
  font-size: 15px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #6c5ce7, #a29bfe);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  overflow: hidden;
  font-family: inherit;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.ripple-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(108, 92, 231, 0.4);
}
.ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255,255,255,0.35);
  width: 100px;
  height: 100px;
  margin-top: -50px;
  margin-left: -50px;
  animation: rippleEffect 0.6s linear;
  pointer-events: none;
}
@keyframes rippleEffect {
  from { transform: scale(0); opacity: 1; }
  to { transform: scale(4); opacity: 0; }
}`,
    js: '',
    author: 'Showcaser',
    tags: ['ripple', 'material', 'button', 'click', 'effect'],
    featured: false,
    likes: 33,
    views: 260
  }
];

const backgrounds = [
  {
    title: 'Aurora Gradient',
    description: 'Mesmerizing aurora borealis gradient with smooth color transitions. Perfect for hero sections.',
    category: 'gradients',
    css: `background: linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 20%, #0d1b3e 40%, #0a2a4a 60%, #1a3a4a 80%, #0a1a2e 100%);
background-size: 400% 400%;
animation: aurora 8s ease infinite;

@keyframes aurora {
  0% { background-position: 0% 50%; }
  25% { background-position: 50% 0%; }
  50% { background-position: 100% 50%; }
  75% { background-position: 50% 100%; }
  100% { background-position: 0% 50%; }
}`,
    author: 'Showcaser',
    tags: ['aurora', 'gradient', 'animated', 'dark', 'hero'],
    featured: true,
    likes: 67,
    views: 520
  },
  {
    title: 'Dot Grid Pattern',
    description: 'Clean repeating dot grid pattern. Great as a subtle background texture for dashboards.',
    category: 'patterns',
    css: `background-color: #0f0f1a;
background-image: radial-gradient(circle, rgba(108, 92, 231, 0.15) 1px, transparent 1px);
background-size: 24px 24px;`,
    author: 'Showcaser',
    tags: ['dots', 'grid', 'pattern', 'subtle', 'dark'],
    featured: true,
    likes: 45,
    views: 380
  },
  {
    title: 'Animated Gradient Mesh',
    description: 'Fluid animated mesh gradient with multiple color stops creating a vibrant, dynamic background.',
    category: 'animated',
    css: `background: linear-gradient(-45deg, #0a0a1a, #1a0033, #003322, #001a33);
background-size: 400% 400%;
animation: meshGradient 12s ease infinite;

@keyframes meshGradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}`,
    author: 'Showcaser',
    tags: ['mesh', 'gradient', 'animated', 'fluid', 'vibrant'],
    featured: true,
    likes: 53,
    views: 420
  },
  {
    title: 'Glassmorphism Layers',
    description: 'Layered glassmorphism background with frosted glass overlays. Modern and elegant.',
    category: 'glassmorphism',
    css: `background: #0a0a1a;
background-image:
  radial-gradient(at 40% 20%, rgba(108, 92, 231, 0.25) 0px, transparent 50%),
  radial-gradient(at 80% 0%, rgba(0, 206, 201, 0.2) 0px, transparent 50%),
  radial-gradient(at 0% 50%, rgba(162, 155, 254, 0.15) 0px, transparent 50%),
  radial-gradient(at 80% 50%, rgba(253, 121, 168, 0.15) 0px, transparent 50%),
  radial-gradient(at 0% 100%, rgba(108, 92, 231, 0.2) 0px, transparent 50%);`,
    author: 'Showcaser',
    tags: ['glass', 'glassmorphism', 'layered', 'blur', 'modern'],
    featured: true,
    likes: 61,
    views: 490
  },
  {
    title: 'Geometric Lines',
    description: 'Repeating diagonal line pattern with subtle opacity. Perfect for professional backgrounds.',
    category: 'geometric',
    css: `background-color: #0a0a1a;
background-image: repeating-linear-gradient(
  45deg,
  transparent,
  transparent 35px,
  rgba(108, 92, 231, 0.03) 35px,
  rgba(108, 92, 231, 0.03) 36px
);`,
    author: 'Showcaser',
    tags: ['geometric', 'lines', 'diagonal', 'subtle', 'professional'],
    featured: false,
    likes: 29,
    views: 230
  },
  {
    title: 'Neumorphic Surface',
    description: 'Soft neumorphic surface with subtle depth perception. Ideal for card and form backgrounds.',
    category: 'neumorphism',
    css: `background: #2a2a3e;
box-shadow: inset 8px 8px 20px rgba(0, 0, 0, 0.3), inset -8px -8px 20px rgba(60, 60, 90, 0.08);
border-radius: 24px;`,
    author: 'Showcaser',
    tags: ['neumorphism', 'soft-ui', 'depth', 'card'],
    featured: false,
    likes: 22,
    views: 180
  },
  {
    title: 'Cyberpunk Grid',
    description: 'Retro-futuristic grid background with glowing lines. Perfect for tech-themed projects.',
    category: 'patterns',
    css: `background-color: #0a0a14;
background-image:
  linear-gradient(rgba(108, 92, 231, 0.1) 1px, transparent 1px),
  linear-gradient(90deg, rgba(108, 92, 231, 0.1) 1px, transparent 1px),
  linear-gradient(rgba(108, 92, 231, 0.05) 1px, transparent 1px),
  linear-gradient(90deg, rgba(108, 92, 231, 0.05) 1px, transparent 1px);
background-size: 100px 100px, 100px 100px, 20px 20px, 20px 20px;`,
    author: 'Showcaser',
    tags: ['cyberpunk', 'grid', 'retro', 'tech', 'glowing'],
    featured: true,
    likes: 48,
    views: 400
  },
  {
    title: 'Sunset Waves',
    description: 'Warm sunset-inspired gradient with animated wave-like transitions between colors.',
    category: 'gradients',
    css: `background: linear-gradient(180deg, #0a0a1a 0%, #1a0a2e 30%, #3d1a50 50%, #c0392b 70%, #e67e22 85%, #f39c12 100%);`,
    author: 'Showcaser',
    tags: ['sunset', 'gradient', 'warm', 'waves', 'colorful'],
    featured: false,
    likes: 34,
    views: 270
  },
  {
    title: 'Abstract Noise',
    description: 'Subtle noise texture overlay on a dark background. Adds grain and depth to flat designs.',
    category: 'abstract',
    css: `background-color: #12121a;
background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");`,
    author: 'Showcaser',
    tags: ['noise', 'texture', 'abstract', 'grain', 'dark'],
    featured: false,
    likes: 26,
    views: 200
  },
  {
    title: 'Mesh Gradient Blobs',
    description: 'Colorful mesh gradient with organic blob shapes. Eye-catching and modern design.',
    category: 'mesh',
    css: `background: #0a0a1a;
background-image:
  radial-gradient(at 0% 0%, rgba(108, 92, 231, 0.3) 0px, transparent 50%),
  radial-gradient(at 100% 0%, rgba(0, 206, 201, 0.25) 0px, transparent 50%),
  radial-gradient(at 100% 100%, rgba(253, 121, 168, 0.2) 0px, transparent 50%),
  radial-gradient(at 0% 100%, rgba(85, 239, 196, 0.2) 0px, transparent 50%),
  radial-gradient(at 50% 50%, rgba(108, 92, 231, 0.1) 0px, transparent 50%);`,
    author: 'Showcaser',
    tags: ['mesh', 'blob', 'gradient', 'colorful', 'organic'],
    featured: true,
    likes: 55,
    views: 450
  }
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      Component.deleteMany({}),
      Background.deleteMany({})
    ]);

    // Insert data
    console.log('Seeding components...');
    const insertedComponents = await Component.insertMany(components);
    console.log(`Inserted ${insertedComponents.length} components`);

    console.log('Seeding backgrounds...');
    const insertedBackgrounds = await Background.insertMany(backgrounds);
    console.log(`Inserted ${insertedBackgrounds.length} backgrounds`);

    console.log('\nSeed completed successfully!');
    console.log(`Total: ${insertedComponents.length} components, ${insertedBackgrounds.length} backgrounds`);

  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
