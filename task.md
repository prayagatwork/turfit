You are a principal product architect, startup CTO, senior UX designer, and full-stack engineering lead.

Your task is to design and build a production-ready startup-grade web platform for hosting and joining amateur sports games.

The product must feel launch-ready, scalable, robust, and commercially viable.

==================================================
1. PRODUCT OVERVIEW
==================================================

Build a web platform where:
1. A person can host a sports game/event.
2. The host can select:
   - sport
   - location
   - date
   - start time
   - end time
   - total number of players
   - customized rules
   - payment amount
   - QR code for payment collection
3. Other users can discover and join open events.
4. Each hosted event should generate a unique shareable link that the host can share on WhatsApp, Instagram, Telegram, or any social platform.
5. Players who join are added on a strict first-come-first-serve basis.
6. Payments are collected using the QR uploaded by the host.
7. Reminders must be sent:
   - 24 hours before the game: payment reminder to unpaid players
   - 12 hours before the game: unpaid players are flagged for removal and admin/host is notified
8. The admin/host can choose:
   - remove unpaid player
   - keep unpaid player and mark them as "cash payment expected"
9. Include all basic player management details and make the platform operationally strong enough to launch as a real startup.
10. Add thoughtful features that improve trust, conversion, retention, and operational excellence.

==================================================
2. CORE GOAL
==================================================

Create a complete platform specification and implementation plan for a startup-quality sports event hosting and participation marketplace/community platform.

The final output must be practical, opinionated, and implementation-ready.

Do not keep it generic. Make decisions where necessary.

==================================================
3. TARGET USERS
==================================================

Primary users:
- Casual sports organizers
- Local sports communities
- Amateur players looking to join games nearby
- Turf/ground organizers
- City-based sports groups

Secondary users:
- Super admins operating the platform
- Venue partners
- Event co-hosts
- Referees or game coordinators in future phases

==================================================
4. PLATFORM OBJECTIVES
==================================================

The platform should solve these problems:
- Organizing local sports games is messy on WhatsApp groups
- Hosts struggle with no-shows
- Collecting payments is unreliable
- Managing slots manually is inefficient
- Participants want easy discovery and frictionless joining
- Hosts need clear attendance, payment, and reminder systems
- A startup needs trust, repeat usage, and viral sharing

==================================================
5. MUST-HAVE PRODUCT CAPABILITIES
==================================================

A. EVENT HOSTING
- A host can create an event.
- Event creation form should include:
  - sport type
  - event title
  - short description
  - venue name
  - full address
  - map pin / geo coordinates
  - date
  - start time
  - end time
  - skill level (beginner/intermediate/advanced/open)
  - gender preference (optional)
  - age range (optional)
  - total player limit
  - minimum player threshold
  - price per player
  - QR code upload for payment
  - custom rules
  - cancellation policy
  - equipment notes
  - parking / amenities notes
  - jersey/color instructions
  - emergency contact info
  - visibility settings (public / unlisted / private invite only)
  - approval mode:
      1. auto-join until seats fill
      2. request-to-join with admin approval
  - waitlist enabled / disabled
  - co-hosts (optional)
  - refund rules
  - reporting time (for example: arrive 20 mins early)

B. EVENT DISCOVERY
- Users can browse or search open games.
- Filters:
  - sport
  - city
  - distance
  - date
  - time range
  - skill level
  - price range
  - available slots
  - gender preference
  - venue type
  - public/unlisted
- Sort by:
  - nearest
  - soonest
  - most popular
  - lowest price
  - highest rated host
  - most seats left

C. EVENT JOINING
- A player can join an event.
- Joining flow:
  - open event page
  - view details
  - click join
  - enter player details
  - confirm slot availability
  - get payment instructions
  - upload payment proof (if required)
  - see status:
      - joined
      - payment pending
      - payment submitted
      - payment verified
      - waitlisted
      - removed
      - cash on arrival approved
- First-come-first-serve seat allocation must be strict and concurrency-safe.

