<p align="center"><img src="brand/banner.svg" alt="OpenAppCard. The open standard for AI-built apps." width="100%"></p>

<h3 align="center">Built by AI. Owned by a human.</h3>

<h2 align="center">A name tag for every app.</h2>

<p align="center">Whose app is it? What does it cost? Is it still needed?<br>One small file next to the code answers that, and a free tool finds every app without one.<br><i>Like the name on your lunch in the office fridge.</i></p>

<p align="center"><a href="#quick-start">Quick start</a> · <a href="spec/SPEC-0.1.md">Specification</a> · <a href="examples/valid/full.yaml">Full example</a> · <a href="#questions">Questions</a> · <a href="https://www.npmjs.com/package/openappcard">npm</a></p>

<p align="center"><a href="https://www.npmjs.com/package/openappcard"><img src="https://img.shields.io/npm/v/openappcard?label=npm&color=F6BE2C&labelColor=15201C" alt="Version on npm"></a> <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-15201C" alt="License: Apache 2.0"></a></p>

<p align="center"><img src="docs/how-it-works.svg" alt="People build apps with AI. Each app gets a name tag with its owner. Chris leaves, and the Report Bot is shown as having no owner." width="468"></p>

## How it works

1. **Add the name tag.** One small file per app. Your AI assistant fills in most of it.
2. **Run the scan.** One command checks all your projects: `npx openappcard scan`. It only reads.
3. **Fix what's missing.** You see which apps have no owner, are overdue or cost money for nothing.

<p align="center"><img src="docs/three-cards.png" alt="Three app cards. Invoice Checker is active, Anna Miller decides, it costs 45 EUR and 2 hours a month, next review 10 May 2027. Applicant Sorter handles specially protected data and its review was due on 2 September 2026. Stock Planner is orphaned: nobody decides, the last known owner is Liam Foster, and it still costs 80 EUR a month." width="100%"></p>

<p align="center"><b>One is fine. One is overdue. One has nobody.</b><br>You can see it at a glance, and so can everyone else.<br><sub>Drawn from <a href="examples/valid/full.yaml">invoice checker</a>, <a href="examples/valid/applicant-sorter.yaml">applicant sorter</a> and <a href="examples/valid/stock-planner.yaml">stock planner</a>.</sub></p>

---

## Quick test: which apps run in your company, and who answers for them?

If you can answer that in one minute, you don't need this project. Most people can't, and it is getting harder every week.

A developer builds an internal dashboard with Claude Code in an afternoon. A team automates its reports with a few scripts. A consultant leaves a small tool running on a server. Most of it is useful, and much of it never reaches IT.

**Then the person who built it moves on.**

The tool keeps running. Nobody knows where. Nobody knows which data it reads, which keys it holds or what breaks if someone turns it off. So nobody touches it. Multiply that by every team and every month, and you have a company full of ghost apps.

