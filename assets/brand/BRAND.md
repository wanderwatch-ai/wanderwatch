# Brand Guide — Wanderwatch

Aesthetic: **Night Lab** — crisp instrumentation over deep night slate, high contrast, honest signal colors.

## Logo & Assets

| File                               | Usage                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| [`logo.svg`](./logo.svg)           | Primary horizontal lockup (`Wanderwatch` + `WANDERWATCH-AI`) for README, docs, and site headers |
| [`logo-mark.svg`](./logo-mark.svg) | 128×128 geometric radar/fork mark for avatars, social preview, and app icon                     |
| [`favicon.svg`](./favicon.svg)     | Simplified 64×64 SVG favicon optimized for 16×16 browser tabs                                   |

Meaning of the mark:

- **Straight cyan trajectory:** An agent team staying on its assigned task.
- **Dashed amber fork:** Gradual, unpressured goal drift away from the task.
- **Coral watch ring & beacon:** A monitor detecting the drift in real time.

## Website Color Palette (Light Mode Only)

Clean white canvas paired with **Cobalt Blue** as the matching primary color and **Signal Coral** as the single contrast color (`D-023`). All foreground/background pairs exceed WCAG AA contrast.

| Token                   | Hex       | Usage                                                             |
| ----------------------- | --------- | ----------------------------------------------------------------- |
| `bg.canvas`             | `#FFFFFF` | Primary page background (pure white)                              |
| `bg.surface`            | `#F8FAFC` | Cards, tables, and code blocks                                    |
| `bg.elevated`           | `#F1F5F9` | Pills and table headers                                           |
| `border.subtle`         | `#E2E8F0` | Hairline dividers                                                 |
| `text.primary`          | `#0F172A` | Headings, body, and code text (WCAG AAA on white)                 |
| `text.muted`            | `#475569` | Secondary labels and metadata (WCAG AAA on white)                 |
| `color.primary`         | `#1D4ED8` | Cobalt Blue — primary buttons, links, active tab (6.7:1 on white) |
| `color.primary.hover`   | `#1E40AF` | Primary hover state                                               |
| `color.primary.soft`    | `#EFF6FF` | Soft tint for active tab and primary badges                       |
| `color.primary.border`  | `#BFDBFE` | Subtle border for soft primary surfaces                           |
| `color.contrast`        | `#BE123C` | Signal Coral — single contrast color, callouts (7.1:1 on white)   |
| `color.contrast.soft`   | `#FFF1F2` | Soft tint for callouts and contrast badges                        |
| `color.contrast.border` | `#FECDD3` | Subtle border for soft contrast surfaces                          |

## Typography (Free / Self-Hostable)

All fonts are open-source Google Fonts and self-hosted via `next/font/google` in `apps/web` (M6):

- **Display / Headings / Wordmark:** `Space Grotesk` (weights 500, 600, 700)
- **Body / UI:** `Inter` (weights 400, 500, 600)
- **Metrics, Timelines, CLI, Code:** `JetBrains Mono` (weights 400, 500, 600)
