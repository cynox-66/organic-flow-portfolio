

# 🌊 Immersive Developer Portfolio — Implementation Plan

A cinematic, scroll-driven developer portfolio built with React + Vite, GSAP ScrollTrigger, Lenis smooth scrolling, and Tailwind CSS. The experience flows like a river of information — organic, layered, and narrative-driven.

---

## 🎨 Design System

- **Base:** Warm off-white (#FAF9F6)
- **Accent palette:** Peach (#FFB7A5), Soft Yellow (#FFD966), Warm Red (#FF5C5C)
- **Style:** Soft gradients, organic blob shapes, no rigid grids or sharp black contrasts
- **Typography:** Large, expressive, variable-weight type hierarchy

---

## 🧱 Core Architecture

### Smooth Scrolling Foundation
- Lenis for buttery smooth scroll behavior
- GSAP ScrollTrigger synced with Lenis scroll proxy
- All animations driven by scroll progress (scrub-based)

---

## 📐 Sections & Experience Flow

### 1. Hero — Full-Viewport Narrative Entry
- Large expressive headline split into animated lines that shift on scroll
- Morphing gradient blob background with parallax depth layers
- CTA fades in with upward drift motion
- Fills the entire viewport as a dramatic opening

### 2. Flowing Transition — SVG Wave Divider
- Organic curve masks between every section
- Sections visually blend into each other with layered overlap effects
- No hard horizontal lines anywhere

### 3. About / Philosophy — Horizontal Storytelling
- Horizontal scroll sequence triggered inside vertical scroll (pinned section)
- Text reveals progressively as you scroll
- Typography scales and shifts dynamically
- Background gently transitions from peach tint → yellow tint

### 4. Projects — Full-Viewport Showcases (3 projects)
- Each project occupies nearly full viewport height — NO small cards
- Large project titles with background motion text
- Project info slides in from different directions per project
- Subtle background gradient changes between projects
- At least one project uses a pinned scrolling sequence
- Clip-path reveal animations for project transitions

### 5. Skills — Floating Organic Elements
- Skills float in organic, non-grid positions
- Soft background blob shapes
- On scroll, elements rearrange smoothly with parallax offset
- No lists, no grids — everything feels placed by hand

### 6. Contact — Cinematic Ending
- Background transitions into warm red gradient
- Big centered closing statement with fade-in + upward motion
- Subtle grain texture overlay
- Working contact form that sends emails (via Supabase Edge Function + Resend)

---

## ⚙️ Technical Implementation

- **GSAP Timelines** with ScrollTrigger scrub effects throughout
- **Clip-path animations** for section reveals
- **Lenis + ScrollTrigger** integration for scroll-synced motion
- **Responsive design** across all breakpoints
- **Performance:** Lazy-loaded heavy components, optimized animations
- **Clean component architecture:** Each section as its own component with co-located animation logic

---

## 📧 Contact Form Backend
- Supabase Edge Function to handle form submissions
- Email delivery via Resend API
- Client-side + server-side validation with Zod

---

## ✨ Animation Philosophy
- Smooth, intentional, elegant
- No bounce, no elastic, no chaos
- Everything flows — nothing pops
- Scroll-driven, not time-driven