D. SHAREABLE EVENT LINK
- Every event gets:
  - unique public URL slug
  - short share link option
  - social share preview metadata
- Host can share to:
  - WhatsApp
  - Instagram bio/story link
  - Telegram
  - copied direct link
- Event landing page should be optimized for mobile.

E. PAYMENT FLOW
- Host uploads QR code image.
- Player sees:
  - payment amount
  - QR code
  - optional UPI/payment ID instructions
  - deadline for payment
- System should support:
  - manual payment verification by host/admin
  - optional payment proof upload by player
  - optional auto-marking as pending until confirmed
- Payment states:
  - unpaid
  - pending verification
  - paid
  - refunded
  - cash on arrival approved
  - overdue
  - removed for non-payment

F. REMINDERS AND NON-PAYMENT LOGIC
- 24 hours before event:
  - send reminder to unpaid players
  - notification via email, SMS, WhatsApp integration-ready, and in-app notification
- 12 hours before event:
  - unpaid players are flagged
  - notify admin/host with actionable options:
    1. remove player
    2. keep player and mark as cash payment
    3. extend grace time
    4. message player
- If player is removed:
  - their slot goes to next eligible waitlisted player
  - waitlisted player gets notification and payment countdown
- Every reminder must be logged in audit trail.

G. ADMIN / HOST CONTROL PANEL
Admin/host should be able to:
- create/edit/cancel events
- configure max player count
- edit custom rules
- review joined players
- review waitlist
- verify payments
- mark player as paid
- approve cash payment on arrival
- remove players
- promote waitlisted users
- resend reminder
- close registrations
- reopen registrations
- message all participants
- export participant list
- view attendance sheet
- mark no-show / attended
- issue refund notes
- track event performance

H. PLAYER PROFILE AND BASIC DETAILS
Collect robust player data:
- full name
- display name
- mobile number
- email
- age
- gender
- city
- profile photo
- emergency contact
- preferred sports
- skill level by sport
- dominant hand/foot (optional depending on sport)
- injuries/health notes (optional, consent based)
- payment history
- attendance history
- reliability score / no-show history
- ratings received as player
- sports interests
- availability preferences
- wallet/credits in future-ready design

I. TRUST AND SAFETY
- identity verification options
- report user
- block user
- host rating and reviews
- player rating and reviews
- fraud/spam detection flags
- duplicate booking prevention
- suspicious payment-proof detection readiness
- terms acceptance and waiver consent
- emergency contact access for host only when justified
- privacy controls
- moderation queue for abuse reports

==================================================
6. ADD HIGH-VALUE FEATURES THAT IMPROVE STARTUP VIABILITY
==================================================

Include these value-adding features in the product design:

1. WAITLIST AUTOMATION
- Once event is full, players can join waitlist.
- If a player leaves or is removed, auto-promote waitlisted player based on queue order.

2. HOST REPUTATION SYSTEM
- Host profile with:
  - rating
  - number of games hosted
  - completion rate
  - cancellation rate
  - response rate
  - verification badge

3. PLAYER RELIABILITY SCORE
- Based on:
  - attendance %
  - on-time payment %
  - no-show %
  - cancellations
  - behavior reports

4. EVENT CHAT OR ANNOUNCEMENT BOARD
- Event-specific communication:
  - announcements only by admin/host
  - optional chat for players
  - pinned rules
  - pre-game instructions

5. DIGITAL CHECK-IN
- Host can mark attendance at venue.
- QR-based or OTP-based check-in optional.

6. VENUE INTEGRATION READINESS
- Support linking events with partner turf/venue listings.
- Future feature: direct turf booking.

7. REPEAT EVENT TEMPLATES
- Host can reuse past event setup.
- Weekly recurring game setup supported.

8. REFERRAL / VIRAL LOOP
- Event share referral tracking
- Invite friends
- first event discount readiness
- group join incentive readiness

9. CALENDAR INTEGRATION
- Add event to Google Calendar / Apple Calendar / ICS

