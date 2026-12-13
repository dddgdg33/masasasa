# Animation & Motion Code Inventory

## Current Animation Infrastructure

### Motion Design Tokens (✅ Well-Defined)

**Location:** `src/index.css` (lines 32-37)

```css
:root {
  /* Easing Functions */
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);       /* Entry/feedback: starts fast */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* On-screen movement */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* iOS-style drawer/sheet */
  
  /* Duration Tokens */
  --dur-press: 140ms;    /* Button press feedback */
  --dur-fast: 180ms;     /* Dropdown, tooltip, hover */
  --dur-base: 220ms;     /* General UI transitions */
  --dur-slow: 320ms;     /* Modal, sheet, drawer */
}
```

**Usage:** ⚠️ Only 3% of components use these tokens  
**Recommendation:** Enforce usage via design system

### Keyframe Animations

**Location:** `src/index.css` (lines 619-659)

```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes bounceSubtle {
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px); }
  60% { transform: translateY(-5px); }
}

@keyframes pulseSoft {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
```

**Tailwind Animation Classes:**
- `animate-fade-in` → 0.3s ease-out
- `animate-slide-up` → 0.3s ease-out
- `animate-slide-down` → 0.3s ease-out
- `animate-bounce-subtle` → 0.6s ease-out
- `animate-pulse-soft` → 2s infinite
- `animate-scale-in` → 0.2s ease-out

**Usage Analysis:**
- `animate-spin`: 15 usages (loading spinners)
- `animate-pulse`: 5 usages (status indicators)
- Custom animations: **Rarely used**

### Mobile Touch Feedback

**Location:** `app/index.css` (lines 181-227)

```css
@keyframes ripple {
  0% { transform: scale(0); opacity: 1; }
  100% { transform: scale(4); opacity: 0; }
}

.button-press {
  position: relative;
  overflow: hidden;
}

.button-press::before {
  content: '';
  /* ... ripple effect setup ... */
  transition: width 0.6s, height 0.6s;
}

.button-press:active::before {
  width: 300px;
  height: 300px;
}

.card-hover {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-hover:active {
  transform: translateY(2px) scale(0.98);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}
```

**Usage:** ⚠️ Classes defined but not applied to any elements  
**Status:** Dead code (remove or implement)

### Skeleton Loading Animation

**Location:** `app/index.css` (lines 1660-1675)

```css
@keyframes skeleton-loading {
  0% { background-position: -200px 0; }
  100% { background-position: calc(200px + 100%) 0; }
}

.skeleton-loading {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200px 100%;
  animation: skeleton-loading 1.5s infinite;
}
```

**Usage:** ❌ Not used anywhere  
**Recommendation:** Implement skeleton screens for all loading states

## Animation Usage Patterns

### 1. Transition Classes (Most Common)

**Found 100+ instances across the codebase:**

```tsx
// Most common pattern
className="transition-all duration-200"
className="transition-colors duration-150"
className="transition-transform duration-200"
className="transition-opacity"
```

**Components using transitions:**
- All button components (hover states)
- Card components (hover lift, shadow)
- Modal backdrops (fade in/out)
- Sidebar (slide animation)
- Tabs (color changes)
- Form inputs (focus states)
- Status badges (hover)

**Issue:** Inconsistent duration values (150ms, 200ms, 300ms)  
**Fix:** Use motion tokens: `duration-[var(--dur-fast)]`

### 2. Hover Animations

**Card Hover Pattern:**
```tsx
className="hover:shadow-md hover:scale-[1.02] transition-all duration-200"
```

**Used in:**
- DashboardCard.tsx
- BlankCard.tsx
- ClientCard.tsx
- Project cards
- Package cards

**Button Hover Pattern:**
```tsx
className="hover:bg-brand-accent-hover active:scale-95 transition-all"
```

**Issue:** Some hovers work on mobile (sticky hover states)  
**Fix:** Wrap in `@media (hover: hover)` query

### 3. Loading Spinners

**Pattern 1: Tailwind Spin**
```tsx
<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent"></div>
```
**Locations:** 15+ loading fallbacks in routes

**Pattern 2: Custom Spinner**
```tsx
// From spinner.css
.effect-1 { animation: rotate 1s ease infinite; }
.effect-2 { animation: rotateOpacity 1s ease infinite 0.1s; }
.effect-3 { animation: rotateOpacity 1s ease infinite 0.2s; }
```
**Location:** `spinner.css` (root)  
**Status:** ❌ File exists but not used

