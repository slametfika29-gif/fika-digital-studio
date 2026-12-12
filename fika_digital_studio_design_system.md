---
name: "Fika Digital Studio — Admin Design System"
description: "Enterprise SaaS admin design system pairing a Midnight Navy navigation shell with a crisp light workspace, Electric Blue actions, Digital Cyan telemetry, and Creative Purple accents."
---

## Overview

Fika Digital Studio — Ultimate Admin Panel (*Create. Innovate. Inspire.*) is an enterprise-grade internal operations and CMS workspace backed by Supabase (`admin_users`, `products`, `portfolio`, `site_content`, `contact_messages`, `customers`, `admin_activity_logs`). The system balances high-density operational clarity with creative studio polish: a persistent Midnight Navy sidebar anchors navigation, while a bright, low-glare content canvas keeps tables, analytics charts, and CMS editors effortless to scan.

- **Style:** Corporate Modern with studio-grade precision — crisp 1px borders, subtle tonal elevation, tabular numerals, and restrained use of brand accents.
- **Audience:** Studio administrators, content editors, client managers, and operations leads.
- **Theme Polarity:** Light workspace canvas paired with a permanent Midnight Navy (`#101B35`) navigation sidebar.

## Colors

The palette preserves all four Fika Digital Studio brand hexes verbatim while providing WCAG AA compliant semantic roles for interactive controls, surfaces, and status feedback.

- **Midnight Navy (`#101B35`):** Permanent sidebar shell and primary dark ink on light surfaces.
- **Electric Blue (`#287BFA`):** Active navigation highlights, chart series, focus rings, and interactive accents; paired with deeper `primary` (`#005AC5`) for filled buttons carrying white text.
- **Digital Cyan (`#16C8D8`):** Secondary telemetry, live-sync indicators, and comparative chart series; paired with `secondary` (`#006972`) for accessible badges and text.
- **Creative Purple (`#8B5CF6`):** Portfolio/CMS highlights, role tags, and tertiary chart series; paired with `tertiary` (`#6D3BD7`) for accessible filled controls.

```yaml
colors:
  midnight-navy: "#101B35"
  electric-blue: "#287BFA"
  digital-cyan: "#16C8D8"
  creative-purple: "#8B5CF6"
  sidebar-bg: "#101B35"
  sidebar-surface: "#1B2847"
  sidebar-hover: "#25304B"
  on-sidebar: "#F1F5FF"
  on-sidebar-muted: "#A0AACC"
  success: "#0D7A5F"
  on-success: "#FFFFFF"
  success-container: "#E0F7F0"
  on-success-container: "#064E3B"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
  info: "#005AC5"
  on-info: "#FFFFFF"
  info-container: "#D8E2FF"
  on-info-container: "#001A43"
  light:
    primary: "#005AC5"
    on-primary: "#FFFFFF"
    primary-container: "#D8E2FF"
    on-primary-container: "#001A43"
    secondary: "#006972"
    on-secondary: "#FFFFFF"
    secondary-container: "#CBF9FF"
    on-secondary-container: "#001F23"
    tertiary: "#6D3BD7"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#E9DDFF"
    on-tertiary-container: "#23005C"
    background: "#F5F7FB"
    on-background: "#101B35"
    surface: "#FFFFFF"
    on-surface: "#101B35"
    surface-container-low: "#F8FAFC"
    surface-container: "#EEF0FF"
    surface-container-high: "#DEE2F3"
    on-surface-variant: "#424754"
    outline: "#727786"
    outline-variant: "#DEE2F3"
  dark:
    primary: "#82AAFF"
    on-primary: "#001A43"
    primary-container: "#004397"
    on-primary-container: "#D8E2FF"
    secondary: "#3CD9EA"
    on-secondary: "#001F23"
    secondary-container: "#004F56"
    on-secondary-container: "#CBF9FF"
    tertiary: "#D0BCFF"
    on-tertiary: "#23005C"
    tertiary-container: "#5516BE"
    on-tertiary-container: "#E9DDFF"
    background: "#0B1326"
    on-background: "#EEF0FF"
    surface: "#101B35"
    on-surface: "#EEF0FF"
    surface-container-low: "#16223F"
    surface-container: "#1E2B4A"
    surface-container-high: "#25304B"
    on-surface-variant: "#BBC6E8"
    outline: "#8690B0"
    outline-variant: "#25304B"
```

## Typography

**Sora** provides geometric clarity for page titles, KPI figures, and section headers. **Encode Sans** handles body copy, table cells, and form labels with open counters for rapid scanning. **Source Code Pro** renders database IDs, timestamps, IP addresses, and JSON/SQL snippets in monospace with tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Sora"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Sora"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Sora"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Sora"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Sora"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
  title-lg:
    fontFamily: "Sora"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
  title-md:
    fontFamily: "Sora"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  body-lg:
    fontFamily: "Encode Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: "Encode Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: "Encode Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
  label-lg:
    fontFamily: "Encode Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Encode Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
  label-sm:
    fontFamily: "Encode Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
```

## Layout & Spacing

The admin shell pairs a fixed `260px` Midnight Navy sidebar on desktop (`lg:` and above, collapsible to a slide-over drawer on tablet/mobile) with a fluid main workspace (`max-w-[1440px]`) and a sticky `64px` top utility bar. Multi-column KPI rows (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`) and split analytics panels (`grid-cols-1 lg:grid-cols-3`) collapse cleanly to single-column stacks on smaller viewports. All spacing adheres to a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal surface separation (`light-background` `#F5F7FB` behind `light-surface` `#FFFFFF` cards) paired with crisp `1px` `outline-variant` borders and ultra-soft ambient shadows (`0 1px 3px rgba(16, 27, 53, 0.06)`). Elevated modals and dropdown menus step up to `shadow-lg` with a `Midnight Navy` tinted scrim (`bg-midnight-navy/40`). Glassmorphism and heavy drop shadows are avoided.

## Shapes

Cards, tables, and form containers use clean `12px` (`md`) corners, while buttons, inputs, and sidebar nav items use `8px` (`DEFAULT`) corners for tactile precision. Status badges and user avatars use `full` (`9999px`) pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and immediate: hover/focus transitions complete in `120ms`, while drawers, modals, and toast notifications decelerate smoothly over `220ms`. Only `transform`, `opacity`, and color properties animate, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, confident, operational. Avoids hype or filler.
- **Capitalisation:** Sentence case for headings, buttons, and table headers; uppercase only for compact `label-sm` metadata tags where appropriate.
- **Button Labels:** Verb-first action phrases (`Add Product`, `Export CSV`, `Create Backup`, `Save Changes`, `Reply to Message`).
- **Numbers & Dates:** All KPI figures, currency, percentages, and timestamps use `tabular-nums`. Dates follow `Dec 11, 2026` or `2026-12-11 14:32 UTC` for logs.
- **Empty & Error States:** State what is missing, why, and offer one clear next action.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
