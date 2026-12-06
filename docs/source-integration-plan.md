# NAYTIX source integration plan

This document records what can be integrated without pretending that seller APIs are public consumer-search APIs.

## Source assessment

| Source | Official API coverage found | What it means for NAYTIX |
|---|---|---|
| Ozon | Ozon Seller API | Seller-side catalog, prices, stocks, orders and analytics. It is not a public cross-marketplace product search API. |
| Yandex Market | Partner API for sellers | Seller catalog, prices, stocks, orders and shop management. It requires seller authorization and identifies a seller's own shop. |
| Saby Retail | Retail catalog and price-list API | Useful for participating local shops after they provide an integration credential and point identifiers. |
| Avito | No official anonymous public search API verified in this assessment | Do not scrape listings or rely on undocumented endpoints. Revisit through an approved partner route or a licensed provider. |
| Third-party listing/search APIs | Commercial providers advertise Avito and marketplace search | Potentially useful, but fees, source coverage, freshness, terms and data rights must be checked before use. No paid provider is enabled. |

## Integration order

1. Build a provider-neutral result model and adapter interface.
2. Start with local sellers and service providers that can authorize a supported catalog or price feed.
3. Add official seller integrations only for merchants who explicitly connect their own accounts.
4. Evaluate licensed search providers for broad consumer-market coverage only after checking price, terms, freshness and Russian availability.
5. Keep unavailable or unverified inventory clearly labelled. Never scrape behind login, bypass access controls, or present cached stock as live.

## Normalized offer fields

Every adapter should return the same shape:

- `source`, `sourceItemId`, `title`, `url`
- `price`, `currency`, `priceType` (fixed, from, range, negotiable)
- `sellerName`, `sellerType`, `sellerUrl`
- `location`, `distanceKm` (only when actually calculated)
- `availability` (confirmed, reported, unknown)
- `availabilityCheckedAt`, `fetchedAt`
- `delivery`, `rentalTerms`, `condition`
- `confidence` and `confidenceReasons`

The API must preserve source links and timestamps. Unknown fields stay null; they are never guessed.

## Current limitation

The initial NAYTIX API understands the request but does not yet query marketplaces. No source credentials or paid API subscriptions have been added. The next implementation step is the adapter/result pipeline, followed by the first authorized source.
