# DG-OS UI Event and State Guide

- Status: supporting engineering guide
- Last reviewed: 4 August 2026

This guide explains the reasoning behind UI state and event management, then shows how those
principles are applied in DG-OS. The executable state-machine catalogue and architecture manifest
remain authoritative when this guide and the code differ.

## 1) First Principles

### 1.1 UI as a Function of State

In React, rendered UI is a projection of current state.

- State changes
- React re-renders
- UI updates

If the UI can change, there must be a state variable (or derived value) that explains that change.

### 1.2 Single Source of Truth

For any behavior, keep one canonical owner of state.

Examples:

- `DesktopWorkspace` owns which desktop windows are open/focused.
- `MacToolbar` owns which dropdown menu is open.
- `NetworkApp` owns local filter/search/view mode.

When multiple places own the same truth, bugs appear (stale menus, mismatched focus, duplicated logic).

### 1.3 Events as Intent

An event should represent intent, not implementation.

- Good: `OPEN_WINDOW: projects`
- Bad: “find DOM node and set class + scroll + force focus”

Intent events let you change implementation later without changing every caller.

### 1.4 Reducers for Stateful Flows

When state transitions have rules, use a reducer.

- Current state + action -> next state
- Deterministic
- Easy to test
- Easy to reason about

That is why desktop shell behavior is in reducer/services rather than ad-hoc `useState` updates everywhere.

### 1.5 Side Effects Should Be Isolated

Pure state transitions should stay pure.

- Reducers: no `window.location`, no DOM mutations, no timers
- Side effects: in services/effects/handlers

This separation makes logic testable and avoids hidden coupling.

---

## 2) Mental Model Used in This App

The app uses a layered model:

1. **Intent layer** (menu clicks, dock clicks, keyboard-like actions)
2. **Event layer** (custom browser events for desktop shell communication)
3. **State layer** (reducer-managed desktop state)
4. **Reaction layer** (handlers that turn menu-event payloads into concrete local actions)
5. **UI layer** (React components render from current state)

Think of it as:

`User intent -> typed action/event -> reducer/handler -> state/effect -> render`

---

## 3) Where Each Layer Lives in DG-OS

## 3.1 Core Desktop State (Reducer)

- [`src/services/desktopShellReducer.ts`](../../src/services/desktopShellReducer.ts)
- [`src/services/desktopWindowService.ts`](../../src/services/desktopWindowService.ts)

What this does:

- Defines window open/focus rules
- Handles `OPEN_WINDOW`, `TOGGLE_WINDOW`, `FOCUS_APP`, `CLOSE_WINDOW`
- Keeps transitions predictable

Why it matters:

- One canonical state machine for desktop windows
- Fewer race conditions between toolbar/dock/windows

## 3.2 Event Bus (Custom Events)

- [`src/services/desktopEvents.ts`](../../src/services/desktopEvents.ts)

What this does:

- Defines typed custom event names
- Wraps `dispatchEvent` + listener registration
- Carries intent payloads across components

Why it matters:

- Decouples sender from receiver
- Dock, toolbar, and workspace can evolve independently

## 3.3 Navigation + Open Behavior Services

- [`src/services/navigationService.ts`](../../src/services/navigationService.ts)
- [`src/services/appOpenHandlers.ts`](../../src/services/appOpenHandlers.ts)
- [`src/services/terminalGuideService.ts`](../../src/services/terminalGuideService.ts)

What this does:

- Normalizes route behavior (`/desktop` shell vs direct app pages)
- Opens windows in-shell or navigates when outside shell
- Centralizes “smart open + jump” behavior for section menus

Why it matters:

- Removes route/focus branching from UI components
- Prevents duplicated brittle logic

## 3.4 Menubar Intent & Reaction Split

- Intent emitters: [`src/services/menubarActions.ts`](../../src/services/menubarActions.ts)
- Reaction handlers: [`src/services/menuActionHandlers.ts`](../../src/services/menuActionHandlers.ts)

What this does:

- “Intent” functions emit semantic actions (`set_filter`, `download`, `verify_profile`, etc.)
- Handler functions interpret payload and call concrete state setters/effects

Why it matters:

- Clear boundary between _what user wants_ and _how component reacts_
- Easier unit + integration testing

## 3.5 UI Components as Thin Orchestrators

