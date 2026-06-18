# Product Requirements Document
## Invoizory — Invoice Generator SaaS
**Version:** 2.0 (Revised) | **Status:** Draft | **Theme:** Blue & White | **Last Updated:** June 2026

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Overview](#2-product-overview)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [Target Audience & Personas](#4-target-audience--personas)
5. [Information Architecture](#5-information-architecture)
6. [Page Requirements](#6-page-requirements)
7. [Feature Requirements](#7-feature-requirements)
8. [Data Models](#8-data-models)
9. [API Endpoints](#9-api-endpoints)
10. [Technical Architecture](#10-technical-architecture)
11. [UI / UX Requirements](#11-ui--ux-requirements)
12. [Security Requirements](#12-security-requirements)
13. [Non-Functional Requirements](#13-non-functional-requirements)
14. [MVP Scope & Phased Rollout](#14-mvp-scope--phased-rollout)
15. [Open Questions & Risks](#15-open-questions--risks)

---

## 1. Executive Summary

**Invoizory** is a modern, web-based invoice generator SaaS platform designed for freelancers, agencies, consultants, small businesses, startups, and independent professionals. It enables users to create, customise, manage, and download professional invoices with minimal friction.

The platform is positioned as a premium, technology-first software product — not a generic accounting tool — with a clean blue-and-white visual identity and a wordmark-led brand built around a distinctive custom Z.

The product operates on a freemium pricing model with a free-forever tier and a paid Pro tier at $6/month, lowering the barrier to entry while enabling sustainable monetisation through conversion of power users.

---

## 2. Product Overview

| Attribute | Detail |
|---|---|
| **Product Name** | Invoizory |
| **Product Type** | SaaS Web Application |
| **Category** | Invoice Generator / Business Operations |
| **Pricing Model** | Freemium ($0 / $6 per month) |
| **Primary Colour** | Blue (`#1B6FEB` primary · `#0F4FBF` dark · `#EBF2FF` light) |
| **Secondary Colour** | White (`#FFFFFF`) · Off-white (`#F8FAFF`) |
| **Auth Method** | Email / Password only |
| **Frontend** | React + Next.js + Tailwind CSS |
| **Backend** | Node.js + Express |
| **Database** | MongoDB |
| **Deployment** | Vercel (Frontend) · Render / Railway (Backend) · MongoDB Atlas (DB) |

---

## 3. Goals & Success Metrics

### 3.1 Business Goals

- Achieve product-market fit in the freelancer and small business invoicing space
- Convert free users to paid at ≥ 8% conversion rate within 90 days of launch
- Build a recognisable, premium SaaS brand that stands apart from generic invoice tools

### 3.2 Product Goals

- Allow any user to create and download a professional invoice in under 3 minutes
- Provide sufficient template variety and customisation to satisfy diverse professional use cases
- Ensure reliability, speed, and a polished UI that builds trust from first visit

### 3.3 Key Metrics

| Metric | Target (90 days post-launch) |
|---|---|
| Weekly Active Users (WAU) | 500+ |
| Invoices Created | 2,000+ |
| Free → Paid Conversion | ≥ 8% |
| Invoice Download Rate | ≥ 75% of created invoices |
| Churn Rate (Paid) | < 5% monthly |
| Average Session Duration | > 4 minutes |
| Page Load Time (LCP) | < 2.5 seconds |

---

## 4. Target Audience & Personas

### 4.1 Primary Personas

**Persona 1 — The Freelancer**
- Age: 22–38
- Role: Graphic designer, developer, copywriter, photographer
- Pain: Using Word templates or generic PDFs; no invoice tracking; unprofessional output
- Need: Fast creation, branded invoices, PDF download, status tracking

**Persona 2 — The Consultant**
- Age: 30–50
- Role: Business consultant, marketing advisor, financial analyst
- Pain: Inconsistent invoice numbering, manual tax calculations, managing multiple clients
- Need: Auto-incrementing invoice numbers, tax support, professional templates, multi-currency

**Persona 3 — The Small Business / Agency Owner**
- Age: 28–45
- Role: Agency founder, studio owner
- Pain: No centralised invoice management, lost invoices, no workflow status
- Need: Dashboard overview, draft/publish/archive workflow, trash recovery, business defaults

### 4.2 Secondary Audience

- Startups billing early clients
- Independent professionals (coaches, tutors, therapists)
- Part-time side-hustle operators

---

## 5. Information Architecture

```
Invoizory
│
├── PUBLIC (Unauthenticated)
│   │
│   ├── / ................ Home
│   │     ├── Header / Nav
│   │     ├── Hero
│   │     ├── Features Section
│   │     ├── How It Works
│   │     ├── Template Showcase
│   │     ├── Pricing Teaser
│   │     ├── Social Proof
│   │     ├── Final CTA
│   │     └── Footer (global — appears on all public pages)
│   │
│   ├── /about ........... About
│   ├── /contact ......... Contact
│   ├── /pricing ......... Pricing
│   │     ├── Plan Cards (Free + $6 Pro)
│   │     ├── Feature Comparison Table
│   │     └── FAQ Accordion
│   │
│   ├── /privacy-policy .. Privacy Policy
│   ├── /terms ........... Terms of Service
│   └── /404 ............. Not Found
│
├── AUTH (Unauthenticated routes — redirect to /dashboard if logged in)
│   ├── /login ........... Login
│   ├── /signup .......... Sign Up
│   ├── /forgot-password . Forgot Password
│   └── /reset-password .. Reset Password (token from email)
│
└── APP (Authenticated — middleware redirects to /login if no session)
    │
    ├── /dashboard ........ Dashboard (invoice list, stats, actions)
    ├── /dashboard/trash .. Trash (soft-deleted invoices)
    ├── /invoice/new ...... Invoice Creation (template select → editor)
    ├── /invoice/[id] ..... Invoice Editor (edit existing)
    └── /settings ......... Settings (profile, business defaults, password, plan)
```

---

## 6. Page Requirements

---

### 6.1 Home Page (`/`)

**Purpose:** Convert first-time visitors into registered users. Communicate the product's value clearly, quickly, and with visual confidence.

---

#### 6.1.1 Header / Navigation

| Element | Specification |
|---|---|
| Logo | Invoizory wordmark (custom Z), blue on white |
| Nav links | Features · Pricing · About · Contact |
| Auth CTAs | "Log In" (ghost/outline button) · "Get Started Free" (solid blue button) |
| Behaviour | Sticky on scroll; border `#E2EAFF` appears on scroll; mobile → hamburger drawer |
| Background | White `#FFFFFF` |

---

#### 6.1.2 Hero Section

| Element | Specification |
|---|---|
| Headline | Bold, high-contrast; communicates speed and professionalism |
| Subheadline | 16–18px, muted slate, max 2 lines |
| Primary CTA | "Create Your First Invoice — Free" → `/signup` |
| Secondary CTA | "See How It Works" → smooth scroll to How It Works section |
| Hero visual | Animated or static mockup of the invoice editor / a sample invoice |
| Background | Blue gradient or off-white `#F8FAFF` |

---

#### 6.1.3 Features Section

| Element | Specification |
|---|---|
| Layout | 3 or 4 cards in a row |
| Each card | Icon (blue) + short heading + 1-sentence description |
| Topics to cover | Create fast · Customise fully · Download as PDF · Track status |

---

#### 6.1.4 How It Works Section

| Element | Specification |
|---|---|
| Layout | 3-step numbered flow (horizontal on desktop, vertical on mobile) |
| Step 1 | Sign up free |
| Step 2 | Pick a template and fill in your details |
| Step 3 | Download your invoice as a professional PDF |
| Visual | Simple illustration or screenshot per step |

---

#### 6.1.5 Template Showcase Section

| Element | Specification |
|---|---|
| Purpose | Give visitors confidence in the visual quality of the output |
| Layout | Horizontal scroll carousel or 3-column grid |
| Content | Thumbnail previews of the 3 MVP invoice templates |
| Label | Template name under each card |
| CTA | "Use This Template" → `/signup` |

---

#### 6.1.6 Pricing Teaser Section

| Element | Specification |
|---|---|
| Purpose | Reduce hesitation; surface the free plan prominently |
| Copy | "Free forever. Upgrade when you're ready." |
| Link | "See full pricing →" → `/pricing` |
| Layout | Minimal; not a full pricing table — just a reassurance block |

---

#### 6.1.7 Social Proof Section

| Element | Specification |
|---|---|
| Content | 2–3 testimonial quotes (placeholder pre-launch) OR stat strip ("X invoices created") |
| Layout | Card-based or simple centred quote with avatar |
| Visibility | Can be hidden pre-launch and replaced with a stat counter |

---

#### 6.1.8 Final CTA Section

| Element | Specification |
|---|---|
| Headline | Strong action-oriented line |
| CTA button | "Start for Free — No Credit Card Required" → `/signup` |
| Background | Solid blue `#1B6FEB`, white text |

---

#### 6.1.9 Footer (Global — appears on all public pages)

| Element | Specification |
|---|---|
| Logo | Invoizory wordmark, white or blue |
| Links | Features · Pricing · About · Contact · Privacy Policy · Terms of Service |
| Copyright | © 2026 Invoizory. All rights reserved. |
| Background | Dark navy `#0F172A` or white with top border |

---

### 6.2 About Page (`/about`)

| Element | Specification |
|---|---|
| Mission statement | 2–3 paragraphs; brand voice: modern, direct, professional |
| Brand values | Trust · Simplicity · Professionalism · Built for creators |
| Team section | Placeholder cards (can be hidden pre-launch) |
| CTA | "Start Creating Invoices" → `/signup` |

---

### 6.3 Contact Page (`/contact`)

| Element | Specification |
|---|---|
| Fields | Name (required) · Email (required) · Subject (required) · Message (required, min 20 chars) |
| Submission | `POST /api/v1/contact` → sends email to admin via Nodemailer |
| Success state | Inline confirmation message; no page reload |
| Validation | Client-side (React Hook Form + Zod) + server-side (Zod) |
| Fallback | Support email address displayed below the form |

---

### 6.4 Pricing Page (`/pricing`)

**Purpose:** Clearly communicate plan value and convert visitors to free signups or direct Pro upgrades.

---

#### Plan Cards (side by side)

**Free Forever**

| Attribute | Value |
|---|---|
| Price | $0 / month |
| Invoice limit | 5 invoices / month |
| Templates | 2 templates |
| Customisation | Basic (font, currency) |
| Download | PDF (up to 5 / month) |
| Support | Email |
| CTA | "Get Started Free" → `/signup` |
| Card style | White card, blue outline border |

**Pro — $6 / month**

| Attribute | Value |
|---|---|
| Price | $6 / month |
| Invoice limit | Unlimited |
| Templates | All templates |
| Customisation | Full (font, colours, signature, tax, currency, discount) |
| Download | Unlimited PDF downloads |
| Invoice numbering | Auto-increment with history |
| Trash recovery | 30-day bin |
| Business defaults | Pre-fill from saved profile |
| Support | Priority email |
| CTA | "Upgrade to Pro" → payment flow (Phase 2) |
| Card style | Solid blue `#1B6FEB` card, white text — visually highlighted as recommended |

---

#### Feature Comparison Table

| Feature | Free | Pro |
|---|---|---|
| Invoices per month | 5 | Unlimited |
| PDF downloads | 5 | Unlimited |
| Templates | 2 | All |
| Invoice font picker | ✅ | ✅ |
| Colour scheme | Presets only | Presets + custom hex |
| Signature (typed + canvas) | ✅ | ✅ |
| Multi-currency | ✅ | ✅ |
| Tax percentage | ✅ | ✅ |
| Discount field | ❌ | ✅ |
| Auto-increment number | ❌ | ✅ |
| Business defaults pre-fill | ❌ | ✅ |
| Trash with 30-day recovery | ❌ | ✅ |
| Priority support | ❌ | ✅ |

---

#### FAQ Accordion

Minimum 5 questions:

- Can I cancel my Pro subscription anytime?
- What happens to my invoices if I downgrade to Free?
- Do I need a credit card to sign up for the free plan?
- Can I customise the invoice with my own branding?
- Is my data safe and private?

---

### 6.5 Privacy Policy Page (`/privacy-policy`)

| Element | Specification |
|---|---|
| Content | Data collection · Usage · Cookies · Third-party services · User rights · Data deletion · Contact for requests |
| Format | Long-form prose with anchor-linked section headers |
| Last updated | Visible date stamp at top |

---

### 6.6 Terms of Service Page (`/terms`)

| Element | Specification |
|---|---|
| Content | Acceptance of terms · Service description · Account responsibilities · Free vs Pro plan terms · Payment and billing · Cancellation · IP ownership · Limitation of liability · Governing law |
| Format | Long-form prose with section headers |
| Last updated | Visible date stamp at top |

---

### 6.7 404 / Not Found Page (`/404`)

| Element | Specification |
|---|---|
| Message | Clear, friendly copy explaining the page doesn't exist |
| CTA | "Go to Dashboard" (if logged in) or "Go Home" (if not) |
| Design | Minimal; on-brand illustration or large 404 type |

---

### 6.8 Login Page (`/login`)

| Element | Specification |
|---|---|
| Fields | Email · Password |
| Links | "Forgot your password?" → `/forgot-password` · "Don't have an account? Sign up" → `/signup` |
| Validation | Email format · Password required |
| Error states | Wrong credentials → inline error below form (not a toast) |
| Submit button | "Log In" — full width, solid blue |
| Behaviour | If already authenticated → redirect to `/dashboard` |

---

### 6.9 Sign Up Page (`/signup`)

| Element | Specification |
|---|---|
| Fields | Full Name · Email · Password · Confirm Password |
| Password rules | Min 8 chars · at least 1 uppercase · at least 1 number |
| On success | Redirect to `/dashboard` + send verification email |
| Email banner | Soft gate — app usable but persistent banner shown until email verified |
| Link | "Already have an account? Log in" → `/login` |

---

### 6.10 Forgot Password Page (`/forgot-password`)

| Element | Specification |
|---|---|
| Fields | Email |
| Submit | "Send Reset Link" → `POST /api/v1/auth/forgot-password` |
| Response | Always shows success message regardless of whether email exists (prevents enumeration) |
| Email sent | Contains a unique reset link valid for 1 hour |

---

### 6.11 Reset Password Page (`/reset-password?token=<token>`)

| Element | Specification |
|---|---|
| Fields | New Password · Confirm New Password |
| Token | Read from URL query param; validated server-side |
| Invalid / expired token | Show error state: "This link has expired. Request a new one." |
| On success | Show success message → redirect to `/login` after 2 seconds |

---

### 6.12 Dashboard (`/dashboard`)

Covered fully under **Feature Requirements § 7.2**.

---

### 6.13 Trash Page (`/dashboard/trash`)

Covered fully under **Feature Requirements § 7.2.4**.

---

### 6.14 Invoice Creation Page (`/invoice/new`)

Two-step flow on a single page route. Covered fully under **Feature Requirements § 7.3**.

---

### 6.15 Invoice Editor Page (`/invoice/[id]`)

Edit an existing invoice. Uses the same editor layout as `/invoice/new` but pre-populated with saved data. Covered fully under **Feature Requirements § 7.4**.

---

### 6.16 Settings Page (`/settings`)

Covered fully under **Feature Requirements § 7.6**.

---

## 7. Feature Requirements

---

### 7.1 Authentication

#### 7.1.1 Register

| Requirement | Detail |
|---|---|
| Fields | Full Name · Email · Password · Confirm Password |
| Validation | Email unique · password min 8 chars, 1 uppercase, 1 number |
| On success | Create user → send verification email → redirect to `/dashboard` |
| Error | Duplicate email → 409 `CONFLICT` with user-friendly inline message |

#### 7.1.2 Login

| Requirement | Detail |
|---|---|
| Method | Email + Password |
| JWT | Access token (15 min) returned in response body; stored in memory |
| Cookie | Refresh token (7 days) set as HttpOnly · Secure · SameSite=Strict cookie |
| Account lockout | 5 failed attempts → account locked for 15 minutes |
| Error | Invalid credentials → generic message (do not reveal whether email exists) |

#### 7.1.3 Logout

| Requirement | Detail |
|---|---|
| Action | Clears refresh token cookie + invalidates refresh token record in DB |
| Redirect | → `/login` |
| Location | User avatar dropdown in app header |

#### 7.1.4 Email Verification

| Requirement | Detail |
|---|---|
| Trigger | Automatic on registration |
| Token | `crypto.randomBytes(32)` — hashed before storage; 24-hour expiry |
| Verification | `GET /api/v1/auth/verify-email?token=<token>` |
| Pre-verification | User can access the app; yellow/blue banner prompts verification |
| Resend | "Resend verification email" link in banner |

#### 7.1.5 Forgot Password

| Requirement | Detail |
|---|---|
| Trigger | User submits email on `/forgot-password` |
| Token | `crypto.randomBytes(32)` — hashed before storage; 1-hour expiry |
| Email | Contains reset link: `https://invoizory.com/reset-password?token=<raw_token>` |
| Response | Always 200 (prevent email enumeration) |

#### 7.1.6 Reset Password

| Requirement | Detail |
|---|---|
| Input | New password + confirm; token from URL |
| Validation | Token valid + not expired; passwords match; meets strength rules |
| On success | Hash new password · clear all existing refresh tokens · redirect to `/login` |
| On failure | Token expired or invalid → error state on page |

---

### 7.2 Dashboard (`/dashboard`)

The primary authenticated home screen. Gives users an at-a-glance view of their invoice activity and quick access to all core actions.

#### 7.2.1 Layout

| Area | Content |
|---|---|
| Top bar | Invoizory logo (left) · "Create Invoice" button (centre-right) · User avatar dropdown (far right: Settings, Logout) |
| Sidebar (desktop) | Dashboard · Create Invoice · Trash · Settings |
| Mobile nav | Bottom tab bar or hamburger drawer |
| Main area | Stats strip → search/filter bar → invoice list |

#### 7.2.2 Summary Stats Strip

Four stat cards displayed horizontally at the top of the dashboard:

| Card | Value Shown |
|---|---|
| Total Invoices | Count of all non-trashed invoices |
| This Month | Count of invoices created in the current calendar month |
| Draft | Count of invoices with status = draft |
| Published | Count of invoices with status = published |

#### 7.2.3 Invoice List

| Element | Specification |
|---|---|
| Layout | Card grid (desktop: 3 cols · tablet: 2 · mobile: 1) with toggle to table/list view |
| Fields per card | Invoice number · Client name · Amount + currency · Issue date · Status badge · Action menu |
| Action menu | Edit · Download PDF · Change Status · Duplicate · Move to Trash |
| Sorting | Newest first (default) · Oldest first · Amount high–low · Amount low–high |
| Filter tabs | All · Draft · Published · Archived |
| Search bar | Search by client name or invoice number; debounced 300ms |
| Pagination | 12 per page; numbered pagination |
| Empty state | Blue illustration + "You haven't created any invoices yet." + "Create Invoice" CTA |

#### 7.2.4 Invoice Status System

| Status | Description | Visual |
|---|---|---|
| **Draft** | Created but not finalised | Blue `#1B6FEB` pill badge on light blue `#EBF2FF` bg |
| **Published** | Finalised; ready to send to client | Dark blue `#0F4FBF` solid pill badge, white text |
| **Archived** | Manually archived; removed from active list | Slate `#64748B` pill badge |

**Status transitions allowed:**

```
Draft      → Published
Draft      → Archived
Published  → Archived
Archived   → Draft     (restore from archive)
Any status → Trash     (soft delete)
```

Status is changed via the action menu on each invoice card. A confirmation step is shown for archiving and moving to trash.

#### 7.2.5 Trash (`/dashboard/trash`)

| Requirement | Detail |
|---|---|
| Trigger | "Move to Trash" from invoice card action menu |
| Retention | 30 calendar days from `deletedAt` timestamp |
| Trash view | Separate `/dashboard/trash` page; same card layout; sidebar link shows count badge |
| Restore action | "Restore" button → returns invoice to `draft` status |
| Permanent delete | "Delete Forever" → confirmation dialog: "This cannot be undone." |
| Auto-purge | MongoDB TTL index on `deletedAt` field: `expireAfterSeconds: 2592000` (30 days) |
| Countdown | Each card shows: "Deletes in X days" |
| Empty state | "Your trash is empty." — no illustration needed |

---

### 7.3 Invoice Creation Flow (`/invoice/new`)

The core product experience. A two-step sequential flow on a single page.

```
[Create Invoice button]
        │
        ▼
Step 1: Template Selection
        │
        ▼ (user selects a template)
Step 2: Invoice Editor (left: form inputs | right: live preview)
        │
        ├──► Autosave (draft, on field blur, debounced 1s)
        │
        └──► Actions: Save Draft · Publish · Download PDF
```

#### 7.3.1 Step 1 — Template Selection

| Element | Specification |
|---|---|
| Layout | Full-width grid of template cards |
| MVP templates | Classic · Modern · Minimal (3 total) |
| Card content | Full thumbnail preview · Template name · "Use This Template" button |
| Hover state | Blue border highlight · subtle scale-up |
| Pro gate | Pro-only templates show a lock icon; clicking shows "Upgrade to Pro" tooltip |
| Navigation | Selecting a template transitions to Step 2 with that template active |

#### 7.3.2 Step 2 — Invoice Editor

Two-panel layout on desktop; single column with preview toggle on mobile.

**Left panel:** All form inputs (see § 7.5 for full field specification)
**Right panel:** Live preview — updates in real time as the user types

**Autosave behaviour:** Every time a field loses focus, the invoice is saved as a draft automatically. A subtle "Saved" indicator appears in the top bar.

**Top action bar (within editor):**

| Action | Behaviour |
|---|---|
| Save Draft | Saves current state as `draft`; stays on editor page |
| Publish | Changes status to `published`; confirmation toast shown |
| Download PDF | Triggers PDF generation; button shows spinner during generation |
| Back to Templates | Returns to Step 1; current data preserved |

---

### 7.4 Invoice Editor — Existing Invoice (`/invoice/[id]`)

Identical layout to the creation editor. Pre-populated with all saved invoice data. All autosave and action bar behaviour is the same. Status badge is shown in the top bar.

---

### 7.5 Invoice Form Fields (Full Specification)

#### Sender / Your Details

| Field | Type | Required | Notes |
|---|---|---|---|
| Business / Your Name | Text | Yes | Pre-filled from user's business defaults if set |
| Business Address | Textarea | No | Multi-line |
| Business Email | Email | No | Pre-filled from account email if defaults not set |
| Business Phone | Text | No | |
| Business Logo | Image upload | No | Max 2MB · PNG / JPG / SVG · shown top-left of invoice |
| Website | URL | No | |

#### Client / Bill To

| Field | Type | Required | Notes |
|---|---|---|---|
| Client Name | Text | Yes | |
| Client Email | Email | No | |
| Client Address | Textarea | No | |

#### Invoice Meta

| Field | Type | Required | Notes |
|---|---|---|---|
| Invoice Title | Text | No | Default: "Invoice" |
| Invoice Number | Text | Yes | Auto-incremented; manually editable |
| Issue Date | Date picker | Yes | Defaults to today |
| Due Date | Date picker | No | |
| Currency | Searchable select | Yes | ISO 4217; defaults to USD |
| Notes / Terms | Textarea | No | Payment terms, late fees, thank you message |

#### Line Items (repeating rows)

| Field | Type | Required | Notes |
|---|---|---|---|
| Description | Text | Yes | What was delivered |
| Quantity | Number | Yes | Min: 0.01 |
| Unit Price | Number | Yes | Min: 0 |
| Total | Computed | — | `Quantity × Unit Price`; display only |

Controls:
- "+ Add Item" button adds a new empty row below
- Trash icon on each row removes it (minimum 1 row always required)

#### Totals

| Field | Notes |
|---|---|
| Subtotal | Auto-calculated sum of all line item totals |
| Discount (Pro only) | Optional; toggle between fixed amount or percentage |
| Discount Amount | Computed if percentage; direct entry if fixed |
| Tax Label | Editable text (e.g. "GST", "VAT", "Sales Tax"); defaults to "Tax" |
| Tax Toggle | Checkbox — if unchecked, tax row hidden and not applied |
| Tax % | Numeric; 0–100; up to 2 decimal places |
| Tax Amount | Computed: `(Subtotal − Discount) × (Tax% / 100)` |
| Grand Total | Computed: `Subtotal − Discount + Tax` |

#### Signature

| Field | Notes |
|---|---|
| Mode toggle | Tabs: "Type" / "Draw" |
| Typed | User types name; rendered in a cursive font (e.g. Dancing Script) |
| Drawn | HTML5 Canvas; mouse and touch support |
| Clear button | Resets canvas or typed name |
| Placement | Bottom of invoice above "Authorised Signature" label |

---

### 7.6 Customisation Features (within Invoice Editor)

#### 7.6.1 Invoice Font

| Requirement | Detail |
|---|---|
| UI | Dropdown with font name + live preview of each option |
| Options (MVP) | Inter · Poppins · Merriweather · Playfair Display · Roboto Mono · Lato |
| Default | Inter |
| Effect | Applied to all text in the live preview instantly |

#### 7.6.2 Invoice Colour Scheme

| Requirement | Detail |
|---|---|
| UI | Row of colour chip swatches; click to apply |
| Preset themes | 7 options (blue-first; no green — see table below) |
| Custom colour | Hex input for Pro users |
| Effect | Applies to header background, accent lines, table header, total row |

**Preset colour themes:**

| Theme Name | Primary Hex |
|---|---|
| Ocean Blue (default) | `#1B6FEB` |
| Midnight | `#0F172A` |
| Slate | `#475569` |
| Indigo | `#4F46E5` |
| Crimson | `#DC2626` |
| Amber | `#D97706` |
| Rose | `#E11D48` |

#### 7.6.3 Signature

Covered in § 7.5 under Signature fields.

#### 7.6.4 Line Items / Changing Value (Amount)

Covered in § 7.5 under Line Items and Totals.

#### 7.6.5 Currency (Global)

| Requirement | Detail |
|---|---|
| List | Full ISO 4217 list (~170 currencies) |
| UI | Searchable dropdown: country flag + currency code + currency name |
| Display | Currency symbol prefixed on all monetary fields in the live preview |
| Default | USD ($) — pre-filled from user's saved defaults if set |
| No conversion | Display only; user enters amounts in their chosen currency |

#### 7.6.6 Tax Percentage

| Requirement | Detail |
|---|---|
| Input | Numeric field; 0–100%; max 2 decimal places |
| Tax label | Editable; defaults to "Tax" |
| Toggle | "Include Tax" checkbox; hides tax row when unchecked |
| Calculation | `(Subtotal − Discount) × (Tax% / 100)` |
| Display | Shows tax label, rate, and calculated amount as a line on the invoice |

#### 7.6.7 Invoice Download (PDF)

| Requirement | Detail |
|---|---|
| Format | PDF only (MVP) |
| Generation | Server-side: `GET /api/v1/invoices/:id/download` → PDF buffer |
| Response headers | `Content-Type: application/pdf` · `Content-Disposition: attachment; filename="Invoizory_INV-007_ClientName.pdf"` |
| Button location | Top action bar in editor AND action menu on dashboard card |
| Loading state | Button disabled + spinner while PDF generates |
| Free plan gate | 5 PDF downloads / month; on limit → upgrade prompt modal |

#### 7.6.8 Auto-Increment Invoice Number

| Requirement | Detail |
|---|---|
| Format | User-defined prefix + zero-padded integer (e.g. `INV-001`) |
| Prefix | Editable text field in invoice meta; defaults to `INV` |
| Number | Server auto-increments `invoiceSequence` on the user document using `$inc` |
| Assembly | `${prefix}-${String(sequence).padStart(3, '0')}` |
| Editable | User can manually override the number for any specific invoice |
| History-aware | Looks at all invoices including archived and trashed for max sequence; no duplicates |
| Direction | Sequence only ever increases; no reset in MVP |

---

### 7.7 Plan Management (in-app)

| Requirement | Detail |
|---|---|
| Location | `/settings` → Plan tab |
| Free user view | Current plan badge · usage counters (e.g. "3 / 5 invoices this month") · "Upgrade to Pro" CTA |
| Pro user view | Current plan badge · billing date · "Manage Subscription" (Phase 2) |
| Limit enforcement | Server-side; when free limit hit → API returns 409 `PLAN_LIMIT_REACHED` |
| In-app prompt | When a free user hits a Pro-only feature → modal with upgrade CTA appears |

---

### 7.8 Settings (`/settings`)

Tabbed layout with four sections:

#### Profile Tab

| Field | Notes |
|---|---|
| Full Name | Editable text |
| Email | Read-only (shown for reference) |
| Profile Photo | Optional upload; max 1MB; displayed in top bar avatar |

#### Business Defaults Tab

Pre-fills new invoices so users never retype repeated info.

| Field | Notes |
|---|---|
| Business Name | |
| Business Email | |
| Business Address | Textarea |
| Business Phone | |
| Business Logo | Upload; max 2MB; PNG/JPG/SVG |
| Default Currency | Searchable select; ISO 4217 |
| Default Tax Label | Text; e.g. "GST" |
| Default Tax Rate | Numeric; 0–100% |
| Invoice Prefix | Text; default: "INV" |

#### Password Tab

| Field | Notes |
|---|---|
| Current Password | Required to change |
| New Password | Min 8 chars · 1 uppercase · 1 number |
| Confirm New Password | Must match |

#### Account & Plan Tab

| Element | Notes |
|---|---|
| Current plan badge | Free or Pro |
| Usage stats (Free) | Invoices this month · Downloads this month |
| Upgrade CTA (Free) | "Upgrade to Pro — $6/month" |
| Danger zone | "Delete Account" → requires typing `DELETE` to confirm → soft-deletes all invoices + removes user |

---

## 8. Data Models

### 8.1 User

```js
{
  _id: ObjectId,
  fullName: String,              // required
  email: String,                 // required · unique · lowercase
  password: String,              // bcrypt hashed
  profilePhoto: String,          // URL or base64; optional
  isEmailVerified: Boolean,      // default: false
  emailVerifyToken: String,      // hashed; null after verification
  emailVerifyTokenExpiry: Date,
  passwordResetToken: String,    // hashed; null when unused
  passwordResetExpiry: Date,
  refreshTokens: [{
    token: String,               // bcrypt hashed refresh token
    createdAt: Date,
    expiresAt: Date
  }],
  loginAttempts: Number,         // default: 0
  lockUntil: Date,               // TTL-based lockout
  plan: {
    type: String,
    enum: ['free', 'pro'],
    default: 'free'
  },
  invoiceSequence: Number,       // auto-increment counter; default: 0
  defaults: {
    businessName: String,
    businessEmail: String,
    businessAddress: String,
    businessPhone: String,
    businessLogo: String,        // URL
    businessWebsite: String,
    currency: String,            // ISO 4217; default: 'USD'
    invoicePrefix: String,       // default: 'INV'
    taxLabel: String,            // default: 'Tax'
    taxRate: Number,             // default: 0
  },
  monthlyInvoiceCount: Number,   // resets on 1st of each month (cron job)
  monthlyDownloadCount: Number,  // resets on 1st of each month (cron job)
  currentPeriodStart: Date,      // date of last monthly counter reset
  createdAt: Date,
  updatedAt: Date
}
```

### 8.2 Invoice

```js
{
  _id: ObjectId,
  userId: ObjectId,              // ref: User · required
  invoiceNumber: String,         // e.g. 'INV-007' · unique per user
  invoiceSequence: Number,       // integer; used for ordering + duplicate prevention

  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },

  isDeleted: Boolean,            // soft delete flag; default: false
  deletedAt: Date,               // TTL index: auto-purge after 30 days

  template: String,              // 'classic' | 'modern' | 'minimal'

  // Customisation
  font: String,                  // default: 'Inter'
  colorScheme: String,           // hex string; default: '#1B6FEB'

  // Sender info
  businessName: String,
  businessEmail: String,
  businessAddress: String,
  businessPhone: String,
  businessLogo: String,          // URL
  businessWebsite: String,

  // Client info
  clientName: String,            // required
  clientEmail: String,
  clientAddress: String,

  // Invoice meta
  invoiceTitle: String,          // default: 'Invoice'
  issueDate: Date,
  dueDate: Date,
  currency: String,              // ISO 4217; e.g. 'USD'
  notes: String,

  // Line items
  lineItems: [{
    _id: ObjectId,
    description: String,         // required
    quantity: Number,            // required; min: 0.01
    unitPrice: Number,           // required; min: 0
    total: Number                // computed: quantity × unitPrice
  }],

  // Totals
  subtotal: Number,
  discountType: {
    type: String,
    enum: ['fixed', 'percentage']
  },
  discountValue: Number,
  discountAmount: Number,
  taxEnabled: Boolean,           // default: false
  taxLabel: String,              // default: 'Tax'
  taxRate: Number,               // 0–100
  taxAmount: Number,
  total: Number,                 // grand total

  // Signature
  signature: {
    type: { type: String, enum: ['typed', 'drawn'] },
    value: String                // typed name or PNG data URL (max 50KB)
  },

  createdAt: Date,
  updatedAt: Date
}
```

**MongoDB Indexes on Invoice:**

```js
// Core query indexes
{ userId: 1, isDeleted: 1 }
{ userId: 1, status: 1, isDeleted: 1 }
{ userId: 1, invoiceSequence: -1 }

// Trash auto-purge (30 days)
{ deletedAt: 1 }, { expireAfterSeconds: 2592000 }

// Full-text search
{ userId: 1, clientName: 'text', invoiceNumber: 'text' }
```

### 8.3 Contact Message

```js
{
  _id: ObjectId,
  name: String,                  // required
  email: String,                 // required
  subject: String,               // required
  message: String,               // required; min 20 chars
  createdAt: Date
}
```

---

## 9. API Endpoints

All endpoints follow the standard response envelope:

```json
// Success
{ "success": true, "data": { } }

// Error
{ "success": false, "error": { "code": "...", "message": "...", "fields"?: {} } }

// Paginated success
{ "success": true, "data": [], "pagination": { "total": 100, "page": 1, "limit": 12, "totalPages": 9 } }
```

Base URL: `/api/v1`

---

### 9.1 Auth Endpoints

#### `POST /auth/register`
**Auth required:** No | **Rate limit:** 10 / min

Request body:
```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "password": "SecurePass1",
  "confirmPassword": "SecurePass1"
}
```

Response `201`:
```json
{ "success": true, "data": { "message": "Account created. Please verify your email." } }
```

Business rules:
- Email must be unique → 409 `CONFLICT`
- Sends verification email on success
- `monthlyInvoiceCount` and `monthlyDownloadCount` initialised to 0

---

#### `POST /auth/login`
**Auth required:** No | **Rate limit:** 10 / min

Request body:
```json
{ "email": "jane@example.com", "password": "SecurePass1" }
```

Response `200`:
```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt_15min>",
    "user": { "_id": "...", "fullName": "Jane Doe", "email": "jane@example.com", "plan": "free" }
  }
}
```

Cookies set: `refreshToken` (HttpOnly · Secure · SameSite=Strict · 7 days)

Business rules:
- 5 failed attempts → account locked 15 min → 401 `ACCOUNT_LOCKED`
- Never reveal whether email exists in error messages

---

#### `POST /auth/refresh`
**Auth required:** No (uses HttpOnly cookie) | **Rate limit:** 30 / min

Response `200`:
```json
{ "success": true, "data": { "accessToken": "<new_jwt>" } }
```

Business rules:
- Refresh token rotated on every call; old token invalidated
- Reuse of an already-rotated token → all refresh tokens for that user revoked → 401 `REFRESH_TOKEN_INVALID`

---

#### `POST /auth/logout`
**Auth required:** Yes

Response `200`:
```json
{ "success": true, "data": { "message": "Logged out successfully." } }
```

Clears `refreshToken` cookie. Removes token record from `user.refreshTokens` array.

---

#### `POST /auth/forgot-password`
**Auth required:** No | **Rate limit:** 5 / 15 min

Request body:
```json
{ "email": "jane@example.com" }
```

Response `200`: Always returns success (prevents email enumeration)

---

#### `POST /auth/reset-password`
**Auth required:** No

Request body:
```json
{
  "token": "<raw_token_from_email>",
  "password": "NewSecurePass1",
  "confirmPassword": "NewSecurePass1"
}
```

Business rules:
- Token valid for 1 hour; hashed before DB lookup
- On success: hash new password · clear all refresh tokens · return 200

---

#### `GET /auth/verify-email?token=<token>`
**Auth required:** No

Business rules:
- Token valid for 24 hours
- Sets `isEmailVerified: true` · clears verify token fields
- Expired token → 400 `TOKEN_EXPIRED`

---

#### `POST /auth/resend-verification`
**Auth required:** Yes | **Rate limit:** 3 / hour

Response `200`:
```json
{ "success": true, "data": { "message": "Verification email sent." } }
```

---

### 9.2 User Endpoints

#### `GET /users/me`
**Auth required:** Yes

Response `200`:
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "isEmailVerified": true,
    "plan": "free",
    "monthlyInvoiceCount": 3,
    "monthlyDownloadCount": 2,
    "defaults": {
      "currency": "USD",
      "invoicePrefix": "INV",
      "taxLabel": "Tax",
      "taxRate": 0
    }
  }
}
```

---

#### `PATCH /users/me`
**Auth required:** Yes

Request body (all optional):
```json
{
  "fullName": "Jane Doe",
  "profilePhoto": "<base64_or_url>",
  "defaults": {
    "businessName": "Doe Creative",
    "currency": "INR",
    "taxLabel": "GST",
    "taxRate": 18,
    "invoicePrefix": "DC"
  }
}
```

---

#### `PATCH /users/me/password`
**Auth required:** Yes

Request body:
```json
{
  "currentPassword": "OldPass1",
  "newPassword": "NewPass1",
  "confirmPassword": "NewPass1"
}
```

---

#### `DELETE /users/me`
**Auth required:** Yes

Request body:
```json
{ "confirmText": "DELETE" }
```

Business rules:
- `confirmText !== "DELETE"` → 400 `CONFIRM_TEXT_MISMATCH`
- Soft-deletes all user invoices → hard-deletes user record

---

### 9.3 Invoice Endpoints

#### `GET /invoices`
**Auth required:** Yes

Query params:
```
?status=draft|published|archived
?search=<query>
?page=1&limit=12
?sort=createdAt|total&order=asc|desc
```

---

#### `POST /invoices`
**Auth required:** Yes

Business rules:
- Free plan: max 5 invoices / month → 409 `PLAN_LIMIT_REACHED` with upgrade prompt flag
- `invoiceSequence` auto-incremented server-side with `$inc` on User
- `invoiceNumber` assembled as `${prefix}-${String(sequence).padStart(3, '0')}`
- All totals (subtotal, discountAmount, taxAmount, total) computed server-side and validated

---

#### `GET /invoices/:id`
**Auth required:** Yes

Business rules:
- `assertOwnership()` enforced → always 404 (never 403) if invoice belongs to another user
- `isDeleted: true` invoices are excluded → 404

---

#### `PATCH /invoices/:id`
**Auth required:** Yes

Business rules:
- Cannot update a permanently-deleted or TTL-purged invoice
- Status transition rules enforced (see § 7.2.4)
- Totals recomputed server-side on every update

---

#### `PATCH /invoices/:id/status`
**Auth required:** Yes

Request body:
```json
{ "status": "published" }
```

Business rules:
- Validates status transition is permitted
- Invalid transition → 400 `INVALID_STATUS_TRANSITION`

---

#### `DELETE /invoices/:id`
**Auth required:** Yes
**Description:** Soft delete — move to trash.

Sets `isDeleted: true`, `deletedAt: new Date()`. Does not hard delete.

---

#### `GET /invoices/trash`
**Auth required:** Yes

Returns all invoices where `userId` matches and `isDeleted: true`, ordered by `deletedAt` descending. Includes `daysUntilPurge` computed field.

---

#### `POST /invoices/:id/restore`
**Auth required:** Yes

Sets `isDeleted: false`, `deletedAt: null`, `status: 'draft'`.

Business rules:
- Invoice must currently be soft-deleted
- Free plan: restoring counts toward monthly invoice limit

---

#### `DELETE /invoices/:id/permanent`
**Auth required:** Yes

Business rules:
- Invoice must be in trash (`isDeleted: true`) to be permanently deleted
- Hard deletes the document immediately

---

#### `GET /invoices/:id/download`
**Auth required:** Yes

Response: PDF binary stream
Headers: `Content-Type: application/pdf` · `Content-Disposition: attachment; filename="Invoizory_INV-007_ClientName.pdf"`

Business rules:
- Free plan: max 5 downloads / month → 429 `DOWNLOAD_LIMIT_REACHED` with upgrade flag
- Increments `user.monthlyDownloadCount` on success
- Pro-only invoice (e.g. with discount fields) → validates plan before generating

---

#### `POST /invoices/:id/duplicate`
**Auth required:** Yes

Creates a new invoice with all same field values except:
- New `_id`
- Status reset to `draft`
- New auto-incremented `invoiceNumber`
- `createdAt` / `updatedAt` set to now

Business rules:
- Counts against free plan monthly invoice limit

---

### 9.4 Contact Endpoint

#### `POST /contact`
**Auth required:** No | **Rate limit:** 5 / 15 min

Request body:
```json
{
  "name": "John Smith",
  "email": "john@example.com",
  "subject": "Question about Pro plan",
  "message": "I wanted to ask about..."
}
```

Response `200`:
```json
{ "success": true, "data": { "message": "Message received. We'll be in touch soon." } }
```

---

### 9.5 Error Codes Master Reference

| HTTP | Code | When to use |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Zod validation failed |
| 400 | `INVALID_REQUEST` | Logically invalid (e.g. due date before issue date) |
| 400 | `CONFIRM_TEXT_MISMATCH` | Account deletion confirmation wrong |
| 400 | `INVALID_STATUS_TRANSITION` | Status change not permitted |
| 401 | `UNAUTHORIZED` | No token provided |
| 401 | `TOKEN_EXPIRED` | Access token expired; client should refresh |
| 401 | `TOKEN_INVALID` | Token tampered or wrong secret |
| 401 | `REFRESH_TOKEN_INVALID` | Refresh token not found or already rotated |
| 401 | `ACCOUNT_LOCKED` | Too many failed login attempts |
| 403 | `FORBIDDEN` | Authenticated but wrong plan or role |
| 404 | `NOT_FOUND` | Resource not found or belongs to another user |
| 409 | `CONFLICT` | Duplicate resource (email already registered) |
| 409 | `PLAN_LIMIT_REACHED` | Free plan monthly limit hit |
| 429 | `DOWNLOAD_LIMIT_REACHED` | Free plan download limit hit |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests in window |
| 500 | `INTERNAL_ERROR` | Unhandled server error |

---

## 10. Technical Architecture

### 10.1 System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                   CLIENT (Browser)                          │
│   Next.js 14+ App Router · React · Tailwind CSS            │
│   Axios · TanStack Query · React Hook Form · Zod           │
└───────────────────────────┬────────────────────────────────┘
                            │  HTTPS  (REST + JWT Bearer)
┌───────────────────────────▼────────────────────────────────┐
│                BACKEND (Node.js + Express)                  │
│   Express Router → Middleware → Controller → Service        │
│   JWT (access 15min) + HttpOnly cookie (refresh 7d)        │
│   PDF: Puppeteer (server-side generation)                  │
│   Email: Nodemailer (Resend SMTP)                          │
│   Cron: node-cron (monthly counter reset)                  │
└───────────────────────────┬────────────────────────────────┘
                            │  Mongoose ODM
┌───────────────────────────▼────────────────────────────────┐
│               MongoDB Atlas (Cloud)                         │
│   Collections: users · invoices · contactmessages          │
│   TTL index: invoices.deletedAt (30 days auto-purge)       │
│   Text index: clientName + invoiceNumber per user          │
└────────────────────────────────────────────────────────────┘
```

### 10.2 Frontend Directory Structure

```
frontend/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Home
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── pricing/page.tsx
│   │   ├── privacy-policy/page.tsx
│   │   └── terms/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   ├── (app)/
│   │   ├── dashboard/page.tsx
│   │   ├── dashboard/trash/page.tsx
│   │   ├── invoice/new/page.tsx
│   │   ├── invoice/[id]/page.tsx
│   │   └── settings/page.tsx
│   └── not-found.tsx
├── components/
│   ├── ui/                           # Button, Input, Badge, Modal, Tabs, Tooltip
│   ├── layout/                       # Header, Sidebar, Footer, MobileNav
│   └── invoice/
│       ├── TemplateCard.tsx
│       ├── TemplateSelector.tsx
│       ├── InvoiceEditor.tsx
│       ├── LivePreview.tsx
│       ├── LineItemRow.tsx
│       ├── SignaturePad.tsx
│       ├── CurrencySelect.tsx
│       ├── ColourSchemePicker.tsx
│       └── FontPicker.tsx
├── lib/
│   ├── api/
│   │   ├── client.ts                 # Axios + interceptors
│   │   └── refreshClient.ts
│   └── env.ts                        # Zod VITE_* validation
├── auth/
│   ├── AuthProvider.tsx
│   └── tokenStore.ts                 # In-memory access token only
├── features/
│   ├── invoices/
│   │   ├── api.ts                    # TanStack Query hooks
│   │   └── types.ts
│   ├── auth/api.ts
│   └── user/api.ts
└── middleware.ts                     # Next.js middleware: protect /dashboard, /invoice, /settings
```

### 10.3 Backend Directory Structure

```
backend/
├── src/
│   ├── server.ts
│   ├── app.ts
│   ├── config/
│   │   ├── env.ts                    # Zod — crash on bad config
│   │   └── db.ts                     # Mongoose connect
│   ├── middleware/
│   │   ├── requireAuth.ts
│   │   ├── validate.ts
│   │   ├── planGuard.ts              # Free vs Pro plan enforcement
│   │   └── errorHandler.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.schema.ts
│   │   ├── users/
│   │   │   ├── user.routes.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.model.ts
│   │   │   └── user.schema.ts
│   │   └── invoices/
│   │       ├── invoice.routes.ts
│   │       ├── invoice.controller.ts
│   │       ├── invoice.service.ts
│   │       ├── invoice.model.ts
│   │       └── invoice.schema.ts
│   ├── services/
│   │   ├── email.service.ts
│   │   ├── pdf.service.ts            # Puppeteer PDF generation
│   │   └── cron.service.ts           # Monthly counter reset on 1st
│   └── utils/
│       ├── jwt.ts
│       ├── ownershipCheck.ts
│       └── tokenCompare.ts
```

### 10.4 Middleware Stack Order (`app.ts`)

```
1.  helmet()                          Security headers
2.  cors()                            Explicit origin allowlist from env
3.  express.json({ limit: '10kb' })   Body parsing + payload size limit
4.  express-mongo-sanitize()          NoSQL injection prevention
5.  morgan('dev')                     Dev-only request logging
6.  globalRateLimiter                 100 req / min on /api
7.  authRateLimiter                   10 req / min on /api/v1/auth
8.  Routes
9.  errorHandler                      Centralised error response (always last)
```

### 10.5 Background Jobs (node-cron)

| Job | Schedule | Purpose |
|---|---|---|
| Monthly counter reset | `0 0 1 * *` (1st of each month, midnight) | Resets `monthlyInvoiceCount` and `monthlyDownloadCount` to 0 for all users; sets `currentPeriodStart` to today |

### 10.6 Health Endpoints

| Endpoint | Auth | Description |
|---|---|---|
| `GET /health` | None | Liveness — returns 200 if process is up |
| `GET /ready` | None | Readiness — returns 200 only if MongoDB connection is active; 503 otherwise |

Both endpoints are excluded from aggressive rate limits.

---

## 11. UI / UX Requirements

### 11.1 Design System

**Colour Palette:**

| Token | Hex | Usage |
|---|---|---|
| Primary Blue | `#1B6FEB` | CTAs, active states, badges, links, primary actions |
| Dark Blue | `#0F4FBF` | Hover states, Pro plan card, dark accents |
| Light Blue | `#EBF2FF` | Page backgrounds, highlight rows, Draft badge bg |
| Blue 100 | `#DBEAFE` | Subtle fills, info backgrounds |
| White | `#FFFFFF` | Cards, modals, form inputs, primary text on blue |
| Off-White | `#F8FAFF` | Page backgrounds, section alternation |
| Slate 600 | `#475569` | Body text, labels |
| Slate 400 | `#94A3B8` | Placeholder text, muted info, captions |
| Slate 200 | `#E2E8F0` | Borders, dividers |
| Red 500 | `#EF4444` | Error states, destructive actions |
| Amber 500 | `#F59E0B` | Warning states, unverified email banner |

**Typography:**

| Element | Font | Weight | Size |
|---|---|---|---|
| Brand wordmark | Custom serif (Playfair Display) | 700 | Variable |
| Page headings H1 | Inter | 700 | 36–48px |
| Page headings H2 | Inter | 600 | 24–32px |
| Section labels | Inter | 600 | 18–22px |
| Body text | Inter | 400 | 15–16px |
| Form labels | Inter | 500 | 13–14px |
| Captions / badges | Inter | 500 | 12px |

**Component Standards:**

| Component | Specification |
|---|---|
| Primary button | Blue `#1B6FEB` bg · white text · 6px radius · 40px height · hover: `#0F4FBF` |
| Secondary button | White bg · blue border · blue text · hover: blue-50 bg |
| Ghost button | Transparent · slate text · hover: blue-50 bg |
| Danger button | Red `#EF4444` bg · white text · for destructive actions only |
| Input | White bg · `#E2E8F0` border · 6px radius · focus ring: blue `#1B6FEB` · 40px height |
| Card | White bg · shadow `0 1px 3px rgba(0,0,0,0.08)` · 8px radius |
| Badge | Rounded pill · 12px font · colour per status |
| Modal | White · 12px radius · backdrop blur · max-width 480px · close button top-right |
| Toast | Bottom-right · 4 second auto-dismiss · success (blue) · error (red) |

### 11.2 Responsive Breakpoints

| Breakpoint | Width | Layout behaviour |
|---|---|---|
| Mobile | < 640px | Single column; sidebar hidden (drawer); bottom nav; preview toggle |
| Tablet | 640–1024px | 2-column grids; sidebar collapsible; editor stacks vertically |
| Desktop | > 1024px | Full layout; sidebar visible; 3-col invoice grid; split editor |

### 11.3 Key UX Principles

- **Speed to first invoice:** Template → editor → download in under 3 minutes for a new user
- **Live preview always visible (desktop):** User sees every change in real time; no guessing the output
- **Progressive disclosure:** Advanced options (tax, discount, signature, colour) collapsed by default; expandable on demand
- **Autosave on blur:** Drafts save automatically; user never loses work
- **Clear empty states:** Every empty list includes an on-brand illustration, a short explanation, and a clear CTA
- **Plan limits shown proactively:** Free users see usage counters before they hit a wall; not just after
- **Consistent feedback:** Spinner on every async action · success toast on save / publish / download · inline error on every form

---

## 12. Security Requirements

### 12.1 Authentication Security

- Passwords hashed with bcryptjs, cost factor ≥ 10; never stored plain
- Access token (15 min) stored in memory only — never `localStorage` or `sessionStorage`
- Refresh token (7 days) stored in HttpOnly · Secure · SameSite=Strict cookie — JS cannot read it
- Refresh tokens hashed with bcryptjs before storage in DB
- Refresh token rotated on every `/auth/refresh` call; old token immediately invalidated
- Reuse of a rotated token signals a breach → all refresh tokens for that user revoked → force re-login
- `crypto.timingSafeEqual()` used for all token comparisons — no `===`
- Account lockout: 5 failed login attempts → 15-minute lock (TTL index on `loginAttempts`)
- Password reset tokens expire in 1 hour; hashed before storage; cleared after successful use
- Email verification tokens expire in 24 hours; cleared after use
- Auth error messages are generic — never reveal whether an email is registered

### 12.2 API Security

- `helmet()` with tuned CSP for Next.js SPA
- CORS: explicit `CLIENT_URL` origin from env — never `*` with credentials
- `express-mongo-sanitize()` in middleware chain — strips `$` and `.` from all inputs
- Rate limiting: 100 req/min global; 10 req/min on auth routes; 5 / 15 min on contact and forgot-password
- `assertOwnership()` enforced in every invoice controller — always 404, never 403, for another user's resource
- All MongoDB queries include `userId` filter — cross-user data access architecturally impossible
- `express.json({ limit: '10kb' })` — prevents large payload attacks
- Zod schema validation on every route body, query params, and path params

### 12.3 Data Security

- Signature canvas data (PNG base64) validated server-side: max 50KB; type must be `image/png`
- Logo uploads validated for MIME type (PNG / JPG / SVG) and file size (max 2MB) both client and server-side
- `DELETE /users/me` requires typed confirmation text — prevents accidental deletion
- TTL index auto-purges trashed invoices after 30 days — no manual intervention
- No passwords, tokens, or raw PII logged in Winston
- Sentry `beforeSend` configured to scrub sensitive fields before transmission

---

## 13. Non-Functional Requirements

### 13.1 Performance

| Metric | Target |
|---|---|
| LCP (Largest Contentful Paint) | < 2.5 seconds |
| INP (Interaction to Next Paint) | < 100ms |
| API response time (p95) | < 300ms |
| PDF generation time | < 5 seconds |
| Autosave debounce | 1 second after last field blur |
| Time to first invoice created | < 3 minutes (new user) |

### 13.2 Availability & Reliability

- Uptime target: 99.5% monthly
- `GET /health` and `GET /ready` implemented and monitored
- Graceful shutdown on SIGTERM — closes DB connection cleanly
- No unhandled promise rejections in production — global handler logs + alerts via Sentry

### 13.3 Scalability

- Stateless Express server — horizontally scalable
- MongoDB Atlas auto-scaling enabled
- PDF generation moves to a job queue in Phase 2 to prevent blocking request threads

### 13.4 Browser Support

| Browser | Minimum Version |
|---|---|
| Chrome | Latest 2 versions |
| Firefox | Latest 2 versions |
| Safari | 15+ |
| Edge | Latest 2 versions |
| Mobile Safari | iOS 15+ |
| Chrome for Android | Android 10+ |

### 13.5 Accessibility

- WCAG 2.1 AA compliance target
- All interactive elements keyboard navigable (Tab, Enter, Escape)
- Focus rings visible in blue — matches brand
- ARIA labels on all icon-only buttons
- Colour contrast ratio ≥ 4.5:1 for all text on backgrounds
- Signature canvas supports both mouse and touch input

---

## 14. MVP Scope & Phased Rollout

### Phase 1 — MVP (Core Product)

| Feature | Status |
|---|---|
| Email auth (register, login, logout, forgot/reset password, email verification) | ✅ |
| Dashboard with stats strip, invoice list, filters, search, sorting | ✅ |
| Invoice card action menu (edit, download, status change, duplicate, trash) | ✅ |
| Status system (Draft · Published · Archived) with enforced transitions | ✅ |
| Soft delete + 30-day trash with restore + permanent delete | ✅ |
| 3 invoice templates (Classic, Modern, Minimal) | ✅ |
| Full invoice editor with live preview | ✅ |
| Sender info, client info, invoice meta fields | ✅ |
| Line items with quantity, unit price, auto-calculated totals | ✅ |
| Font picker (6 options) | ✅ |
| Colour scheme picker (7 presets; blue-first) | ✅ |
| Signature (typed + canvas draw) | ✅ |
| Multi-currency (all ISO 4217 currencies) | ✅ |
| Tax label + percentage with toggle | ✅ |
| Auto-increment invoice number with prefix | ✅ |
| PDF download (server-side via Puppeteer) | ✅ |
| Autosave on field blur | ✅ |
| Invoice duplication | ✅ |
| User settings (profile, business defaults, password, account deletion) | ✅ |
| Plan management (usage display, upgrade CTA) | ✅ |
| Free plan limits (5 invoices/month, 5 downloads/month) | ✅ |
| Monthly counter reset cron job | ✅ |
| Public pages (Home all sections, About, Contact, Pricing, Privacy, Terms, 404) | ✅ |
| Health + readiness endpoints | ✅ |
| Responsive design (mobile, tablet, desktop) | ✅ |

### Phase 2 — Growth

| Feature | Notes |
|---|---|
| Stripe payment integration | Enable Pro billing at $6/month; subscription management |
| Discount field (Pro) | Fixed or percentage discount on invoice |
| Custom colour hex (Pro) | Beyond the 7 preset themes |
| Additional templates | 3 more templates; mix of layouts |
| Client management | Save and reuse client profiles |
| Invoice sharing via public link | View invoice in browser without downloading |
| Email invoice to client | Send PDF directly to client email from dashboard |
| Dashboard analytics | Monthly revenue chart, invoice status breakdown |
| PDF job queue | Decouple PDF generation from request thread |

### Phase 3 — Scale

| Feature | Notes |
|---|---|
| Team workspaces | Multiple users, shared invoice pool |
| Recurring invoices | node-cron auto-generation with configurable frequency |
| Payment tracking | Mark as paid / unpaid · record payment date |
| Multi-language invoices | Invoice output in client's language |
| Multiple taxes per invoice | e.g. GST + Service Tax simultaneously |
| Mobile app | PWA or React Native |
| Public API | Let Pro users generate invoices programmatically |

---

## 15. Open Questions & Risks

| # | Question / Risk | Priority |
|---|---|---|
| 1 | **PDF generation:** Puppeteer is accurate but adds ~200MB binary to the server. Is self-hosting Puppeteer on Render/Railway acceptable at launch, or should we use a third-party PDF API (e.g. Gotenberg, html-pdf-node)? | High |
| 2 | **Logo / image storage:** Base64 in MongoDB is simple for MVP but creates large documents. Should logos be stored in Cloudinary or S3 from day one? | Medium |
| 3 | **Stripe setup:** Pro plan requires a registered business entity and bank account. What is the timeline for this? Phase 2 cannot ship without it. | High |
| 4 | **Signature canvas on mobile:** `react-signature-canvas` touch accuracy must be tested on iOS Safari and Android Chrome before launch. Known quirks exist. | Medium |
| 5 | **Email provider:** Resend is recommended over Gmail SMTP for reliability and deliverability at scale. Needs an API key and verified sending domain. | Medium |
| 6 | **Template design:** Invoice templates need to be designed in HTML/CSS compatible with Puppeteer rendering. Who owns this design sprint, and when? | High |
| 7 | **Discount field:** Currently scoped to Phase 2 (Pro only). Should a basic discount option be in MVP for free users? Reassess before build starts. | Low |
| 8 | **GDPR / data export:** EU users have a right to export their data. Should `GET /users/me/export` (returns all invoices as JSON/CSV) be in MVP or Phase 2? | Medium |
| 9 | **Terms of Service:** Legal review required before the Pro paid tier launches. At minimum a standard SaaS ToS template should be in place at MVP launch. | High |
| 10 | **Monthly counter reset:** The cron approach is simple but not timezone-aware. All resets happen at UTC midnight on the 1st. Acceptable for MVP? | Low |