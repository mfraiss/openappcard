# OpenAppCard

AI models have model cards. Apps should have app cards.

`APPCARD.yaml` is a small file in the root folder of an app. It says what the app does, who owns it and whether it is still needed. When the person who built it leaves, the card stays.

**Status:** draft 0.1. The name is a working title, and every field may still change.

```yaml
appcard: "0.1"
name: Lunch Planner
purpose: Collects lunch orders for the Graz office.
owner:
  name: Anna Beispiel
  contact: anna@example.com
status: active
last_review: "2026-12-17"
data:
  personal_data: [contact]
```

These seven fields are required. Everything else is optional: deputy, maintainer, legal entity, department, approval, compliance and how to run the app. See [examples/valid/full.yaml](examples/valid/full.yaml).

![Example app card](docs/example-card.png)

## What is here

| Path | Content |
| --- | --- |
| [spec/SPEC-0.1.md](spec/SPEC-0.1.md) | The specification |
| [schema/appcard-0.1.schema.json](schema/appcard-0.1.schema.json) | JSON Schema to check a card |
| [examples/](examples) | Valid cards, and broken ones for testing |
| [tools/validate.mjs](tools/validate.mjs) | Checks cards |
| [tools/card.mjs](tools/card.mjs) | Draws a card as a web page |

## Try it

Needs Node.js 20 or newer.

```bash
npm install
npm test
node tools/validate.mjs examples/valid/full.yaml
node tools/card.mjs examples/valid/full.yaml card.html
```

## What a card is not

A card is a statement by its owner. It is not a security check, not a data protection review and no proof that an app complies with a law. The guide to laws in the specification is simplified and not legal advice.

## License

Not decided yet. Until then, all rights reserved.