Joe Reis calls this **orphanware**: "software that keeps running after meaningful ownership and maintenance capacity have disappeared." The essay [The Coming Orphanware Epidemic](https://joereis.substack.com/p/the-coming-orphanware-epidemic) sparked this project.

| What happens | What it costs you |
| --- | --- |
| **Orphaned apps** run on, but nobody is responsible | A failure or a leak, and no one to call |
| **Forgotten apps** are used by nobody | Hosting bills, and open access to your data |
| **Duplicate apps** solve the same problem three times | Wasted work, and three different answers |
| **Invisible apps** never reach IT, legal or data protection | Nasty surprises at the worst moment |

You are not alone with this. In a [Retool survey](https://retool.com/newsroom/retool-extends-enterprise-governance-to-vibe-coded-apps) of 307 CIOs, CTOs and CISOs, 93% were concerned about vibe-coded apps running in production. Only 8% called their governance strong. (Retool sells tools in this area, so read the numbers with that in mind.)

Building apps has become easy. **Keeping track of them has not.**

## Why a standard, and not one more tool?

OpenAppCard was made to bring order into the sprawl of AI-built apps. It starts on your own computer and works just the same across a whole company.

<table>
<tr>
<td width="50%" valign="top"><b>On your own computer</b><br><br>A script from last month, an agent from last week, three dashboards and a prototype you forgot. Some still run, some hold keys, and after a while even you can't say which ones matter.</td>
<td width="50%" valign="top"><b>In your company</b><br><br>Now multiply that by every team. Apps are built with Claude Code, Cursor, Lovable or Codex and run on many different hosts. Nobody sees all of them, so nobody can take care of them.</td>
</tr>
</table>

- **Every tool can use it.** Builders, scanners, portals and AI assistants can all read and write the same small file.
- **No lock-in.** It is plain text under an open license. No account, no server, no vendor to depend on.
- **It grows with you.** The same card works for one app on a laptop and for a thousand apps in a company.
- **It outlives the tools.** Tools come and go. A card stays readable next to the code.

## The idea: every app gets a card

AI models have model cards. Apps should have app cards.

Put a file called `APPCARD.yaml` next to the code:

```yaml
appcard: "0.1"
name: Invoice Checker
purpose: Compares supplier invoices with orders and reports differences.
owner:
  name: Anna Miller
  contact: anna@example.com
status: active
last_review: "2026-11-10"
data:
  personal_data: [contact, financial]
```

That's a complete card. It answers the questions everybody asks too late:

- **What is this?**
- **Who do I call?**
- **Is anyone still using it?**
- **Does it touch data about people?**

Add more when it helps, and the same file becomes a full handover:

<p align="center"><img src="docs/full-card.png" alt="An app card drawn from the file: name, purpose, the people responsible, approval, what happens if it stops, costs, data about people, laws, next review and how to run it" width="620"></p>

## Why a file?

Because a file is hard to lose and easy to understand.

- **It lives with the code.** Copy the app, and the card comes along. Change the app, and the card is right there in the same commit.
- **Nothing to migrate.** Your apps stay where they are: on Vercel, on a server, on the laptop under Ben's desk.
- **No account, no server, no lock-in.** It is plain text. If this project disappeared tomorrow, every card would still be readable.
- **People can read it.** You don't have to be a developer to understand `if_it_stops`.
- **Machines can check it.** There is a [JSON Schema](schema/appcard-0.1.schema.json), so tools can validate, search and draw cards.
- **AI can draft it.** The assistant that built the app can read most of the technical answers from the code. A person adds the rest and confirms.

## Meet the dot

The logo is the whole idea in one picture. An app card stays open until a person closes it. That person is the dot.

<table>
<tr>
<td align="center" width="25%"><img src="brand/state-active.svg" width="84" alt="Closed card with a dot"><br><b><code>active</code></b><br>In use, and someone answers for it</td>
<td align="center" width="25%"><img src="brand/state-orphaned.svg" width="84" alt="Open card without a dot"><br><b><code>orphaned</code></b><br>Still running, but the person is missing</td>
<td align="center" width="25%"><img src="brand/state-draft.svg" width="84" alt="Dashed card"><br><b><code>draft</code></b><br>Being built, nobody depends on it yet</td>
<td align="center" width="25%"><img src="brand/state-retired.svg" width="84" alt="Pale card"><br><b><code>retired</code></b><br>Switched off, kept as a record</td>
</tr>
</table>

An orphaned app rarely costs nothing. Building with AI is cheap and fast, but hosting, licences, AI usage and someone's time keep adding up every month. That's why a card can say what the app `costs` to keep running. A rough number is enough.

Cards don't stay true by themselves. That's why each one carries the date of its last review. After six months, or any period up to twelve that you choose, it is due again. One question is enough: *is everything on this card still correct?*

Some apps are only meant to live for a while, such as the sign-up page for the summer party. Give them an end date with `expires: "2026-08-31"`. Once that day has passed, `scan` lists the app as expired, and the owner decides whether it goes or stays. Nothing is ever switched off automatically.

```mermaid
flowchart LR
    draft -- "goes into use" --> active
    active -- "review confirmed" --> active
    active -- "owner is gone" --> orphaned
    orphaned -- "new owner" --> active
    orphaned -- "nobody takes over" --> retired
    active -- "no longer needed" --> retired
```

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer. Try it without installing anything:

```bash
npx openappcard scan ~/projects
```

Or install it once:

```bash
npm install -g openappcard
```

Then go to any app of yours:

```bash
openappcard init     # answer a few questions, get a card
openappcard check    # is the card valid?
openappcard show     # see it as a web page
```

`init` reads what your project already says, such as its name, its purpose from the README, its start command, the AI tool it was built with and where the code is kept, and suggests it. It also points out what to check, for example a database or a payment service it uses. You fill in what only a person can know. It shows you the card before it writes anything, and it never overwrites an existing one.

## Find out what you really have

This is where it gets interesting. Point `scan` at the folder where your projects live:

```text
$ openappcard scan ~/projects

ORPHANED    stock-planner     Liam Foster · 80 EUR a month
NO CARD     old-dashboard
EXPIRED     party-signup      Maya Cole · was needed until 2026-08-31 · specially protected data · 20 EUR a month
REVIEW DUE  applicant-sorter  Grace Turner · since 2026-09-02 · specially protected data · 60 EUR and 1 hour a month
ok          invoice-checker   Anna Miller · 45 EUR and 2 hours a month

5 apps: 1 orphaned, 1 no card, 1 expired, 1 review due, 1 ok
Apps that are orphaned or expired cost 100 EUR a month.
```

Whatever needs a human comes first, and the last line shows what it costs you to look away. `scan` only reads. It changes nothing and sends nothing anywhere.

Want to make it a habit? `openappcard scan --strict` fails if an app has no card or a broken one, so it fits into an automated check. `--json` gives you the result for your own tools.

## Let your AI assistant do the paperwork

Paste this into Claude Code, Codex or Cursor, in the folder of your app:

```text
Create an APPCARD.yaml for this app, following
https://github.com/mfraiss/openappcard/blob/main/spec/SPEC-0.1.md

Read the code and fill in only what you can actually see: name, purpose,
how it starts, where it runs, which systems it reads from and writes to.
Leave out what you do not know. Do not guess.

Then ask me for the owner, the status, the kinds of personal data
and the monthly costs.
Do not fill in or suggest approval or compliance.
Never write passwords or keys into the card.
Show me the card before you save it.
```

**AI drafts, people decide.** This rule is part of the specification. No tool may change the owner, confirm a review, approve an app or switch one off without a person. Responsibility can't be automated.

## What goes on a card

Seven fields are required. Everything else is optional, so a small tool gets a small card.

| Question | Fields | |
| --- | --- | --- |
| What is it? | `appcard`, `name`, `purpose`, `status` | required |
| Who decides? | `owner`, always one person and never "the team" | required |
| Is the card still true? | `last_review` | required |
| Which data about people? | `data.personal_data`, nine plain categories, `[]` for none, `unknown` if nobody has checked | required |
| How often is it checked? | `review_every_months` | optional |
| Is it only needed for a while? | `expires`, the last day it is meant to be used | optional |
| What does it cost to keep running? | `costs` with `per_month`, `currency` and `hours_per_month` | optional |
| Who else is involved? | `maintainer` repairs, `deputy` steps in, `entity` holds the rights | optional |
| Where does it belong? | `department`, `category`, `users` | optional |
| What if it is gone tomorrow? | `if_it_stops`, often the most revealing line on the card | optional |
| How do I run it? | `run`, `source`, `built_with`, `created`, `data.reads`, `data.writes`, `data.secrets_in` | optional |
| Who approved it? | `approval` with name, contact and date | optional |
| Which laws matter? | `compliance` for NIS2, DORA, Cyber Resilience Act, AI Act and Machinery Regulation | optional |

Need something of your own? Every field that starts with `x-` is yours, for example `x-cost-center`. The details are in the [specification](spec/SPEC-0.1.md). It is short, on purpose.

## Who it is for

- **You build with AI.** In three months you will have forgotten how half of it works. Your card won't.
- **You lead a team.** When someone leaves, you see which apps need a new owner before they become a problem.
- **You run IT.** You get an inventory without buying a platform, and without forbidding people to build.
- **You care for security or data protection.** You see which apps touch sensitive data, and you know whom to ask.
- **You take over someone else's app.** You start with answers instead of archaeology.

## "Can't we just use…"

**…a spreadsheet?** You can, and it beats having nothing. But it lives far away from the code, nobody feels responsible for it, and it is soon out of date.

**…the README?** Keep it. A README explains how an app works, in free text. An app card says who answers for it, in a form that tools can check across a hundred projects.

**…`package.json` or another manifest?** Those tell machines what to install. An app card tells people whom to call.

**…`CODEOWNERS`?** That settles who reviews code changes. It doesn't say what the app is for, which data it uses or whether anyone still needs it.

**…[Backstage](https://backstage.io)?** If you have a platform team and a developer portal, that's a great choice. Its catalog file asks for an owner and a lifecycle, too. App cards are for everyone else, including the accountant with the invoice checker, and the specification describes how the fields map.

## Can I trust it?

You should never run a tool on your projects just because a README says so. So here is what it does, and what it doesn't.

- **It only reads.** The scan opens no network connection, sends nothing and changes no file. Cards are only written when you confirm them.
- **You can read all of it.** 15 small files under the Apache 2.0 license. Every change is visible here.
- **Tested on every system.** Each change runs through automatic tests on Windows, macOS and Linux.
- **It is early.** Version 0.1 has no famous customers yet. Try it on your own projects first and tell us what you find.

## What a card is not

We would rather promise too little.

- It is a **statement by its owner**, not proof of anything.
- It is **not a security check** and not a data protection review.
- It **never says that an app complies with a law**. It only records which laws matter and who looked into it. The guide in the specification is simplified and is not legal advice.
- It contains names and contacts. **Don't publish it along with your website**, and use a shared address in public repositories.

## Questions

<details>
<summary><b>Don't companies forbid people to build their own apps?</b></summary>
<br>

Many try. But AI makes building so easy that it happens anyway, and forbidding it mostly makes it invisible. A card works just as well for apps that IT builds itself: it gives every app, official or not, an owner and a review date.
</details>

<details>
<summary><b>Who is this for?</b></summary>
<br>

For AI officers and IT, who need an overview of AI-built apps without buying a platform. For teams that hand apps over. And for developers who want to know which of their own projects still run.
</details>

<details>
<summary><b>Does this only work for apps built with AI?</b></summary>
<br>

No. It works for any app. AI-built apps simply need it most, because there are so many of them and because the person who built one often isn't a developer.
</details>

<details>
<summary><b>Why does the owner have to be one person?</b></summary>
<br>

Because "the team" doesn't pick up the phone. One name makes it clear who decides. Others can help as `maintainer` and `deputy`.
</details>

<details>
<summary><b>What if nobody knows the owner any more?</b></summary>
<br>

Then you have found an orphaned app, and that is a success. Set the status to `orphaned`, keep the last known owner and look for a new one. If nobody wants it, you have a good reason to switch it off.
</details>

<details>
<summary><b>Which costs belong on the card?</b></summary>
<br>

What the app costs to keep running each month: hosting, licences, AI usage, and the hours someone spends on it. Leave out what it cost to build, because that money is gone and doesn't help you decide. Hours stay hours, so that a card never reveals what people earn.
</details>

<details>
<summary><b>Who keeps the cards up to date?</b></summary>
<br>

The owner, every six months by default. `scan` shows which reviews are due. Reminders by email or chat don't exist yet.
</details>

<details>
<summary><b>Does any data leave my computer?</b></summary>
<br>

No. All commands work locally, with no telemetry and no network requests.
</details>

<details>
<summary><b>Is this a real standard?</b></summary>
<br>

Not yet, and we won't pretend it is. It is a proposal in version 0.1. It becomes a standard when people use it, argue about it and improve it.
</details>

## Where we are

This is an early draft. It works, and it will change.

- [x] Specification 0.1 with a JSON Schema
- [x] Commands to create, check, draw and find cards
- [x] Examples, including broken cards for testing
- [x] Tested on Linux, macOS and Windows
- [x] [Package on npm](https://www.npmjs.com/package/openappcard)
- [ ] Ready-made skill for AI coding assistants
- [ ] Converter to the Backstage format
- [ ] Feedback from companies that use it for real

| Path | Content |
| --- | --- |
| [spec/](spec) | The specification |
| [schema/](schema) | JSON Schema to check a card |
| [examples/](examples) | Valid cards, and broken ones for testing |
| [bin/](bin), [lib/](lib) | The `openappcard` command |
| [test/](test) | Tests, run them with `npm test` |
| [brand/](brand) | Logo and icons |

## Help us get it right

The best contribution is small. **Write a card for one real app of yours and tell us where you got stuck.** Which field was missing? Which question made no sense? One honest attempt helps more than a hundred opinions.

The [open questions](spec/SPEC-0.1.md#11-open-questions) at the end of the specification are a good place to start, too.

## About the author

**Hi, I'm Mario.** I build a lot with AI, and the problem started on my own laptop: more and more AI-built apps, and no clear idea which ones still mattered. I work with companies on AI every day, and I see the same there, only bigger.

OpenAppCard is my private open source project. The idea is simple: every app deserves a human who answers for it.

[Mario Fraiß-Kollmanitsch on LinkedIn](https://www.linkedin.com/in/mariofraiss/)

If OpenAppCard helps you:

<a href="https://buymeacoffee.com/mariofraiss"><img src="brand/buy-me-a-coffee.png" alt="Buy me a coffee" width="171"></a>

## Credits

The idea for OpenAppCard started with [an essay by Joe Reis](https://joereis.substack.com/p/the-coming-orphanware-epidemic), who is not involved in this project and has not endorsed it.

## License

[Apache License 2.0](LICENSE). Use it, change it and build on it, also in commercial products. Your own app cards belong to you.

"OpenAppCard" is a working title. The license does not cover the name and the logo as trademarks.

---

<p align="center"><img src="brand/state-orphaned.svg" width="64" alt=""></p>
<p align="center"><b>Somewhere in your company, an app is running that nobody answers for.</b><br>Go and find it.</p>