- Toolbar: [`src/components/global/MacToolbar.tsx`](../../src/components/global/MacToolbar.tsx)
- Desktop shell: [`src/components/global/DesktopWorkspace.tsx`](../../src/components/global/DesktopWorkspace.tsx)
- Window surface: [`src/components/global/DraggableWindow.tsx`](../../src/components/global/DraggableWindow.tsx)
- App modules: `NetworkApp`, `ResumeApp`, `AgentsTerminal`

Best practice applied:

- Components mostly compose services/handlers
- Complex branching extracted into service modules
- UI remains readable

---

## 4) Why You Need This Architecture

Without explicit state/event architecture:

- Menu context gets stale after close/focus changes
- Route behavior diverges between desktop shell and direct app pages
- Same logic gets copied into toolbar/dock/components
- Testing becomes mostly manual

With this architecture:

- State transitions are explicit and testable
- Event-driven interactions are composable
- Adding features (new app, new menu action) is low-risk

---

## 5) Best Practices Checklist (Practical)

## 5.1 Use Reducers When

- You have multiple related state fields
- Actions have transition rules
- You need predictable transitions

## 5.2 Use Services When

- Logic is reused by multiple components
- Logic depends on route/environment
- Logic is mostly imperative (open, navigate, copy, emit, focus)

## 5.3 Keep Events Typed

- Event name constants
- Typed payload shapes
- Validate action payloads in handlers

## 5.4 Avoid Business Logic in JSX

- JSX should mostly render and wire handlers
- Extract if/else-heavy branching out to services

## 5.5 Test by Layer

- **Unit tests** for pure helpers/reducers/services
- **Integration-style tests** for intent -> event -> reaction
- Minimal DOM coupling for behavioral correctness

---

## 6) Testing Strategy Used Here

Representative test files:

- Reducer transitions:
  - [`tests/desktopShellReducer.test.ts`](../../tests/desktopShellReducer.test.ts)
- Event bus contracts:
  - [`tests/desktopEvents.test.ts`](../../tests/desktopEvents.test.ts)
- Menubar intent emitters:
  - [`tests/menubarActions.test.ts`](../../tests/menubarActions.test.ts)
- Reaction handlers:
  - [`tests/menuActionHandlers.test.ts`](../../tests/menuActionHandlers.test.ts)
- Intent->reaction integration:
  - [`tests/menuActionIntegration.test.ts`](../../tests/menuActionIntegration.test.ts)
- Open/navigate routing logic:
  - [`tests/appOpenHandlers.test.ts`](../../tests/appOpenHandlers.test.ts)
- Profile Agent help navigation:
  - [`tests/terminalGuideService.test.ts`](../../tests/terminalGuideService.test.ts)
- Clipboard fallback behavior:
  - [`tests/clipboardService.test.ts`](../../tests/clipboardService.test.ts)

---

## 7) Common Pitfalls (and Fixes)

### Pitfall: Stale menu context after closing a window

Cause:

- Listening only to focus events, not full desktop state updates.

Fix:

- Listen to both app focus and desktop state signals in toolbar.

### Pitfall: Duplicate route-open logic in many places

Cause:

- Direct `window.location` checks in components.

Fix:

- Centralize with route-aware open services.

### Pitfall: “View” menu items that do nothing unless app is already open

Cause:

- Scroll/jump actions without open-or-navigate fallback.

Fix:

- “Smart open then jump” handlers (e.g. workbench sections).

---

## 8) Learning Path (What to Study Next)

1. React state fundamentals (`useState`, `useReducer`, lifting state)
2. Side-effects model (`useEffect`) and dependency correctness
3. Domain-driven UI service boundaries (pure vs impure code)
4. Event-driven architecture in frontend apps
5. Testing pyramid for frontend: unit/integration/e2e

Suggested sequence in this repo:

1. Read reducer + window service first
2. Read event bus second
3. Read toolbar service calls third
4. Read tests that map to each service
5. Then implement one new menu action end-to-end yourself

---

## Desktop clock

The menu bar renders an empty clock on the server and during the first client render.
After mounting, it reads the visitor’s clock, refreshes every minute and releases its timer on
unmount. A time zone difference or a change of minute during loading must never cause React
to replace the toolbar.

## Profile opening navigation invariants

- Browser portfolio pages share BrowserReadingLayout for metadata, mobile reading and the
  no-JavaScript fallback. They resolve the same reviewed public records through the portfolio
  presentation selector; Workbench data and approved CV inputs are unchanged.