10. SMART NOTIFICATIONS
- reminders for:
  - join confirmation
  - payment pending
  - payment verified
  - event changed
  - event cancelled
  - waitlist promoted
  - final reporting reminder
  - weather alert readiness
  - low player count alert
  - event confirmed / event at risk

11. EVENT STATUS INTELLIGENCE
- statuses such as:
  - open
  - filling fast
  - full
  - waiting list open
  - payment pending
  - confirmed
  - at risk due to low players
  - cancelled
  - completed

12. STARTUP ANALYTICS
- conversion funnel
- event creation rate
- join completion rate
- payment completion rate
- no-show rate
- refund rate
- repeat participation rate
- CAC/LTV-ready event tracking design
- cohort retention readiness

==================================================
7. BUSINESS MODEL THINKING
==================================================

Design the product so it can support one or more future monetization models:
- platform fee per booking
- subscription for hosts
- premium verified host account
- venue partnerships
- promotion/boosted event listings
- community club packages
- convenience fee on payment
- branded leagues/tournaments
- sponsored equipment or local sports brand deals

==================================================
8. USER ROLES
==================================================

Define and support these roles:

1. Super Admin
- manages whole platform
- moderation
- revenue/configurations
- dispute handling
- analytics
- CMS/static content
- feature flags

2. Host/Admin
- creates and manages own events
- manages players and payments
- configures rules and roster

3. Co-host
- limited operational access
- can check attendance, send reminders, view roster

4. Player
- browse, join, pay, manage profile, review events

5. Venue Partner (future-ready)
- can list venue details
- manage slots/pricing in future phase

==================================================
9. DETAILED USER FLOWS
==================================================

Create complete UX flows for:

1. New user registration
2. Login
3. Guest join to event then forced account creation
4. Host onboarding
5. Event creation
6. Event publishing
7. Share event via unique link
8. Player joining from shared link
9. Player joining from discovery page
10. Payment submission
11. Host payment verification
12. Reminder flow 24h before
13. Non-payment review flow 12h before
14. Removal and waitlist promotion
15. Event cancellation
16. Refund handling
17. Attendance marking
18. Event completion
19. Ratings and review collection
20. Dispute/report abuse
21. Recurring event creation
22. Re-host past event

==================================================
10. FUNCTIONAL REQUIREMENTS
==================================================

The solution must define in detail:

A. AUTHENTICATION
- email + password
- mobile OTP
- social login readiness
- role-based access control
- session management
- secure password reset
- device/session audit

B. EVENT MANAGEMENT
- create/edit/delete/cancel event
- event duplication
- recurring events
- registration open/close windows
- cutoff time before game start
- min and max player controls
- waitlist

C. SLOT MANAGEMENT
- seat reservation logic
- concurrency-safe joins
- timeout on incomplete booking
- waitlist promotion
- duplicate entry checks
- anti-spam rate limits

D. PAYMENT MANAGEMENT
- QR upload
- proof upload
- manual verification dashboard
- payment deadlines
- reminders
- cash payment override
- removal workflow
- refund/manual refund note logging
- transaction history

E. NOTIFICATIONS
- email
- SMS integration-ready
- WhatsApp integration-ready
- push notifications
- in-app notification center
- notification preferences
- templates and scheduling

F. SEARCH AND DISCOVERY
- geolocation
- map support
- filtering
- SEO-friendly event pages
- structured metadata
- discoverability by sport and city

G. ADMIN TOOLS
- user moderation
- event moderation
- payment dispute handling
- suspension tools
- manual overrides
- audit trail
- dashboard KPIs

H. CONTENT AND CMS
- FAQ
- support pages
- policy pages
- city/sport landing pages
- blog/content marketing readiness

==================================================
11. NON-FUNCTIONAL REQUIREMENTS
==================================================

The product must be industry-ready and include:

