# OpenAppCard Specification

Version 0.1 (draft, 2026-12-17). The name is a working title.

An app card is a small file that tells people what an app is for, who owns it and whether it is still needed. It is written for apps built with AI, but works for any app.

The words MUST, MUST NOT, SHOULD and MAY are used as defined in RFC 2119.

## 1. File

- The file MUST be named `APPCARD.yaml` and MUST be valid YAML 1.2, encoded in UTF-8.
- It MUST be in the root folder of the app. If a repository holds several apps, each app has its own card in its own folder.
- Field names are in English. Values MAY be in any language.

## 2. Required fields

| Field | Type | Meaning |
| --- | --- | --- |
| `appcard` | string | Version of this specification, in quotes: `"0.1"` |
| `name` | string | Name people use for the app |
| `purpose` | string | What the app does and for whom, in one or two sentences |
| `owner` | person | The one person who answers for the app |
| `status` | string | `draft`, `active`, `orphaned` or `retired` |
| `last_review` | date | Day on which a person last confirmed that the card is correct |
| `data.personal_data` | list of categories or `unknown` | Which kinds of data about people the app handles, see section 4 |

A **person** has a `name` (required) and a `contact` (required), such as an email address. The owner MUST be a person, not a team. The contact MAY be a shared address.

A **date** is a quoted string in the form `"YYYY-MM-DD"` (ISO 8601).

## 3. Optional fields

| Field | Type | Meaning |
| --- | --- | --- |
| `department` | string | Part of the organisation the app belongs to, in its own words |
| `category` | string | What kind of app it is, see below |
| `entity` | entity | The company or private person the app legally belongs to |
| `maintainer` | person | Who can repair or change the app |
| `deputy` | person | Who takes over if the owner is not available |
| `approval` | approval | Who approved the app, with `name`, `contact` and `date`, all required |
| `compliance` | compliance | Which laws matter for the app, see section 5 |
| `review_every_months` | number from 1 to 12 | Months between two reviews. Default: 6 |
| `expires` | date | Last day the app is meant to be used. For apps needed only for a limited time, see section 6 |
| `users` | string | Who uses the app |
| `if_it_stops` | string | What happens if the app is gone tomorrow |
| `costs.per_month` | number | What the app costs to keep running per month, such as hosting, licences and AI usage |
| `costs.currency` | string | Currency of `costs.per_month` in three letters (ISO 4217), such as `EUR` |
| `costs.hours_per_month` | number | Hours people spend per month on keeping the app running |
| `created` | date | Day the app was first used |
| `source` | string | Where the code is kept |
| `built_with` | list of strings | Tools used to build the app |
| `run.start` | string | How to start the app |
| `run.hosted_on` | string | Where it runs |
| `run.url` | string | Where users open it |
| `data.reads` | list of strings | Systems the app reads from |
| `data.writes` | list of strings | Systems the app changes |
| `data.secrets_in` | string | Where secrets are managed, never the secrets themselves |

The **category** is one of these values:

| Category | Meaning |
| --- | --- |
| `automation` | Does a recurring task on its own |
| `dashboard` | Shows data |
| `data-entry` | Collects or edits data |
| `assistant` | Answers questions or writes drafts |
| `calculator` | Computes a result from inputs |
| `integration` | Connects other systems |
| `website` | Is made for the public |
| `other` | None of the above |

If several fit, the main purpose counts.

An **entity** has a `name` and a `type`, both required. The type is `corporate` for a company or other organisation, or `personal` for a private person. Apps used in a company SHOULD have an `entity`.

Each role answers one question: the `entity` holds the rights, the `owner` decides, the `maintainer` repairs, the `deputy` steps in. One person MAY have several roles.

**Costs** are rough estimates for keeping the app running, not for building it. `costs.per_month` and `costs.currency` are only valid together. `0` means that the app causes no extra costs, and a missing field means that nobody has entered them. Hours MUST NOT be converted into money on the card, because that could reveal what people earn. The owner confirms the costs with every review.

Own fields MUST start with `x-`, for example `x-cost-center`.

## 4. Personal data

`data.personal_data` is a list. An empty list, `[]`, means the app handles no data about people. `unknown` means nobody has checked yet.