**Recommendation:** Standardize on one spinner pattern

### 4. Active/Press States

**Button Press:**
```tsx
className="active:scale-[0.98] transition-transform"
className="active:scale-95 duration-150"
```

**Card Press (mobile):**
```tsx
className="active:scale-[0.98]"
```

**Issue:** No haptic feedback API for mobile  
**Recommendation:** Add Capacitor Haptics

## Animation Opportunities (60+ Found)

### Priority 1: Modal & Dialog Animations

**All modals currently have instant appear/disappear:**

```tsx
// Current (no animation)
{isOpen && <div className="modal">...</div>}

// Should be (with framer-motion)
<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
    >
      ...
    </motion.div>
  )}
</AnimatePresence>
```

**Apply to:**
1. ClientDetailModal.tsx
2. ClientForm.tsx (modal variant)
3. FinanceFormModal.tsx
4. ChatModal.tsx
5. All confirmation dialogs
6. BillingChatModal.tsx
7. ClientDocumentModal.tsx
8. ClientTransactionEditModal.tsx
9. FinanceHistoryModal.tsx
10. FinanceStatDetailModal.tsx
11. InvoiceFormModal.tsx
12. ShareMessageModal.tsx
13. Settings modals (15+ total)

**Total:** 25+ modals need animations

### Priority 2: List Stagger Animations

**Current:** All list items appear at once
**Should:** Stagger 30ms per item for smooth entrance

**Pattern:**
```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.03 }}
>
  <ListItem />
</motion.div>
```

**Apply to:**
1. Client list (ClientTableView.tsx)
2. Project list
3. Team member list
4. Notification list (NotificationCenter.tsx)
5. Finance transaction list
6. Package catalog items
7. Invoice list
8. Lead list
9. Payment history
10. Chat message list

**Total:** 10 list views need stagger

### Priority 3: Tab Switching Animations

**Current:** Instant content swap
**Should:** Crossfade with 150ms overlap

**Pattern:**
```tsx
<AnimatePresence mode="wait">
  <motion.div
    key={activeTab}
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.15 }}
  >
    <TabContent />
  </motion.div>
</AnimatePresence>
```

**Apply to:**
1. FinanceTabs.tsx (5 tabs)
2. Client detail tabs (Info, Dues, Finance)
3. Dashboard sections
4. Settings page tabs
5. Project detail tabs

**Total:** 5 tab systems need animations

### Priority 4: Number Counter Animations

**Current:** Numbers update instantly
**Should:** Animate from old value to new value

**Pattern:**
```tsx
<motion.span
  key={value}
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {value}
</motion.span>
```

**Or use a counter library like react-countup**

**Apply to:**
1. All ModernStatCard numbers
2. Dashboard KPI cards
3. Financial summary totals
4. Client stats (total clients, revenue)
5. Project counts
6. Notification badge counts

**Total:** 30+ number displays need animation

### Priority 5: Toast Notification Animation

**Current:** `src/App.tsx` (lines 342-371) - instant appear
**Should:** Slide in from top with spring bounce

**Pattern (Sonner recommended):**
```tsx
import { toast, Toaster } from 'sonner'

// Replace global notification with Sonner
<Toaster position="top-center" />

// Usage
toast.success('Client saved!')
toast.error('Payment failed')
toast.promise(promise, { loading: 'Saving...', success: 'Saved!', error: 'Error' })
```

**Benefits:**
- Multiple toasts
- Queue system
- Action buttons
- Rich content
- Promise toasts
- Auto-dismiss with pause on hover

### Priority 6: Form Validation Animations

**Current:** Error text just appears
**Should:** Slide down + shake on error

**Pattern:**
```tsx
<AnimatePresence>
  {error && (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto', x: [0, -10, 10, -10, 0] }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      className="text-red-600 text-sm"
    >
      {error}
    </motion.div>
  )}
</AnimatePresence>
```

**Apply to:** All form components (20+ forms)

### Priority 7: Loading States

**Current:** Most loading states are instant or basic spinners  
**Should:** Skeleton screens that match content layout