- scalable architecture
- secure auth and authorization
- audit logging
- high availability design
- observability
- responsive design
- mobile-first UX
- SEO basics
- privacy compliance readiness
- data retention policy readiness
- admin override logging
- accessibility standards
- strong form validation
- rate limiting
- file upload security
- image optimization
- graceful error handling
- background job scheduler
- idempotent APIs where needed
- database transaction safety
- localization readiness
- timezone-safe event handling
- performance budget and caching strategy

==================================================
12. PREFERRED TECHNICAL STACK
==================================================

Use a modern, startup-friendly stack. Recommend and justify a strong stack.

Preferred default stack:
- Frontend: Next.js
- UI: React + TypeScript
- Styling: Tailwind CSS + component system
- Backend: Node.js with NestJS or Next.js backend, whichever is more production-appropriate
- Database: PostgreSQL
- ORM: Prisma
- Auth: Clerk/Auth.js/custom RBAC-capable auth
- Storage: S3-compatible storage for QR and proof uploads
- Queue/Jobs: BullMQ / Redis
- Notifications: email + SMS/WhatsApp integration-ready abstraction
- Maps: Google Maps or Mapbox abstraction
- Analytics: PostHog / GA4 readiness
- Infra: Docker + CI/CD + cloud deployment architecture
- Monitoring: Sentry + logs + metrics
- Search: database search first, Elasticsearch/OpenSearch future-ready

If you think another stack is better, explain why.

==================================================
13. DATABASE DESIGN
==================================================

Design a production-grade database schema with all important entities and relationships.

Include, but do not limit to:
- users
- profiles
- hosts
- sports
- venues
- events
- event_rules
- event_slots
- event_registrations
- waitlist_entries
- payments
- payment_proofs
- reminders
- notifications
- attendance
- reviews
- ratings
- disputes
- admin_actions
- audit_logs
- share_links
- referral_tracking
- recurring_event_templates
- cancellation_records
- refund_records
- user_preferences

For each table provide:
- purpose
- key fields
- relationships
- indexes
- constraints
- enum suggestions

==================================================
14. API DESIGN
==================================================

Design REST or GraphQL APIs for the platform.

Must include endpoints for:
- signup/login/logout
- user profile
- event create/update/delete
- event discovery
- event detail by slug/link
- join event
- leave event
- upload QR
- upload payment proof
- verify payment
- send reminders
- admin review unpaid players
- remove/keep cash payment override
- waitlist promotion
- mark attendance
- reviews and ratings
- reports/disputes
- analytics dashboard

For each API define:
- method
- route
- auth requirement
- request body
- response body
- validation rules
- error cases

==================================================
15. PAYMENT AND REMINDER LOGIC - CRITICAL
==================================================

Implement this logic carefully and explicitly:

1. When a player joins:
   - if seat available, assign seat
   - mark registration as payment_pending unless free event
   - record join timestamp for FCFS ordering
   - show QR/payment instructions

2. 24 hours before event:
   - identify all unpaid registrations
   - send reminder
   - log reminder status
   - show pending payment badge in admin panel

3. 12 hours before event:
   - identify still-unpaid registrations
   - notify host/admin with action queue
   - for each unpaid player admin can:
     a. remove from event
     b. keep and mark cash_on_arrival
     c. extend payment deadline
     d. message participant

4. If removed:
   - registration status becomes removed_non_payment
   - slot released
   - next waitlisted player promoted in order
   - new player gets payment alert and new deadline
   - all actions logged with actor and timestamp

5. Admin must always retain final control.
6. No automated permanent removal should happen without admin-configurable policy.
7. Add option for platform-level automation settings for future.

==================================================
16. EDGE CASES TO HANDLE
==================================================

Be extremely thorough and include edge cases such as:
- two users join last seat at same time
- user uploads fake/blank payment proof
- host changes event timing after players joined
- event does not reach minimum player threshold
- host cancels event
- player cancels after payment
- venue changes
- QR code updated after some players paid
- duplicate registrations using same mobile/email
- player removed and tries to rejoin
- waitlist user misses promotion window
- payment marked cash on arrival but player no-shows
- host abuses player removal
- timezone differences
- recurring event exceptions
- notification delivery failure
- storage upload failure
- malicious file upload
- link shared publicly causing spam joins
- invite-only mode
- private/unlisted event access
- refund disputes
- review abuse or fake ratings

