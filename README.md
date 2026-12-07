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
The responsive interface and request API exist. The interpreter now supports a Cloudflare Workers AI binding using `@cf/zai-org/glm-4.7-flash`, with deterministic fallback if AI is unavailable. This is the first AI understanding layer, not yet the complete search agent. A source-neutral offer schema, parallel adapter orchestrator, marketplace-first search planner and live public-web search adapters are implemented. The first live provider is Firecrawl Search in keyless mode: no API key, account, card or paid subscription is required to start; keyless access is rate-limited. Each purchase search runs separate domain-filtered searches for Ozon, Wildberries and Avito in parallel, localized to Russia or the supplied city. Results are filtered to the expected marketplace domains, normalized and shown with source links. Price is extracted only when present in the search result text; availability remains unconfirmed until checked on the seller page. Persistence, accounts, image search and notifications remain future stages.


## First-priority marketplaces
- Ozon, Wildberries and Avito are the initial search targets.
- The `/api/search-plan` endpoint creates source-specific search queries and geography expansion from the interpreted request.
- Avito is prioritized for rentals and services; all three marketplaces are included for product purchases.
- The planner does not claim to have searched or found offers. Live retrieval requires an approved search provider and compliant source access. No scraping of authenticated seller portals, cookies, CAPTCHAs or anti-bot controls.

TEST deployment verification: TinyFish API credentials are read from the `TINYFISH_API_KEY` GitHub Actions secret and are never committed to the repository.