**Pattern:**
```tsx
// Skeleton component
<div className="animate-pulse">
  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
</div>

// Or use existing skeleton-loading animation
<div className="skeleton-loading h-20 rounded-xl"></div>
```

**Apply to:**
1. Table loading (show skeleton rows)
2. Card loading (show skeleton cards)
3. Stat card loading (show skeleton numbers)
4. Form loading (show skeleton inputs)
5. Image loading (blur-up effect)

**Total:** 15 loading states need skeletons

### Priority 8: Progress Bar Animations

**Current:** Progress bars are static or jump to value
**Should:** Animate fill with easing

**Pattern:**
```tsx
<motion.div
  className="bg-brand-accent h-2 rounded-full"
  initial={{ width: 0 }}
  animate={{ width: `${percentage}%` }}
  transition={{ duration: 0.6, ease: "easeOut" }}
/>
```

**Apply to:**
1. Project progress indicators
2. File upload progress
3. Form completion progress
4. Payment progress

### Priority 9: Accordion Animations

**Current:** `NavCollapse.tsx` uses MUI Collapse (smooth)  
**Issue:** Other accordions don't have smooth height

**Pattern (without JS):**
```tsx
<div className={`grid transition-all duration-300 ${
  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
}`}>
  <div className="overflow-hidden">
    <div className="p-4">Content</div>
  </div>
</div>
```

**Apply to:**
1. MobileProgressiveDisclosure.tsx (uses toggle, no animation)
2. FAQ sections
3. Filter panels
4. Settings sections

### Priority 10: Status Badge Transitions

**Current:** Status badges have over-animated hover  
**Should:** Smooth color transitions only on actual state change

**Pattern:**
```tsx
<motion.span
  key={status}
  animate={{ backgroundColor: statusColors[status] }}
  transition={{ duration: 0.3 }}
  className="status-badge"
>
  {status}
</motion.span>
```

**Remove:** Hover scale/lift effects on badges  
**Keep:** Color transitions on status updates

## Over-Animated Elements (Remove/Reduce)

### 1. Status Badge Hovers

**Location:** `src/index.css` (lines 909-928)

```css
/* REMOVE THIS */
.status-badge:hover {
  @apply scale-110 -translate-y-0.5;
  filter: brightness(1.1);
}

/* Status badges should be static indicators, not interactive */
```

**Action:** Remove all hover effects from status badges

### 2. Unnecessary Pulse Animations

**Found in:**
- Decorative icons with `animate-pulse`
- Non-loading indicators

**Keep pulse for:**
- Loading states only
- Recording indicators
- Live status indicators

**Remove pulse from:**
- Static icons
- Completed status
- Informational badges

### 3. Excessive Card Hovers

**Issue:** Every card has hover lift, even non-clickable cards

**Pattern to remove:**
```tsx
// If card is NOT clickable
className="hover:shadow-lg hover:-translate-y-1" // REMOVE
```

**Keep hover for:**
- Clickable cards only
- Link cards
- Interactive elements

**Rule:** If `onClick` exists → animate. If static display → no animation.

### 4. Keyboard Navigation Triggers

**Issue:** Tab key navigation triggers hover animations

**Fix:**
```css
/* OLD (wrong) */
.card:hover { transform: translateY(-4px); }

/* NEW (correct) */
.card:hover:not(:focus-visible) { transform: translateY(-4px); }
.card:focus-visible { outline: 2px solid var(--color-accent); }
```

## Animation Implementation Plan

### Phase 1: Foundation (Sprint 1)

**Install Dependencies:**
```bash
npm install framer-motion@11
npm install sonner  # Toast notifications
npm install react-countup  # Optional for number animations
```

**Setup:**
1. Create animation utility file
2. Define motion presets
3. Set up Sonner toaster
4. Document patterns

**Files to create:**
```typescript
// src/utils/animations.ts
export const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 }
}

export const listItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.03 }
  })
}

export const transition = {
  fast: { duration: 0.18 },
  base: { duration: 0.22 },
  slow: { duration: 0.32 },
  spring: { type: "spring", damping: 20, stiffness: 300 }
}
```

### Phase 2: Modals & Dialogs (Sprint 2)

**Migrate 25+ modals to use framer-motion:**
1. Create `<AnimatedModal>` wrapper component
2. Replace all modal implementations
3. Add backdrop animations
4. Test keyboard navigation