==================================================
17. UX / UI REQUIREMENTS
==================================================

Design the UX to be modern, clean, mobile-first, and conversion-focused.

Pages/screens to include:
- landing page
- browse events
- event details
- create event
- host dashboard
- player dashboard
- registration/payment page
- profile page
- admin moderation panel
- notifications center
- waitlist management
- reviews and trust pages
- support/help pages

UX principles:
- minimal friction
- strong CTA hierarchy
- easy mobile sharing
- trustworthy payment UX
- transparent status badges
- clear deadlines
- visual slot fill indicators
- countdown timers
- polished forms
- skeleton loaders
- optimistic UX where safe
- strong empty states and error states

==================================================
18. SECURITY AND COMPLIANCE
==================================================

Include robust security design:
- RBAC
- signed URLs for uploads
- antivirus/file validation for uploads
- secure image storage
- PII protection
- encryption for sensitive data where appropriate
- audit logs for admin actions
- abuse rate limiting
- bot protection readiness
- CSRF/XSS/SQLi protections
- secure secrets management
- GDPR/privacy readiness
- consent logs for optional health/emergency data
- backup and recovery readiness

==================================================
19. ANALYTICS, ADMIN, AND OPERATIONS
==================================================

Add internal dashboards and operational capabilities:
- number of events created
- active users
- join conversion
- payment success ratio
- unpaid ratio
- no-show ratio
- repeat user rate
- top sports
- top cities
- top hosts
- disputed events
- suspicious users
- reminder effectiveness
- seat fill rate
- event completion quality

Also add:
- support ticket readiness
- CMS for banners/policies
- feature flags
- admin notes on users/events
- internal tags
- operational exports

==================================================
20. FUTURE ROADMAP IDEAS
==================================================

Propose future phases such as:
- full payment gateway integration
- escrow / platform wallet
- subscription passes
- leagues/tournaments
- AI matchmaking by skill/location
- team balancing suggestions
- weather-aware alerts
- venue booking engine
- host insurance / waiver system
- B2B corporate sports events
- local club pages
- sponsor placements
- gamification and badges

==================================================
21. OUTPUT FORMAT REQUIRED
==================================================

Provide the response in the following exact structure:

1. Executive Summary
2. Product Vision
3. User Roles
4. Detailed Feature List
5. End-to-End User Flows
6. Functional Requirements
7. Non-Functional Requirements
8. Recommended Tech Stack
9. System Architecture
10. Database Schema
11. API Design
12. Reminder and Payment Logic
13. Admin and Moderation Design
14. UX/UI Screen Breakdown
15. Security and Compliance
16. Edge Cases and Failure Scenarios
17. Analytics and Business Metrics
18. Monetization Options
19. Go-to-Market Suggestions
20. MVP vs V2 Roadmap
21. Suggested Folder Structure
22. Suggested Development Milestones
23. QA/Test Strategy
24. Launch Readiness Checklist

==================================================
22. IMPLEMENTATION STYLE
==================================================

Your answer must:
- be specific
- be implementation-oriented
- make sensible assumptions
- avoid vague fluff
- include startup-grade thinking
- include operational details
- include data modeling details
- include product and engineering tradeoffs
- include both MVP and scalable future-ready recommendations

Where useful, provide:
- tables
- bullet points
- database schema suggestions
- API examples
- user journey details
- architecture explanations

==================================================
23. QUALITY BAR
==================================================

The quality bar is:
- Y Combinator startup launch quality
- investor-demo ready
- engineering handoff ready
- product team ready
- designer ready
- backend/frontend ready

Assume this product will actually be built and launched in a real market.

Do not leave obvious gaps.
Fill in missing but necessary features proactively.
Think like a founder and CTO who wants this startup to succeed.

Now produce the full product specification.
