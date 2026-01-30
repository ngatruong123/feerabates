# Antigravity Kit: UI UX Pro Max Design Draft

## 1. Introduction
This document outlines the **UI UX Pro Max** standards—a premium, high-fidelity design system for the Antigravity Kit. It focuses on modern aesthetics, deep user engagement, and performance-conscious visuals.

## 2. The "Pro Max" Standard

### 💎 Core Philosophy
*   **Depth & Layering**: Use "Z-Axis" design. Elements shouldn't just sit on a page; they should float, stack, and interact with depth using shadows and blurs.
*   **Fluid Motion**: Every interaction must have a reaction. No rigid state changes; use spring physics for hover, drag, and click events.
*   **Content-First Clarity**: Maximum contrast, ample whitespace (8pt grid system), and typography that commands hierarchy without shouting.

### 🎨 Visual Language
*   **Color Palette (Adaptive Slate)**:
    *   *Primary*: Electric Indigo (`#6366f1`) to Deep Violet (`#8b5cf6`).
    *   *Surface*: Translucent White (Light Mode) / Midnight Glass (Dark Mode).
    *   *Accents*: Neon gradients for active states.
*   **Glassmorphism 2.0**:
    *   High backdrop-blur (20px+).
    *   Subtle white/noise overlay for texture.
    *   1px border gradients (to mimic light catching edges).
*   **Typography**:
    *   Headings: **Inter** or **Outfit** (Bold, Tight tracking).
    *   Body: **Inter** (Regular, Medium).
    *   *Rule*: Never use pure black (`#000`). Use `#0f172a` (Slate 900).

## 3. Dashboard Design Specification

### Layout Structure
A hybrid layout combining a persistent glass-sidebar with a floating dynamic workspace.

1.  **Sidebar (Left)**
    *   *Style*: Frosted glass, 280px wide.
    *   *Elements*: Logo (Animated), Navigation (Pill-shaped active states), User Profile (Bottom).
2.  **Top Bar**
    *   *Style*: Invisible background that blurs on scroll.
    *   *Elements*: Global Search (CMD+K), Notifications (Bell with pulse), Contextual Actions.
3.  **Main Workspace**
    *   *Style*: Grid/Masonry layout.
    *   *Background*: Subtle mesh gradient blobs moving very slowly in the background.

### Key Components

#### A. The "Hero" Stats Cards
Instead of flat boxes, these are "windows" into data.
*   *Visual*: Glass container, faint inner glow.
*   *Content*: Big number (72pt), micro-chart (sparkline) in background.

#### B. The "Creation" Hub
A central action area for the user's primary task (e.g., Creating a Mockup).
*   *Visual*: Large card with a dashed border (if empty) or a rich preview.
*   *Interaction*: On hover, the border glows and "Scale Up" animation triggers.

#### C. Recent Activity Stream
*   *Visual*: Timeline with connecting lines.
*   *Icons*: Floating circle icons with soft shadows.

## 4. Implementation Tech Stack (Recommended)
*   **Framework**: React (Next.js) or Vue (Nuxt).
*   **Styling**: Tailwind CSS + `framermotion` (for React) or `AutoAnimate`.
*   **UI Library**: Custom components built on `radix-ui` or `shadcn/ui` (highly customized).

---
*Created by Antigravity Agent*
