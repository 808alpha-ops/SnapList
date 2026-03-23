# SnapList Epics, Stories, and Sprint Plan

This backlog translates `SnapList_PRD.docx.md` into a Phase 1 delivery plan for a single product squad.

## Planning Assumptions

- Scope covers Phase 1 only: desktop web app for eBay listing automation.
- Team model assumes 1 full-stack developer with design/product support as needed.
- Sprint cadence assumes 2-week sprints.
- Story points use a simple Fibonacci scale: 1, 2, 3, 5, 8.
- Open questions in the PRD are tracked inside relevant stories and should be resolved before launch.

## Epic 1 - Platform Foundation and Project Setup

Goal: Establish the React, Express, and SQLite foundation so feature work can ship safely.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E1-S1 | As the developer, I want a React 18 + Vite frontend and Node + Express backend scaffolded so Phase 1 can be built on the target architecture. | 5 | Must |
| E1-S2 | As the developer, I want shared TypeScript models for listing, pricing, and identification data so frontend and backend stay consistent. | 3 | Must |
| E1-S3 | As the developer, I want environment variable validation and startup checks so missing API credentials fail fast. | 3 | Must |
| E1-S4 | As the developer, I want SQLite configured for listing history and token storage so app state persists locally. | 5 | Must |
| E1-S5 | As the developer, I want baseline logging, error handling, and API response conventions so debugging is manageable during integrations. | 3 | Must |

## Epic 2 - Item Capture Experience

Goal: Let the user start a listing from photo, barcode, or text search in a single guided flow.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E2-S1 | As a seller, I want a single-page step flow with capture tabs so I can start from Photo, Barcode, or Search without leaving the page. | 5 | Must |
| E2-S2 | As a seller, I want to upload or capture a photo with preview and retry controls so I can confirm the right image before identification. | 5 | Must |
| E2-S3 | As a seller, I want browser barcode scanning with supported UPC/EAN formats so barcoded items skip manual entry. | 8 | Must |
| E2-S4 | As a seller, I want barcode lookup fallback behavior so failed scans or empty UPC results can continue through AI or manual search. | 3 | Must |
| E2-S5 | As a seller, I want text search against eBay browse results so I can manually select the right item when camera flows are not enough. | 5 | Should |

## Epic 3 - AI Identification and Listing Enrichment

Goal: Convert captured item data into editable, structured listing content.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E3-S1 | As a seller, I want item photos sent to Claude with a structured prompt so name, brand, model, category, condition, and features are extracted automatically. | 5 | Must |
| E3-S2 | As a seller, I want identification results shown as editable structured fields with confidence status so I can correct mistakes before posting. | 5 | Must |
| E3-S3 | As a seller, I want title and HTML description suggestions generated from the identified item so I avoid manual listing copywriting. | 5 | Must |
| E3-S4 | As a seller, I want category and condition defaults mapped to eBay-friendly values so downstream listing creation succeeds. | 5 | Must |
| E3-S5 | As a seller, I want barcode enrichment merged with AI output when available so listings include stronger product details. | 3 | Should |

## Epic 4 - Pricing Intelligence and Review

Goal: Present usable sold-comps data and require an explicit price approval step.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E4-S1 | As a seller, I want the backend to retrieve recent sold comps from eBay so price suggestions are based on market data. | 5 | Must |
| E4-S2 | As a seller, I want outliers trimmed and median, low, high, and comp count displayed so I can trust the recommendation. | 3 | Must |
| E4-S3 | As a seller, I want the suggested price pre-filled but editable so I stay in control of the final list price. | 3 | Must |
| E4-S4 | As a seller, I want posting blocked until I approve or edit the price so no listing goes live without my decision. | 2 | Must |

## Epic 5 - eBay Listing Creation and Notifications

Goal: Turn approved listing data into a live eBay listing and confirm the result.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E5-S1 | As a seller, I want a one-time eBay OAuth connection flow so the app can create listings on my seller account. | 8 | Must |
| E5-S2 | As the system, I want to refresh and securely store eBay tokens so listing creation remains reliable over time. | 5 | Must |
| E5-S3 | As a seller, I want approved item data turned into an inventory item, offer, and published listing so the workflow completes without manual eBay entry. | 8 | Must |
| E5-S4 | As a seller, I want clear success and failure states with friendly error messages so I understand what happened after publish. | 3 | Must |
| E5-S5 | As a seller, I want an email notification with title, price, and listing URL so I know when the listing is live. | 3 | Should |

## Epic 6 - Listing History and Operational Visibility