| Category | Examples |
| --- | --- |
| `contact` | Name, address, email, phone number |
| `employment` | Applications, salaries, working hours, holidays |
| `customer` | Orders, contracts, support requests of people |
| `financial` | Bank details, payments, income |
| `usage` | Logins, activity logs, online identifiers |
| `location` | Position, movement, routes |
| `media` | Photos, video, voice recordings |
| `special` | Data with extra protection under GDPR Articles 9 and 10, such as health, sick leave, religion, biometric identification or criminal records |
| `other` | Any other data about people |

A card lists every category that applies. It names categories only and MUST NOT contain the data itself.

## 5. Compliance

`compliance` records which laws matter for the app and who checked it. It is never a statement that the app complies.

| Key | Law | An app is usually affected if |
| --- | --- | --- |
| `nis2` | NIS 2 Directive (EU) 2022/2555 and national law | the organisation is covered and the app supports an important service |
| `dora` | Regulation (EU) 2022/2554 | a financial entity or its ICT provider uses the app |
| `cra` | Cyber Resilience Act, Regulation (EU) 2024/2847 | the app is sold or passed on |
| `ai-act` | AI Act, Regulation (EU) 2024/1689 | the app itself contains AI. Being built with AI is not enough |
| `machinery` | Machinery Regulation (EU) 2023/1230 | the app controls a machine or has a safety function |

Each key is `relevant`, `not-relevant` or `unknown`. A missing key means `unknown`. As soon as one key is `relevant` or `not-relevant`, `checked_by` and `checked_date` are required. `evidence` MAY point to the documents.

The right column is a simplified guide, not legal advice. Data protection is covered by section 4.

## 6. Status

| Status | Meaning |
| --- | --- |
| `draft` | Being built or tried out. Nobody depends on it yet |
| `active` | In use, and the owner answers for it |
| `orphaned` | Still running, but nobody answers for it. `owner` keeps the last known owner |
| `retired` | Switched off. The card stays as a record |

"Review due" is not a status. Tools derive it when more than `review_every_months` months have passed since `last_review` and the status is `draft` or `active`. If the resulting month is shorter, its last day counts.

"Expired" is not a status either. Tools derive it when the day in `expires` has passed and the status is `draft` or `active`. An expired app needs a decision by its owner: switch it off and set it to `retired`, enter a later day, or remove `expires` because the app has become permanent. If an app is both expired and due for review, tools SHOULD show it as expired.

An orphaned app becomes `active` again when a new owner is entered, or it becomes `retired`.

## 7. Rules for tools

- A tool MUST NOT change `owner`, `status`, `last_review`, `expires` or `data.personal_data` without a person confirming it.
- A tool MUST NOT fill in or suggest `approval` or `compliance`. Only people do.
- A tool MUST NOT guess `costs`. It MAY suggest them from a bill or a price list, and a person confirms them. If it adds up costs, it MUST keep currencies apart.
- A tool MUST NOT present a card as proof that an app complies with a law.
- A tool that drafts a card from code MUST leave out what it does not know instead of guessing.
- A reader MUST ignore fields it does not know. A validator SHOULD report them.
- A tool MUST NOT switch off or delete an app because of its card, not even when it has expired.

## 8. Security and privacy

- A card MUST NOT contain passwords, keys or tokens.
- If the root folder of an app is served to the public, as with many static websites, the card MUST be excluded from publishing. Most hosts have a file for this, such as `.vercelignore`.
- A card contains names and contacts. In a public repository, use a shared address as the contact, and leave out `costs` if they are confidential.
- A card is a statement by its owner, not proof. Tools SHOULD NOT present it as a security check or a data protection review.

## 9. Relation to Backstage

A card can be converted to a Backstage `catalog-info.yaml`:

| App card | Backstage |
| --- | --- |
| `name` | `metadata.title`, and in simplified form `metadata.name` |
| `purpose` | `metadata.description` |
| `owner` | `spec.owner` (needs a matching user in Backstage) |
| `status: draft` | `spec.lifecycle: experimental` |
| `status: active` or `orphaned` | `spec.lifecycle: production` |
| `status: retired` | `spec.lifecycle: deprecated` |

`entity`, `maintainer`, `deputy`, `last_review`, `expires`, `costs`, `data.personal_data` and `if_it_stops` have no direct counterpart.

## 10. Versions

While the version starts with `0.`, any version MAY change fields. From 1.0 on, existing cards stay valid within the same major version.

## 11. Open questions

1. Do the eight app categories cover most apps?
2. Are the nine categories of personal data clear enough for people without legal training?
3. Does a default of 6 months work in practice?
4. Are the five laws and the guide in section 5 correct? To be checked by a lawyer.
