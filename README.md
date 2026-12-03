# Dev Jaiswal — Full-Stack Developer Portfolio

Live: https://www.devjaiswal.me/

---

## Overview

This repository contains the source code for my production portfolio.

It is intentionally designed as a systems artifact rather than a typical developer landing page.

The focus is on:

- Structured engineering thinking
- Backend-heavy architecture with frontend polish
- Deterministic UI behavior
- Clean deployment practices
- Practical system integration

The goal is to communicate engineering maturity through execution, not aesthetics.

---

## Architecture

The project is built as a modern Single Page Application:

- **Vite + React + TypeScript**
- **GSAP** for controlled motion
- **CSS variable-based theme system**
- **Vercel** for deployment
- **Serverless functions** for backend logic

There is no monolithic backend server.

All server-side logic is isolated into Vercel serverless functions.

---

## Email Pipeline (Contact Form)

The contact form is production-wired using a secure serverless flow:

