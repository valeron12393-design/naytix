# NAYTIX

**NAYTIX (Найтикс)** is a real-world search assistant for Russia. It helps people find a practical way to get what they need: buy a product, rent equipment, find a service or specialist, arrange delivery, or locate a compatible alternative.

## Product principles

- Search for real ways to satisfy a request, not just pages and links.
- Understand natural-language requests and infer the intent.
- Select relevant sources and search them in parallel where legally and technically available.
- Prefer nearby offers when appropriate, then expand geography and online delivery.
- Show price, seller, distance, delivery, freshness, and confidence in availability.
- Never present unverified stock or availability as confirmed.
- Support image-based search, comparisons, saved searches and alerts.
- Expand the search when the first results are empty, including compatible alternatives and specialist sources.

## Initial market

Russia only. Public launch requires a separate check that the service works for users in Russia without a VPN. VPN use is acceptable during development and testing.

## Brand and interface

- Name: NAYTIX
- Palette: black, blue, light blue, white
- Main interface: light theme with a white background
- Black: primary text and contrast
- Blue: primary actions and navigation
- Light blue: highlights and secondary accents

## Platform plan

One backend and one data model for:
- Responsive web app for desktop and iPhone
- Dedicated Android APK (not a basic WebView wrapper)

## Development workflow

- GitHub repository: this repository
- Cloudflare: initial test environment
- Production changes only after explicit user approval
- Keep this project isolated from RADAR, Fonbet and BetCity
- Do not enable paid Cloudflare products, paid models, or paid resources without explicit approval

## Current stage

Project foundation and initial interface scaffold. Search providers, persistence, accounts, notifications, and production deployment are not yet configured.

## TEST deployment check

The `test` branch deploys only the isolated Cloudflare Worker `naytix-test`. Production deployment is intentionally separate and requires explicit approval.