- A portfolio page can supply a Browser page descriptor and authored content to HomeDesktop.
  The same CreativeBrowserWindow and DraggableWindow own its visible frame and close behavior.
  Every Browser page, including the platform home and profile landing pages, opts into a CSS-fitted
  initial frame. Content is visible before the Browser island hydrates; React then takes over the
  same measured geometry. The CSS and window fallback inset match DesktopDock's 96px minimum;
  the Dock still supplies measured bounds when needed. First-paint visibility does not activate
  client controls. Other windows keep their existing position-before-reveal behavior.
  Entrance animations remain unchanged.
  On that page, DesktopDock receives the exact Browser path and toggles the existing Browser
  instead of navigating to the platform home. No Dock item or profile module is added.
- The OneSuite direct route opens Dessi's Work with the shared menubar and Dock. Closing and
  reopening the Browser retains the route and creates a fresh, locked demonstration. The
  mobile route uses compact reading; desktop without JavaScript has a static reading fallback.
  Profile content, other OS apps, menus, and CV destinations retain their behavior.

- Dessi's opening Selected work action uses the Browser portfolio route `/@dessi/work`.
  It leads to the OneSuite case inside the same Browser shell; both the Browser back control
  and case back links return to Selected work. The portfolio uses ordinary document links,
  preserving native history and no-JavaScript reading. Workbench remains an independent OS
  app at `/@dessi/workbench`, reachable from the Dock and existing app links.
- Dessi's opening Download CV action uses the
  selected profile's approved primary CV PDF. The PDF downloads directly rather than opening
  the Resume app. Both actions remain visible before scrolling on desktop and phone.
- The Browser's Explore desktop action invokes its existing close handler. Browser open state
  remains owned by HomeDesktop, and the Dock can reopen it. The platform home and other
  profiles retain their existing presentation; the phone profile retains its mobile navigation.
- Browser close, hide, tab-close, back and reload buttons, Explore desktop, and platform diagram
  selectors are natively disabled in server-rendered HTML and the initial client render. Each
  component enables its actions only after hydration commits; reopening follows the same rule.
  Native links, including Selected work, profile entry and Download CV, remain usable throughout.

## Mobile presentation invariants

- The mobile profile reuses Creative Machine Monitor modes and artwork. Selecting Understand,
  Imagine or Build changes only the displayed process, highlighted nodes and explanation; it
  never changes approved records, evidence scope or publication state.
- Monitor process controls are natively disabled in server-rendered HTML and the initial client
  render. They become enabled only after React commits and the keyboard handler is attached.
  Until then, the initial Understand view remains readable and early taps cannot imply a selection.
- Profile module links and return navigation retain the selected handle. The Profile Agent link
  remains explicitly Dessi-only while its route is a compatibility surface.
- Native disclosures reveal the same approved project evidence and record context on demand.
  The mobile default is collapsed; desktop retains expanded project details. Content remains
  readable without model access, and disclosure navigation works without JavaScript.
- `/mobile` and `/mobile/lock` are Dessi compatibility aliases for `/@dessi`. Mobile visitors to
  `/apps/terminal` reach the existing Profile Agent directly, without an unlock screen.
- The mobile header identifies the platform, profile return destination and module navigation.
  It has no simulated device status bar or lock state.

## 9) External References

Core React:

- React docs: [State: A Component’s Memory](https://react.dev/learn/state-a-components-memory)
- React docs: [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer)
- React docs: [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)

TypeScript:

- TypeScript handbook: [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- TypeScript handbook: [Unions and Intersections](https://www.typescriptlang.org/docs/handbook/unions-and-intersections.html)

Architecture & patterns:

- Redux style guide (applies broadly beyond Redux): [Redux Style Guide](https://redux.js.org/style-guide/)
- Martin Fowler: [Event-Driven Architecture](https://martinfowler.com/articles/201701-event-driven.html)

Testing:

- Vitest docs: [Getting Started](https://vitest.dev/guide/)
- Testing Library guiding principles (for UI-level tests): [Guiding Principles](https://testing-library.com/docs/guiding-principles)

---

## 10) Practical Rule of Thumb

When adding a feature:

1. Define intent (`what user means`)
2. Define state transition (`what changes`)
3. Define side-effects (`what to trigger`)
4. Keep component thin
5. Add tests for both unit logic and integration path

If you follow this cycle, the app stays fast to change and hard to break.
