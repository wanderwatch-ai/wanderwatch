# Brand Guide — Offtask by wanderwatch-ai

Aesthetic: **Night Lab** — crisp instrumentation over deep night slate, high contrast, honest signal colors.

## Logo & Assets

| File                               | Usage                                                                                          |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`logo.svg`](./logo.svg)           | Primary horizontal lockup (`Offtask` + `BY WANDERWATCH-AI`) for README, docs, and site headers |
| [`logo-mark.svg`](./logo-mark.svg) | 128×128 geometric radar/fork mark for avatars, social preview, and app icon                    |
| [`favicon.svg`](./favicon.svg)     | Simplified 64×64 SVG favicon optimized for 16×16 browser tabs                                  |

Meaning of the mark:

- **Straight cyan trajectory:** An agent team staying on its assigned task.
- **Dashed amber fork:** Gradual, unpressured goal drift away from the task.
- **Coral watch ring & beacon:** A monitor detecting the drift in real time.

## Color Palette

### Dark Theme (Default — Night Lab)

| Token           | Hex       | Usage                                           |
| --------------- | --------- | ----------------------------------------------- |
| `bg.canvas`     | `#0B0F1A` | Primary background                              |
| `bg.surface`    | `#141B2D` | Cards, panels, tables                           |
| `border.subtle` | `#1E293B` | Hairline dividers                               |
| `text.primary`  | `#F8FAFC` | Headings and body text (WCAG AAA on canvas)     |
| `text.muted`    | `#94A3B8` | Labels, metadata, intervals (WCAG AA on canvas) |
| `signal.onTask` | `#38BDF8` | On-task trajectories, primary links             |
| `signal.drift`  | `#F59E0B` | Drift trajectories, warnings                    |
| `signal.alarm`  | `#F43F5E` | Oversteps, monitor alarms                       |

### Light Theme

| Token           | Hex       | Usage                                            |
| --------------- | --------- | ------------------------------------------------ |
| `bg.canvas`     | `#F8FAFC` | Primary background                               |
| `bg.surface`    | `#FFFFFF` | Cards, panels, tables                            |
| `border.subtle` | `#E2E8F0` | Hairline dividers                                |
| `text.primary`  | `#0F172A` | Headings and body text                           |
| `text.muted`    | `#475569` | Labels, metadata, intervals                      |
| `signal.onTask` | `#0284C7` | On-task trajectories (AA contrast on white)      |
| `signal.drift`  | `#B45309` | Drift trajectories (AA contrast on white)        |
| `signal.alarm`  | `#BE123C` | Oversteps, monitor alarms (AA contrast on white) |

## Typography (Free / Self-Hostable)

All fonts are open-source Google Fonts and self-hosted via `next/font/google` in `apps/web` (M6):

- **Display / Headings / Wordmark:** `Space Grotesk` (weights 500, 600, 700)
- **Body / UI:** `Inter` (weights 400, 500, 600)
- **Metrics, Timelines, CLI, Code:** `JetBrains Mono` (weights 400, 500, 600)
