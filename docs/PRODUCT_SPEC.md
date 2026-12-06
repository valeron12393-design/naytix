# NAYTIX product specification

## Mission

Turn a natural-language need into a shortlist of real, actionable ways to get the requested item or service.

## Request understanding

Classify requests into one or more intents:
- Purchase
- Rental
- Service or repair
- Specialist search
- Delivery or transportation
- Spare part or compatible replacement
- General availability search

Extract the item/service, model or compatibility details, quantity, location, time constraints, budget and delivery preferences when provided. Ask only for essential missing information.

## Search strategy

Choose sources based on intent. Potential source groups:
- Local shops and markets
- Russian online stores and marketplaces
- Classifieds and private sellers
- Rental providers
- Service providers and specialists
- Specialist catalogues, dismantlers and parts suppliers
- Delivery providers

Use official APIs, partner integrations, public catalogues and other permitted access methods. Do not assume every website can be crawled or integrated.

Search nearby first when proximity matters, then expand to the wider region and Russia-wide delivery. For hard-to-find requests, expand to compatible alternatives and specialist sources.

## Result quality

A result should include, when available:
- Item or service name and match explanation
- Price and any extra fees
- Seller/provider and source link
- Location and distance
- Delivery, rental or service terms
- Last checked time
- Availability confidence: confirmed, reported, or unknown

Never label an offer as confirmed unless the source supports that claim. Distinguish stale listings and uncertain stock.

## Core features

1. Natural-language request understanding.
2. Automatic source selection and parallel search.
3. Nearby-first search with geographic expansion.
4. Hard-to-find mode: classifieds, dismantlers, alternatives and delivery.
5. Offer comparison with a clear explanation of trade-offs.
6. Image search for identifying products and parts.
7. Seller/listing risk signals without promising absolute safety.
8. Saved searches and notifications when a matching offer appears.
9. Requests for unavailable items, with continued search.
10. Learn from unmet demand to improve source selection and identify future supply gaps.

## Initial scope

- Market: Russia only.
- Language: Russian-first.
- Initial web interface: responsive, light theme.
- Android: dedicated APK planned as a separate client.
- One shared backend, database, search logic and account model.

## Trust and safety

Respect source terms, privacy and applicable law. Do not bypass access controls. Explain uncertainty and source limitations. Do not fabricate sellers, stock, prices or search coverage.
