# Development workflow

## Environments

- TEST is the default place for new work.
- Production is separate and changes only after explicit approval.
- Do not modify RADAR, Fonbet or BetCity resources while working on NAYTIX.

## Cost controls

- Start with Cloudflare Free capabilities.
- Do not upgrade plans, enable paid products, add paid AI models, or create billable resources without explicit approval.
- Treat usage limits and third-party API terms as design constraints.

## Delivery expectations

For each meaningful change:
1. Implement it in TEST first.
2. Run available checks.
3. Report what changed and what remains incomplete.
4. Wait for approval before production transfer.

## Important launch gate

Before public launch, verify reachability and usability from Russia without a VPN. VPN-based development testing does not satisfy this requirement.
