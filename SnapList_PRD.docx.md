PRODUCT REQUIREMENTS DOCUMENT

**SnapList**

AI-Powered Item Identification & eBay Listing Tool

| Field | Detail |
| :---- | :---- |
| Version | 1.0 — Initial Release |
| Author | 808alphastudio |
| Date | March 23, 2026 |
| Status | Draft — Ready for Development |
| Phase 1 Target | eBay listing automation |
| Phase 2 Target | Amazon SP-API integration |

# **1\. Product Overview**

SnapList is a desktop web application that allows a user to photograph, scan, or search for household items they want to sell, automatically identifies them using AI, fetches pricing intelligence from eBay sold listings, and auto-posts listings to eBay — notifying the user when done. The user only intervenes to approve a suggested price before posting.

The core workflow is: capture item → AI identifies it → enrich with product data → suggest price from sold comps → user approves price → auto-post to eBay → notify user.

# **2\. Goals & Success Metrics**

## **2.1 Primary Goals**

* Reduce time-to-listed for a household item to under 3 minutes

* Eliminate manual data entry for product titles, descriptions, and categories

* Surface realistic pricing based on actual eBay sold data, not guesswork

* Run entirely in a desktop browser — no native app install required

## **2.2 Success Metrics**

| Metric | Target | Notes |
| :---- | :---- | :---- |
| Item identification accuracy | \>85% | Via photo or barcode |
| Time from capture to listed | \<3 minutes | Including price approval step |
| Listings auto-posted without errors | \>95% | eBay API success rate |
| Price suggestions within 15% of median sold | \>80% of items | Measured against eBay completed listings |

# **3\. Target User**

A single primary user: the app owner (you). This is a personal productivity tool, not a multi-tenant SaaS. The app runs authenticated against one eBay seller account and one Claude API key.

## **3.1 User Story Map**

* As a seller, I want to point my webcam at an item and have the app identify it, so I don't have to type anything.

* As a seller, I want to scan a barcode and immediately get full product details, so I can skip the identification step entirely for barcoded items.

* As a seller, I want the app to show me what similar items recently sold for, so I can price competitively without manual research.

* As a seller, I want to approve a suggested price and have the listing auto-post to eBay, so the listing process is nearly hands-free.

* As a seller, I want a notification when my listing goes live, so I know it succeeded without checking eBay manually.

# **4\. Functional Requirements**

## **4.1 Item Capture (three modes)**

### **4.1.1 Photo capture**

* Desktop webcam or file upload (drag-and-drop or click-to-browse)

* Accepts JPEG, PNG, WEBP up to 10MB

* Preview image displayed before submitting to AI

* User can retake/re-upload if needed

### **4.1.2 Barcode scan**

* In-browser webcam barcode scanning via QuaggaJS

* Supports UPC-A, UPC-E, EAN-13, EAN-8, Code 128, QR Code

* Barcode detected → auto-lookup via UPCitemdb API → skip to enrichment step

* If barcode lookup returns no result → fall through to photo/AI identification

### **4.1.3 Text search**

* Free-text input field as manual fallback

* Query sent to eBay Browse API to find matching items

* User selects best match from results list

## **4.2 AI Identification**

* Photo submitted to Claude API (claude-sonnet-4-5 or better) with structured prompt

* Prompt requests: item name, brand, model/variant, category, condition assessment, key features

* Response parsed into structured fields — not displayed as raw text

* Confidence indicator shown to user (high / medium / low)

* User can edit any auto-populated field before proceeding

## **4.3 Data Enrichment**

* Identified item queried against UPCitemdb for additional specs if barcode available

* Claude generates a listing title (max 80 chars, eBay best practices)

* Claude generates a listing description (HTML-formatted, 150-300 words)

* Category auto-selected from eBay category taxonomy based on item type

* Condition field pre-filled from AI assessment; user can override

## **4.4 Pricing Intelligence**

* eBay Browse API queried for completed/sold listings matching item name \+ brand

* Last 30 days of sold data retrieved, outliers trimmed

* App displays: median sold price, low, high, and number of comps found

* Suggested price \= median sold price (editable by user)

* User must explicitly approve or edit the price before posting proceeds

## **4.5 Listing Creation**

* On price approval, backend calls eBay Sell Inventory API

* Creates inventory item record, then listing offer

* Listing defaults: Buy It Now format, 30-day duration, calculated shipping

* Item specifics auto-populated from enrichment data

* On success: eBay listing ID returned and stored

## **4.6 Notification**

* Email notification sent via Resend or Nodemailer on successful listing

* Notification includes: item title, listing price, direct eBay listing URL

* In-app success toast also displayed with link to live listing

* On failure: error message shown with specific eBay API error code

## **4.7 Listing History**

* Local storage (or SQLite) maintains history of all listings created

* Table view: thumbnail, title, price, date listed, eBay listing ID, status

* Link to live eBay listing for each item

* Basic stats: total items listed, total estimated value

# **5\. Technical Architecture**

## **5.1 System Components**

| Component | Technology | Purpose |
| :---- | :---- | :---- |
| Frontend | React 18 \+ Vite | Desktop web UI |
| Styling | Tailwind CSS | Responsive layout |
| Backend | Node.js \+ Express | API proxy, key management |
| Barcode scan | QuaggaJS (browser) | In-browser UPC scanning |
| AI vision | Claude API (Anthropic) | Image identification |
| Product data | UPCitemdb API | Barcode → product details |
| Price comps | eBay Browse API | Sold listing research |
| List creation | eBay Sell API | Post listings to eBay |
| Auth | eBay OAuth 2.0 | User token for selling |
| Notifications | Resend API | Email on listing success |
| Storage | SQLite (better-sqlite3) | Listing history, tokens |
| Hosting — FE | Netlify | Static site deploy |
| Hosting — BE | Railway or Render | Node.js server hosting |