Goal: Preserve listings and provide a useful history view after each publish.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E6-S1 | As a seller, I want successful listings stored with thumbnail, title, price, date, status, and eBay listing ID so I have a reliable audit trail. | 5 | Must |
| E6-S2 | As a seller, I want a sortable and filterable history table so I can quickly review past listings. | 5 | Should |
| E6-S3 | As a seller, I want basic totals like items listed and estimated value so I can see quick productivity stats. | 2 | Could |

## Epic 7 - Security, Reliability, and Deployment Readiness

Goal: Make the app safe to operate and ready for real-world use.

| ID | Story | Points | Priority |
| :-- | :-- | :-- | :-- |
| E7-S1 | As the owner, I want all third-party secrets kept exclusively on the backend so no credential leaks into the client bundle. | 3 | Must |
| E7-S2 | As the seller, I want human-readable fallback errors for Claude, UPCitemdb, and eBay failures so the workflow fails gracefully. | 5 | Must |
| E7-S3 | As the owner, I want item photos removed after identification is complete so the app honors the privacy requirement in the PRD. | 3 | Must |
| E7-S4 | As the owner, I want deployment configs and documented setup for Netlify plus Railway/Render so the app can be launched and maintained. | 5 | Must |
| E7-S5 | As the developer, I want core happy-path and failure-path tests around pricing, identification parsing, and listing publish flows so Phase 1 can be released with confidence. | 5 | Must |

## Suggested Sprint Plan

## Sprint 1 - Foundation and Skeleton

Sprint goal: Stand up the codebase, shared data contracts, persistence basics, and the step-based shell.

Committed stories:
- E1-S1
- E1-S2
- E1-S3
- E1-S4
- E1-S5
- E2-S1

Exit criteria:
- Frontend and backend run locally.
- SQLite is connected.
- The single-page step shell is visible.
- Secrets are validated at startup.

## Sprint 2 - Capture Flows

Sprint goal: Let the user start listings through photo, barcode, and search entry points.

Committed stories:
- E2-S2
- E2-S3
- E2-S4
- E2-S5

Exit criteria:
- User can upload or capture an image.
- Barcode scanning works for supported formats.
- Empty UPC results fall back cleanly.
- Search results can be selected into the review flow.

## Sprint 3 - AI Review and Enrichment

Sprint goal: Produce editable listing drafts from capture inputs.

Committed stories:
- E3-S1
- E3-S2
- E3-S3
- E3-S4
- E3-S5

Exit criteria:
- Claude returns structured identification data.
- Review screen supports editing every populated field.
- Listing title and description suggestions are generated.
- Condition and category values are transformed into eBay-ready data.

## Sprint 4 - Pricing and Approval

Sprint goal: Add pricing intelligence and the mandatory approval gate before publish.

Committed stories:
- E4-S1
- E4-S2
- E4-S3
- E4-S4
- E7-S2

Exit criteria:
- Sold comps are retrieved and summarized.
- Suggested price is editable.
- Publish cannot proceed without explicit approval.
- API failures surface as readable messages.

## Sprint 5 - Publish and Notify

Sprint goal: Connect the app to eBay selling workflows and confirm successful listing creation.

Committed stories:
- E5-S1
- E5-S2
- E5-S3
- E5-S4
- E5-S5
- E7-S1

Exit criteria:
- OAuth setup is complete.
- Tokens persist securely.
- Approved items can be published to eBay.
- Success screen and email notification both work.

## Sprint 6 - History, Hardening, and Release Prep

Sprint goal: Round out the operational experience and prepare for deployment.

Committed stories:
- E6-S1
- E6-S2
- E6-S3
- E7-S3
- E7-S4
- E7-S5

Exit criteria:
- Listing history is persisted and viewable.
- Privacy cleanup for photos is enforced.
- Deployment setup is documented.
- Core tests pass for Phase 1 release.

## Release Notes by Milestone

- MVP internal demo after Sprint 3: capture + AI review flow complete.
- Beta after Sprint 5: end-to-end eBay listing flow complete.
- Phase 1 launch after Sprint 6: history, deployment, and reliability work complete.

## Decisions to Resolve Early

- Shipping defaults: choose calculated shipping input strategy or flat-rate fallback before Sprint 5.
- Condition mapping: define canonical mapping before Sprint 3 completes.
- Photo handling for history: choose stored thumbnail source before Sprint 6.
- Multiple photos in Phase 1: confirm single-photo scope before Sprint 2 implementation is finalized.
- Price approval UX: confirm dedicated review step versus inline approval before Sprint 4 UI polish.
