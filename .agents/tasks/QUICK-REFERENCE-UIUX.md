# Quick Reference: UI/UX Standards (Emil Kowalski)

## ⚡ Motion Tokens (Use These!)

```css
/* Duration */
--dur-press: 140ms;   /* Button press */
--dur-fast: 180ms;    /* Dropdown, tooltip */
--dur-base: 220ms;    /* General UI */
--dur-slow: 320ms;    /* Modal, sheet */

/* Easing */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* Enter/feedback */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* Movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);    /* iOS sheets */
```

## 🎯 Button Pattern (Copy This!)

```css
.my-button {
  transition: transform var(--dur-press, 140ms) var(--ease-out);
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

/* Instant feedback on press */
.my-button:active {
  transform: scale(0.97);
}

/* Hover only on hover-capable devices */
@media (hover: hover) and (pointer: fine) {
  .my-button:hover:not(:disabled) {
    transform: scale(1.02);
  }
}
```

## 📱 Mobile-Native Checklist

```css
/* Input: Prevent iOS zoom */
input {
  font-size: max(16px, 1rem);
}

/* Buttons: Remove tap delay */
button {
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

/* Controls: No text selection */
button, [role="button"] {
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
```

## 🍎 Apple Design Rules

### 1. Touch Targets
```css
min-width: 48px;
min-height: 48px;
```

### 2. Safe Area
```tsx
style={{
  paddingBottom: 'var(--safe-area-inset-bottom, 0px)',
}}
```

### 3. Translucent Material
```css
background: rgba(255, 255, 255, 0.85);
backdrop-filter: blur(20px) saturate(180%);
border: 1px solid rgba(255, 255, 255, 0.4);
```

### 4. Spring Easing
```css
transition: transform 220ms cubic-bezier(0.32, 0.72, 0, 1);
```

## 🚫 Never Do This

```css
/* ❌ WRONG */
transition: all 300ms ease;
.button:hover { transform: scale(1.1); }
input { font-size: 14px; }
animation: keyframe-name 300ms;

/* ✅ RIGHT */
transition: transform var(--dur-base) var(--ease-out);
@media (hover: hover) and (pointer: fine) {
  .button:hover { transform: scale(1.02); }
}
input { font-size: max(16px, 1rem); }
/* Use CSS transitions, not keyframes for UI */
```

## ♿ Accessibility

```css
/* Always include */
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: opacity 200ms ease !important;
    transform: none !important;
  }
}
```

## 🎨 Component Patterns

### Card with Hover
```css
.card {
  transition: transform var(--dur-base) var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  .card:hover {
    transform: translateY(-4px);
  }
}
```

### Modal/Sheet Enter
```css
.modal {
  animation: modal-in 220ms cubic-bezier(0.23, 1, 0.32, 1);
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

### Status Badge
```css
.badge {
  transition: transform var(--dur-fast) var(--ease-out);
}

.badge:active {
  transform: scale(0.95);
}

@media (hover: hover) and (pointer: fine) {
  .badge:hover {
    transform: scale(1.05) translateY(-1px);
  }
}
```

## 📏 Timing Guidelines

| Element | Duration | Easing | Why |
|---------|----------|--------|-----|
| Button press | 140ms | ease-out | Instant feedback |
| Dropdown | 180ms | ease-out | Quick, not jarring |
| Tooltip | 180ms | ease-out | Fast |
| Card hover | 220ms | ease-out | Smooth |
| Modal | 220ms | spring | Feels alive |
| Sheet/Drawer | 320ms | drawer | iOS-like |

## 🎭 Animation Do's & Don'ts

### ✅ DO
- Use `transform` and `opacity`
- Gate hover with media query
- Add active state to all buttons
- Support reduced motion
- Use motion tokens
- Press feedback in <140ms

### ❌ DON'T
- Animate `width`, `height`, `margin`, `padding`
- Use `transition: all`
- Use `ease-in` on UI
- Animate keyboard actions
- Forget touch targets (48px min)
- Ignore safe areas

## 🔥 Quick Fixes

### Fix Stuck Hover
```css
/* Before */
.button:hover { background: blue; }

/* After */
@media (hover: hover) and (pointer: fine) {
  .button:hover { background: blue; }
}
```

### Fix iOS Input Zoom
```css
/* Before */
input { font-size: 14px; }

/* After */
input { font-size: max(16px, 1rem); }
```

### Fix Tap Delay
```css
/* Add to all buttons */
button {
  touch-action: manipulation;
}
```

### Fix Gray Flash
```css
/* Add to HTML */
html {
  -webkit-tap-highlight-color: transparent;
}
```

## 📱 Viewport Meta (Use This!)

```html
<meta name="viewport" 
  content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#2a3547" />
<meta name="color-scheme" content="light dark" />
```

## 🧪 Testing Checklist

- [ ] Test on real iPhone (not simulator)
- [ ] Test inputs don't zoom on focus
- [ ] Test buttons feel instant (no 300ms delay)
- [ ] Test hover doesn't stick on tap
- [ ] Test safe area on notched iPhone
- [ ] Test in dark mode
- [ ] Test with reduced motion enabled

---

**Keep this reference open while coding!**
**All patterns follow Emil Kowalski's design engineering philosophy.**