**Pattern:**
```tsx
// src/ui/Modal.tsx
export function Modal({ isOpen, onClose, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
```

### Phase 3: Lists & Content (Sprint 2-3)

**Add stagger animations to 10 list views:**
1. Wrap list items with motion.div
2. Add custom delay per index
3. Test performance with large lists (>100 items)
4. Add `layoutId` for reordering animations

**Pattern:**
```tsx
{items.map((item, index) => (
  <motion.div
    key={item.id}
    custom={index}
    initial="hidden"
    animate="visible"
    variants={listItemVariants}
    layout
  >
    <ItemCard {...item} />
  </motion.div>
))}
```

### Phase 4: Tabs & Transitions (Sprint 3)

**Add crossfade to 5 tab systems:**
1. Wrap tab content in AnimatePresence
2. Use `mode="wait"` for clean transitions
3. Add direction-aware transitions (left/right)

### Phase 5: Microinteractions (Sprint 4)

**Add small delights:**
1. Number counters on stats
2. Button ripple effects
3. Form validation shake
4. Progress bar fills
5. Status transitions

### Phase 6: Loading States (Sprint 4)

**Replace all spinners with skeletons:**
1. Create skeleton components
2. Match skeleton to content layout
3. Add shimmer effect
4. Implement blur-up for images

### Phase 7: Polish & Optimize (Sprint 5)

**Cleanup:**
1. Remove over-animations
2. Add `prefers-reduced-motion` support
3. Optimize animation performance
4. Add haptic feedback (mobile)
5. Test on slow devices

## Performance Considerations

### Bundle Size Impact

**framer-motion:** ~60KB minified + gzipped  
**Sonner:** ~15KB minified + gzipped  
**Total added:** ~75KB

**Removed (MUI components):** ~400KB  
**Net savings:** ~325KB

### Animation Performance

**Use GPU-accelerated properties only:**
- ✅ `transform` (translate, scale, rotate)
- ✅ `opacity`
- ❌ `width`, `height`, `left`, `top`, `margin`, `padding`

**Optimize with:**
```tsx
<motion.div
  style={{ willChange: 'transform' }}  // Hint to browser
  layoutId="unique-id"  // For layout animations
  layout="position"  // Only animate position, not size
/>
```

**For long lists:**
```tsx
// Use `initial={false}` to skip entry animation for off-screen items
<motion.div initial={false} animate={{ opacity: 1 }} />

// Or use IntersectionObserver to animate only visible items
```

### Reduced Motion Support

**Always respect user preferences:**
```tsx
import { useReducedMotion } from 'framer-motion'

function Component() {
  const shouldReduceMotion = useReducedMotion()
  
  return (
    <motion.div
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
    />
  )
}
```

**Or use CSS:**
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Current:** Already implemented in `app/index.css` ✅

## Recommended Motion Library

### Why Framer Motion?

**Pros:**
- Declarative API (React-first)
- AnimatePresence for mount/unmount
- Layout animations built-in
- Gesture support
- Spring physics
- SVG animations
- Scroll animations
- Excellent TypeScript support
- 60KB (acceptable for quality)

**Alternatives considered:**
- **react-spring:** More complex API, physics-first
- **react-transition-group:** No animations, just mount/unmount timing
- **gsap:** Not React-specific, overkill for this project
- **CSS only:** Limited, no exit animations, harder to coordinate

**Verdict:** Framer Motion is the best fit for this React project

## Summary

**Current State:**
- 100+ CSS transitions (good foundation)
- 6 keyframe animations (underused)
- Motion tokens defined (great!)
- No animation library (limitation)

**Opportunities:**
- 25 modals need entry/exit animations
- 10 lists need stagger animations
- 5 tab systems need crossfade
- 30+ numbers need counter animations
- All loading states need skeletons

**Cleanup:**
- Remove 15+ over-animated hovers
- Standardize spinner pattern
- Remove unused animation classes
- Fix sticky hover states on mobile

**Implementation:**
- 5 sprints total
- Install framer-motion + Sonner
- Migrate modals first (highest impact)
- Add skeletons for loading states
- Polish microinteractions last

**Expected Outcome:**
- More professional feel
- Better perceived performance
- Smoother interactions
- Smaller bundle (-325KB net)
- Consistent animation language
