# NAYTIX

**NAYTIX (Найтикс)** is an AI-powered real-world search assistant for Russia. People describe what they need in ordinary language; NAYTIX interprets the task, selects relevant search sources, compares actionable offers and expands the search when needed.

## Product principles
- Understand natural-language requests, context, constraints and intent rather than requiring exact keywords.
- Search for practical ways to satisfy a request: buy, rent, repair, hire, deliver, find a compatible replacement or locate rare goods.
- Select relevant sources and search them in parallel where legally and technically available.
- Prefer nearby offers when proximity matters, then expand to the region and Russia-wide delivery.
- Show price, seller, distance, delivery, freshness and confidence in availability.
- Never present unverified stock or availability as confirmed.
- Support image-based search, comparisons, saved searches and alerts.
- Expand search when initial results are empty, including compatible alternatives and specialist sources.

## Initial market
Russia only. Before public launch, verify reachability and usability from Russian networks without a VPN. VPN use during development does not satisfy this launch requirement.

## Brand and interface
NAYTIX palette: black, blue, light blue and white. Main interface is light, with a white background.

## Platform
Cloudflare Workers backend and AI, with D1 as the planned primary database and R2 for file storage if needed. One shared backend and data model for responsive web, iOS web experience and a dedicated Android application.

## Development workflow
- Single working branch: `main`.
- Every push to `main` deploys only the isolated Cloudflare TEST Worker: `naytix-test`.
- Production is separate and changes only after explicit user approval.
- Keep NAYTIX isolated from RADAR, Fonbet and BetCity.
- Do not enable paid Cloudflare products, paid models or paid resources without explicit approval.

## Current stage
The responsive interface and request API exist. The interpreter now supports a Cloudflare Workers AI binding using `@cf/zai-org/glm-4.7-flash`, with deterministic fallback if AI is unavailable. This is the first AI understanding layer, not yet the complete search agent. A source-neutral offer schema and parallel adapter orchestrator are now implemented and covered by tests. No marketplace/service adapters are connected yet, so the system does not return live offers. Persistence, accounts, image search and notifications remain future stages.