## **5.2 Data Flow**

Browser → Backend (Express) → Claude API (vision/text) → UPCitemdb → eBay Browse API → user approval → eBay Sell API → Resend (email). All external API keys live exclusively on the backend. The frontend never sees credentials.

## **5.3 Environment Variables (backend)**

* ANTHROPIC\_API\_KEY — Claude API

* EBAY\_CLIENT\_ID, EBAY\_CLIENT\_SECRET, EBAY\_DEV\_ID — eBay application keys

* EBAY\_REDIRECT\_URI — OAuth callback URL

* UPCITEMDB\_API\_KEY — barcode lookup

* RESEND\_API\_KEY — email notifications

* NOTIFICATION\_EMAIL — destination for listing alerts

# **6\. API Integration Details**

## **6.1 eBay Developer Setup**

* Register at developer.ebay.com (free)

* Create Production application → copy App ID, Cert ID, Dev ID

* Enable OAuth scopes: sell.inventory, sell.account, sell.fulfillment

* Add redirect URI for localhost (dev) and production domain

* eBay OAuth flow: Authorization Code Grant — user logs in once, token stored in SQLite and refreshed automatically

## **6.2 Claude API Usage**

* Model: claude-sonnet-4-5 (balance of speed and accuracy)

* Image input: base64-encoded, sent as vision message

* System prompt instructs: return structured JSON only — name, brand, model, category, condition, features\[\]

* Text generation: separate call for listing title and description

* Estimated cost per item: \~$0.01-0.03 depending on image size

## **6.3 UPCitemdb**

* Free tier: 100 lookups/day (sufficient for personal use)

* API endpoint: GET https://api.upcitemdb.com/prod/trial/lookup?upc={code}

* Returns: title, brand, description, category, images\[\], specs

## **6.4 eBay Browse API (pricing comps)**

* Endpoint: GET /buy/browse/v1/item\_summary/search

* Params: q={item name}, filter=conditionIds:{condition},buyingOptions:{FIXED\_PRICE},deliveryCountry:US

* Requires Application token (Client Credentials flow — no user login needed)

* Filter to completed/sold items for accurate comp data

## **6.5 eBay Sell API (listing creation)**

* Endpoint: POST /sell/inventory/v1/inventory\_item/{sku}

* Then: POST /sell/inventory/v1/offer — creates the listing offer

* Then: POST /sell/inventory/v1/offer/{offerId}/publish — makes it live

* Requires User token (OAuth — seller must authorize the app)

# **7\. UI / UX Requirements**

## **7.1 Layout**

* Single-page application with step-based flow (not multi-page routing)

* Steps: Capture → Review & Edit → Price → Confirm → Done

* Step indicator visible at top throughout

* Desktop-optimized — minimum 1280px wide, no mobile breakpoint needed

## **7.2 Key Screens**

* Home / capture screen: three tabs (Photo, Barcode, Search) — webcam centered

* Identification review: AI-populated fields, all editable, confidence badge

* Pricing screen: comp data visualized, suggested price editable, approve button

* Success screen: listing URL, thumbnail, share-worthy summary, 'List another' CTA

* History tab: table of all past listings with filters and sort

## **7.3 UX Principles**

* Default action is always one button — user should never be confused about what to do next

* Every auto-populated field is editable — AI output is a suggestion, not a lock

* Errors are human-readable — no raw API error codes shown without explanation

* Loading states for all async operations — no spinning without context

# **8\. Non-Functional Requirements**

| Requirement | Specification |
| :---- | :---- |
| Performance | Identification result returned in \<8 seconds end-to-end |
| Security | No API keys in frontend; tokens encrypted at rest in SQLite |
| Browser support | Chrome 110+, Edge 110+ (desktop only) |
| Reliability | Graceful fallback if any single API fails; errors surfaced clearly |
| Scalability | Single-user tool — no concurrency requirements |
| Privacy | No item photos stored server-side after identification is complete |

# **9\. Phased Roadmap**

## **Phase 1 — Core (build now)**

* All three capture modes working

* Claude AI identification

* eBay sold comp pricing

* eBay listing creation \+ email notification

* Listing history view

* Deployed to Netlify \+ Railway/Render

## **Phase 2 — Amazon integration**

* Apply for Amazon Selling Partner API access (expect 2-4 week review)

* Match identified item to existing ASIN (required — Amazon doesn't allow new product creation via API easily)

* Create offer on matched ASIN

* Dual-platform posting: list to both eBay and Amazon in one click

## **Phase 3 — Enhancements**

* Bulk mode: photograph multiple items in a session, list all at end

* Draft queue: save items for review before listing

* Price tracking: monitor listed items and alert when sold

* Analytics dashboard: total sold, average sale price, category breakdown

# **10\. Open Questions & Decisions**

| Question | Notes / Options |
| :---- | :---- |
| eBay listing format | Buy It Now vs Auction — PRD assumes BIN; auction adds complexity |
| Condition mapping | AI infers condition — need mapping from free text to eBay condition IDs |
| Shipping defaults | Calculated shipping requires weight/dimensions — add input fields or default to flat rate? |
| Photo storage | Store item photos locally for history view, or fetch from eBay listing after posting? |
| Multiple photos per item | eBay supports up to 12 photos — scope to 1 for Phase 1? |
| Price approval UX | Full review screen or inline editable field before auto-post? |

*End of Document*