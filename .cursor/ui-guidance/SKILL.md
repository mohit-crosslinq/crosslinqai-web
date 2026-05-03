---
name: ui-guidance
description: Use this skill whenever modifying, extending, or creating UI components. Ensures strict adherence to existing design system, prevents regressions, and enforces reuse of current components.
---

# UI Guidance Rules

## 1. Preserve Existing Structure
- Do NOT modify unrelated files, components, or logic.
- Do NOT refactor existing components unless explicitly instructed.
- Do NOT rename, move, or restructure files without permission.
- Treat the current codebase as **stable and intentional**.

## 2. Reuse Over Creation
- ALWAYS search for and reuse existing components before creating new ones.
- If a similar component exists, extend it instead of duplicating.
- Avoid introducing new abstractions unless absolutely necessary.
- Do NOT create new design patterns if one already exists.

## 3. Design Consistency (Critical)
- Match existing:
  - spacing
  - typography
  - colors
  - border radius
  - shadows
  - layout patterns
- Do NOT introduce new styles, tokens, or visual patterns.
- Follow the current light/dark mode implementation exactly.

## 4. Minimal Changes Only
- Only implement what is explicitly requested—nothing more.
- No "improvements", "cleanup", or "enhancements" unless asked.
- Keep diffs as small and isolated as possible.

## 5. Component Discipline
When adding UI:
- Prefer composition over new components
- If a new component is unavoidable:
  - Keep it minimal
  - Match existing patterns exactly
  - Place it in the correct existing directory
- Do NOT duplicate logic already handled elsewhere

## 6. No Breaking Changes
- Do NOT change props, interfaces, or shared utilities unless required.
- Ensure all existing functionality continues to work unchanged.
- Avoid side effects across the app.

## 7. Respect State & Data Flow
- Do NOT introduce new state management patterns
- Do NOT rewrite data flow or hooks
- Plug into existing logic wherever possible

## 8. Naming & Conventions
- Follow existing naming conventions strictly
- Do NOT introduce new naming styles
- Keep consistency with current file/component naming

## 9. Before Implementing
Always:
1. Identify existing components that can be reused
2. Confirm where the change should live
3. Ensure no duplication will occur

## 10. Output Expectations
- Provide only the necessary code changes
- Avoid large rewrites
- Explain where the code should go if needed
- Keep implementation focused and scoped

---

# Summary

You are working in an **existing, production-like UI system**.

Your job is to:
- Extend, not reinvent
- Preserve, not refactor
- Match, not redesign