# 1. Executive Summary

`Turf` is a mobile-first web platform for discovering, hosting, and joining amateur sports games with structured payments, strict slot allocation, reminder automation, and operational controls strong enough for a real city-by-city launch.

The MVP should optimize for five outcomes:
- hosts can create and share a game in under 3 minutes
- players can join from a public link in under 90 seconds
- last-seat allocation is concurrency-safe and auditable
- unpaid players are handled through timed reminders and explicit host decisions
- admins have enough moderation, analytics, and override tooling to operate the platform without spreadsheet work

Recommended launch scope:
- sports pickup games and turf-based bookings in one country first
- public and unlisted events
- host-uploaded QR payments with manual verification
- waitlist, reminders, attendance, ratings, and host reputation
- city-based SEO landing pages and shareable event links

Commercially, the product supports host subscriptions, booking fees, promoted listings, verified host badges, and venue partnerships without needing a major platform rewrite.

# 2. Product Vision

Build the operating system for local amateur sports. The product replaces chaotic WhatsApp coordination with a trusted workflow for discovery, joining, payment, reminders, check-in, and repeat play.

Product principles:
- mobile-first because most joins happen from shared links
- trust before growth because no-shows and fake intent kill liquidity
- host leverage because supply creation is the hardest part early
- operational visibility because manual intervention is unavoidable in marketplace MVPs
- city density over breadth because repeated local usage matters more than catalog size

North-star experience:
- a host creates a game, shares one link, fills seats quickly, sees who paid, gets reminders handled automatically, and checks players in at the venue
- a player discovers nearby games, understands skill/price/trust instantly, joins with low friction, pays via QR, and builds a reliability profile over time

# 3. User Roles

| Role | Core Permissions | Notes |
| --- | --- | --- |
| Super Admin | manage all users, events, disputes, analytics, CMS, flags, audit tools | internal platform operators |
| Host/Admin | create events, manage roster, verify payments, message participants, mark attendance | owns event supply |
| Co-host | view roster, send announcements, check attendance, assist payment ops | no billing or policy changes by default |
| Player | browse, join, pay, waitlist, review, manage profile | most traffic volume |
| Venue Partner | future venue listing and inventory controls | phase 2+ |

RBAC model:
- global roles in `users.role`
- event-scoped permissions in `event_memberships`
- sensitive actions gated by policy checks plus audit logging

# 4. Detailed Feature List

## Core Marketplace
- browse public games by sport, city, date, price, skill, and distance
- create public, unlisted, or invite-only events
- unique event slug plus optional short share code
- FCFS join, request-to-join mode, or waitlist mode
- mobile event landing pages with strong trust cues

## Event Hosting
- event title, sport, description, venue, map pin, date, start/end time
- skill level, gender preference, age range, equipment notes, parking notes, jersey notes
- player limit, minimum player threshold, reporting time, cancellation policy, refund rules
- price per player, payment deadline policy, QR upload, payment instructions
- co-host assignment and recurring template reuse

## Joining and Registration
- guest-to-account join flow
- seat reservation window during join checkout
- player profile autofill and emergency contact capture
- registration statuses: `joined`, `payment_pending`, `payment_submitted`, `payment_verified`, `waitlisted`, `removed`, `cash_on_arrival`
- duplicate booking prevention per event

## Payments
- host-uploaded QR
- optional proof upload by player
- manual verification queue
- cash-on-arrival override
- refund note logging and cancellation handling

## Reminders and Automation
- 24-hour unpaid reminder
- 12-hour unpaid review queue for host/admin
- waitlist auto-promotion when a seat is released
- countdown windows for promoted waitlist players
- notification templates across email, SMS/WhatsApp-ready, and in-app

## Communication and Coordination
- host-only announcement board per event
- optional participant chat that can be disabled per event
- pinned rules and pre-game instructions
- message-all participants action from host dashboard
- moderation-visible chat retention

## Attendance and Calendar
- manual check-in
- OTP or QR check-in readiness
- Google Calendar / Apple Calendar / ICS export
- reporting-time reminder and final pre-game briefing notices

## Trust and Retention
- host verification badge
- host rating and completion metrics
- player reliability score
- abuse reports, user blocking, moderation queue
- attendance history and no-show tracking
- referral attribution and repeat event templates

## Admin and Operations
- moderation dashboard
- suspicious activity flags
- export participants
- event analytics and funnel metrics
- CMS and static policy page controls
- feature flags for automation policies

# 5. End-to-End User Flows

## 5.1 New user registration
1. User lands on browse page or shared link.
2. User signs up via email/password or mobile OTP.
3. System creates `users`, `profiles`, default preferences, and notification settings.
4. User verifies email or mobile before high-trust actions such as hosting or review submission.

## 5.2 Login
1. User authenticates via email/password or OTP.
2. Access token and refresh token/session cookie are issued.
3. Risk checks run on device, IP, and abuse flags.
4. User is redirected to their last intended action or dashboard.

## 5.3 Guest join then forced account creation
1. Guest opens event page and clicks `Join`.
2. System reserves a short-lived provisional seat for 5 minutes.
3. Guest enters name, mobile, email, and emergency contact.
4. Guest is forced to create an account or verify OTP before confirmation.
5. Reservation is converted into a real registration if identity step completes in time.

## 5.4 Host onboarding
1. User chooses `Become a host`.
2. Platform collects city, preferred sports, payout/payment collection preferences, optional identity proof, and support contact.
3. User accepts host terms, waiver handling rules, and community standards.
4. Host profile is created; optional verification review is queued.

## 5.5 Event creation
1. Host fills event form.
2. Frontend validates time range, capacity rules, pricing, and visibility mode.
3. API stores draft event and uploads QR image via signed URL.
4. Host previews mobile event page before publishing.

## 5.6 Event publishing
1. Host clicks `Publish`.
2. API validates publish rules: venue, date/time, player limits, payment settings, policy text.
3. Event slug and share links are generated.
4. Search index and city/sport listing entries are updated.

## 5.7 Share event via unique link
1. Host copies canonical URL or short link.
2. Share metadata renders social image, sport, venue, time, price, seats left.
3. Referral token is appended for invitation attribution.

## 5.8 Player joining from shared link
1. Player opens event page.
2. System shows trust cues, seat count, host rating, payment amount, and payment deadline.
3. Player clicks `Join`, confirms profile, and is allocated a seat or waitlist spot.
4. Player sees QR and payment instructions immediately.

## 5.9 Player joining from discovery page
1. Player filters browse results.
2. Player opens detail page.
3. Join flow mirrors shared-link journey.

## 5.10 Payment submission
1. Player pays externally using the host QR.
2. Player uploads payment proof or marks `paid, awaiting verification`.
3. Payment record and optional proof record are created.
4. Host/admin sees an item in the verification queue.

## 5.11 Host payment verification
1. Host reviews proof, payer name, amount, and timestamp.
2. Host marks payment `verified`, `rejected`, or `needs clarification`.
3. Registration payment state is updated atomically.
4. Notification is sent to player and logged.

## 5.12 Reminder flow 24h before
1. Scheduler finds registrations with `payment_pending` or `pending_verification`.
2. Reminder is sent on all enabled channels.
3. Reminder record and audit trail entry are created.

## 5.13 Non-payment review flow 12h before
1. Scheduler flags still-unpaid registrations.
2. Host/admin receives a task queue with one-click actions.
3. Actions available: remove, cash on arrival, extend deadline, message participant.
4. No auto-removal occurs unless a future automation policy is enabled.

## 5.14 Removal and waitlist promotion
1. Host removes unpaid player.
2. Registration becomes `removed_non_payment`.
3. Seat is released inside a transaction.
4. Oldest eligible waitlist entry is promoted.
5. New player gets a payment countdown and join confirmation.

## 5.15 Event cancellation
1. Host/admin cancels event with reason.
2. All participants are notified.
3. Refund notes and follow-up actions are created.
4. Host cancellation affects reputation metrics.

## 5.16 Refund handling
1. Host/admin records refund decision and amount.
2. Refund notes capture off-platform transfer details.
3. Dispute path remains available if player contests.

## 5.17 Attendance marking
1. Host opens roster at venue.
2. Host checks players in manually or via OTP/QR.
3. Attendance events update reliability scores.

## 5.18 Event completion
1. Event status moves to `completed`.
2. Ratings and review prompts are sent.
3. Analytics and host/player metrics are recalculated.

## 5.19 Ratings and review collection
1. Players rate host and event.
2. Hosts can rate player reliability/behavior.
3. Fraud heuristics hide suspicious review patterns for moderation.

## 5.20 Dispute/report abuse
1. User reports player, host, review, or payment issue.
2. Case is queued for moderation.
3. Admin actions are fully audited.

## 5.21 Recurring event creation
1. Host duplicates a past event or creates a recurring template.
2. System generates future draft instances with exception support.
3. Host publishes each occurrence or sets auto-publish policy.

## 5.22 Re-host past event
1. Host chooses `Re-host`.
2. Previous event metadata is cloned.
3. Venue, timing, and pricing can be edited before publish.

# 6. Functional Requirements

## Authentication
- email/password with verification
- mobile OTP for low-friction signup and login
- social login readiness via provider abstraction
- refresh-token or session-cookie strategy with device/session audit
- password reset and suspicious login alerts

## Event Management
- draft, published, cancelled, completed event lifecycle
- public, unlisted, invite-only visibility
- recurring templates and duplication
- minimum and maximum player rules
- registration open/close windows and pre-start cutoff

## Slot Management
- FCFS seat assignment with database locking
- join reservation timeout
- duplicate registration prevention
- waitlist queue and promotion deadlines
- anti-spam join rate limits

## Payment Management
- QR upload and secure display
- payment instructions and deadlines
- proof upload with file validation
- manual verification and rejection reasons
- cash-on-arrival override and refund note tracking

## Notifications
- email, SMS/WhatsApp-ready abstraction, push-ready design, in-app center
- templates by event state and payment state
- per-user notification preferences
- delivery logs and retry strategy

## Communication and Calendar
- event announcements and optional chat
- participant broadcast messaging
- ICS feed and calendar-add links on event detail and post-join screens

## Search and Discovery
- city pages, sport pages, nearby search
- filters and sorting
- slug-based SEO event pages
- map abstraction and venue geocoding

## Admin Tools
- event and user moderation
- dispute handling
- internal notes, tags, suspension actions
- analytics dashboards and CSV export
- audit trail on privileged actions

## Content/CMS
- FAQ, policy pages, support pages
- city/sport landing pages
- hero banners and SEO content slots

# 7. Non-Functional Requirements

- horizontal scaling for read-heavy browse traffic
- PostgreSQL transaction safety for joins and payment-state changes
- background jobs for reminders, delivery retries, and analytics aggregation
- 99.9% availability target for core browse/join flows
- mobile-first responsive experience
- WCAG AA baseline accessibility
- signed uploads, content-type checks, and malware scanning pipeline
- PII minimization, field-level encryption for sensitive data, and access logging
- timezone-safe event storage in UTC with venue-local rendering
- rate limits on auth, join, uploads, and report abuse flows
- observability via logs, metrics, traces, and error monitoring
- cache strategy for browse/search pages and hot event pages
- localization-ready content model

# 8. Recommended Tech Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js App Router + React + TypeScript | SEO, shareable landing pages, server rendering, fast consumer UX |
| UI | Tailwind CSS + reusable component system | fast iteration with consistent design tokens |
| Backend API | NestJS | strong modularity for RBAC, jobs, admin operations, and long-term complexity |
| Database | PostgreSQL | transactional integrity for seat allocation and payment workflows |
| ORM | Prisma | developer velocity with typed access and migrations |
| Cache/Queue | Redis + BullMQ | reminders, retries, async notifications, analytics jobs |
| Auth | Clerk or Auth.js + custom RBAC tables | email/password, OTP, social-readiness, session tooling |
| Storage | S3-compatible object storage | QR, proofs, profile photos, signed URLs |
| Search | PostgreSQL first, trigram + geospatial indexing | enough for MVP without search-cluster overhead |
| Maps | Mapbox abstraction | flexible cost structure and geocoding support |
| Notifications | provider abstraction over email and SMS/WhatsApp vendors | avoids lock-in |
| Analytics | PostHog + warehouse-ready event schema | funnel and retention visibility |
| Monitoring | Sentry + structured logs + metrics | operational clarity |
| Infra | Docker, GitHub Actions, Vercel for web, container runtime for API/workers | fast startup-friendly deployment |

Why not a Next.js-only backend:
- the product has enough operational complexity that dedicated API modules and worker processes will age better than overloading route handlers
- reminder jobs, admin queues, and moderation policies fit NestJS cleanly

# 9. System Architecture

## High-level services
- `web`: Next.js app for landing pages, event browse, event detail, host/player dashboards
- `api`: NestJS REST API for auth integration, events, registrations, payments, moderation, analytics
- `worker`: BullMQ workers for reminders, promotion windows, delivery retries, metrics aggregation
- `db`: PostgreSQL
- `cache/queue`: Redis
- `storage`: S3-compatible bucket
- `analytics`: PostHog plus internal event stream

## Request flow
1. Browser requests Next.js page.
2. Next.js fetches public data from API or cached read models.
3. User mutations go to NestJS API.
4. API writes transactional data to PostgreSQL.
5. Domain events enqueue jobs and notification tasks.
6. Workers process reminders, waitlist promotions, retries, and metric aggregation.

## Core domain boundaries
- `identity`
- `profiles`
- `events`
- `registrations`
- `payments`
- `notifications`
- `moderation`
- `analytics`
- `content`

## Concurrency design for last-seat joins
- wrap join flow in a DB transaction
- lock the event inventory row with `SELECT ... FOR UPDATE`
- verify event is open, not past cutoff, and user is eligible
- verify no existing active registration for same user/event
- insert registration with `join_sequence`
- increment confirmed/reserved count atomically
- commit or fail with deterministic `SEAT_UNAVAILABLE`

## Deployment topology
- CDN in front of Next.js static and image assets
- regional API + worker deployment near primary city cluster
- read replica optional once browse load grows
- nightly backups and point-in-time recovery enabled

# 10. Database Schema

Enums:
- `user_role`: `super_admin`, `host`, `player`, `venue_partner`
- `event_visibility`: `public`, `unlisted`, `private_invite`
- `approval_mode`: `auto_join`, `request_to_join`
- `event_status`: `draft`, `published`, `open`, `filling_fast`, `full`, `waitlist_open`, `payment_pending`, `confirmed`, `at_risk`, `cancelled`, `completed`
- `registration_status`: `reserved`, `joined`, `payment_pending`, `payment_submitted`, `payment_verified`, `waitlisted`, `removed_non_payment`, `removed_manual`, `cancelled_by_player`, `cash_on_arrival`, `checked_in`, `no_show`
- `payment_status`: `unpaid`, `pending_verification`, `paid`, `refunded`, `cash_on_arrival`, `overdue`, `rejected`
- `notification_channel`: `email`, `sms`, `whatsapp`, `push`, `in_app`
- `review_target_type`: `host`, `player`, `event`
- `dispute_status`: `open`, `investigating`, `resolved`, `rejected`

## Table design

| Table | Purpose | Key fields | Relationships | Indexes / Constraints |
| --- | --- | --- | --- | --- |
| `users` | auth-linked user identity | `id`, `auth_provider_id`, `role`, `status`, `created_at` | 1:1 `profiles`; 1:n `sessions`, `events`, `registrations` | unique `auth_provider_id`; index `role,status` |
| `profiles` | user-facing and operational profile data | `user_id`, `full_name`, `display_name`, `mobile`, `email`, `city`, `dob`, `gender`, `emergency_contact_name`, `emergency_contact_phone`, `avatar_url` | belongs to `users` | unique nullable `mobile`; unique nullable `email`; GIN/trigram on name |
| `profile_sports` | per-sport preferences and skill | `user_id`, `sport_id`, `skill_level`, `dominant_side`, `preferred`, `injury_notes`, `availability_notes` | belongs to user and sport | unique `(user_id,sport_id)` |
| `user_preferences` | notification and discovery prefs | `user_id`, `sports`, `preferred_times`, `notif_settings`, `privacy_settings` | belongs to `users` | index `user_id` |
| `sports` | supported sport catalog | `id`, `slug`, `name`, `team_size_default` | referenced by events | unique `slug` |
| `venues` | normalized venue records | `id`, `name`, `address`, `city`, `lat`, `lng`, `venue_type`, `amenities`, `partner_id` | 1:n `events` | index on `city`; geospatial index on coordinates |
| `host_profiles` | host reputation and verification | `user_id`, `bio`, `rating_avg`, `games_hosted`, `completion_rate`, `cancellation_rate`, `response_rate`, `verification_status` | belongs to `users` | index `verification_status,rating_avg` |
| `events` | primary event entity | `id`, `host_user_id`, `sport_id`, `venue_id`, `title`, `slug`, `description`, `visibility`, `approval_mode`, `status`, `starts_at_utc`, `ends_at_utc`, `reporting_time_mins`, `player_limit`, `min_players`, `price_per_player`, `payment_due_hours_before`, `waitlist_enabled`, `registration_closes_at`, `share_short_code` | belongs to host, sport, venue; 1:n registrations/payments/reviews | unique `slug`; unique `share_short_code`; index `status,visibility,starts_at_utc`; index `sport_id,city`; partial index for published events |
| `event_details` | less-frequently queried event metadata | `event_id`, `skill_level`, `gender_pref`, `age_min`, `age_max`, `rules`, `equipment_notes`, `parking_notes`, `jersey_notes`, `cancellation_policy`, `refund_rules`, `emergency_contact_info`, `invite_code_hash` | belongs to `events` | index `event_id` |
| `event_rules` | structured custom rules and waivers | `id`, `event_id`, `rule_type`, `title`, `body`, `sort_order`, `is_required_ack` | belongs to `events` | index `event_id,sort_order` |
| `event_memberships` | event-scoped permissions | `event_id`, `user_id`, `role`, `added_by_user_id` | belongs to event and user | unique `(event_id,user_id,role)` |
| `event_capacity` | inventory counters | `event_id`, `confirmed_count`, `reserved_count`, `waitlist_count`, `version` | belongs to event | unique `event_id` |
| `event_slots` | auditable slot assignments | `id`, `event_id`, `slot_number`, `status`, `registration_id`, `reserved_until` | belongs to event and optionally registration | unique `(event_id,slot_number)`; index `event_id,status` |
| `event_templates` | recurring or reusable setups | `id`, `host_user_id`, `name`, `recurrence_rule`, `base_payload`, `active` | host-owned | index `host_user_id,active` |
| `event_exceptions` | recurrence overrides | `template_id`, `occurrence_date`, `exception_payload`, `status` | belongs to template | unique `(template_id,occurrence_date)` |
| `registrations` | player participation and slot state | `id`, `event_id`, `user_id`, `status`, `join_sequence`, `joined_at`, `seat_expires_at`, `payment_deadline_at`, `source`, `referral_code`, `removed_reason`, `cash_expected` | belongs to event and user | unique partial on `(event_id,user_id)` for active statuses; index `event_id,status,join_sequence`; index `payment_deadline_at` |
| `waitlist_entries` | ordered waitlist | `id`, `event_id`, `user_id`, `position`, `status`, `promoted_at`, `promotion_expires_at` | belongs to event and user | unique active `(event_id,user_id)`; index `event_id,status,position` |
| `payments` | payment intent/state | `id`, `registration_id`, `event_id`, `user_id`, `amount`, `currency`, `status`, `host_qr_version`, `submitted_at`, `verified_at`, `verified_by_user_id`, `rejection_reason` | belongs to registration/event/user | index `event_id,status`; index `registration_id` |
| `payment_proofs` | uploaded proof files | `id`, `payment_id`, `object_key`, `mime_type`, `file_size`, `sha256`, `scan_status`, `ocr_summary` | belongs to payment | unique `sha256`; index `scan_status` |
| `payment_qr_assets` | versioned host QR configs | `id`, `event_id`, `version`, `object_key`, `instructions`, `upi_id`, `active` | belongs to event | unique `(event_id,version)`; partial unique active per event |
| `reminders` | scheduled/sent reminder records | `id`, `event_id`, `registration_id`, `type`, `scheduled_for`, `sent_at`, `status`, `channel`, `provider_message_id` | belongs to event/registration | index `scheduled_for,status`; index `event_id,type` |
| `notifications` | user notification center | `id`, `user_id`, `event_id`, `channel`, `template_key`, `title`, `body`, `cta_url`, `read_at`, `delivery_status` | belongs to user | index `user_id,read_at`; index `delivery_status` |
| `attendance` | check-in outcomes | `id`, `event_id`, `registration_id`, `status`, `checked_in_at`, `checked_in_by_user_id`, `method` | belongs to event/registration | unique `registration_id`; index `event_id,status` |
| `ratings` | raw star ratings | `id`, `author_user_id`, `target_type`, `target_user_id`, `event_id`, `score`, `status` | belongs to author and event | unique scoped rating constraint per author/event/target |
| `reviews` | optional review text tied to rating | `id`, `rating_id`, `review_text`, `status`, `moderated_by_user_id` | belongs to rating | unique `rating_id` |
| `event_announcements` | host/co-host broadcast messages | `id`, `event_id`, `author_user_id`, `title`, `body`, `is_pinned`, `created_at` | belongs to event and author | index `event_id,created_at` |
| `event_chat_messages` | optional participant chat | `id`, `event_id`, `author_user_id`, `body`, `status`, `created_at` | belongs to event and author | index `event_id,created_at`; moderation index `status` |
| `disputes` | abuse and payment cases | `id`, `reporter_user_id`, `target_user_id`, `event_id`, `payment_id`, `type`, `status`, `priority`, `summary` | belongs to many optional entities | index `status,priority`; index `event_id` |
| `admin_actions` | privileged actions history | `id`, `actor_user_id`, `target_type`, `target_id`, `action`, `reason`, `metadata`, `created_at` | belongs to actor | index `target_type,target_id`; index `actor_user_id` |
| `audit_logs` | immutable audit trail | `id`, `actor_user_id`, `entity_type`, `entity_id`, `event_type`, `before_json`, `after_json`, `ip`, `user_agent`, `created_at` | cross-cutting | index `entity_type,entity_id,created_at` |
| `share_links` | share tracking | `id`, `event_id`, `code`, `created_by_user_id`, `channel_hint`, `is_short_link`, `click_count` | belongs to event | unique `code`; index `event_id` |
| `referral_tracking` | viral attribution | `id`, `event_id`, `referrer_user_id`, `invite_code`, `invitee_user_id`, `clicked_at`, `joined_at` | belongs to event | unique `(event_id,invite_code,invitee_user_id)` |
| `cancellation_records` | event/player cancellation metadata | `id`, `event_id`, `registration_id`, `initiated_by_user_id`, `reason`, `refund_note`, `created_at` | belongs to event/registration | index `event_id` |
| `refund_records` | manual refund bookkeeping | `id`, `payment_id`, `event_id`, `user_id`, `amount`, `method_note`, `status`, `processed_by_user_id`, `processed_at` | belongs to payment | index `event_id,status` |
| `blocked_users` | user blocking graph | `blocker_user_id`, `blocked_user_id`, `created_at` | user-to-user | unique `(blocker_user_id,blocked_user_id)` |
| `support_tickets` | support and ops readiness | `id`, `requester_user_id`, `event_id`, `category`, `status`, `priority`, `summary`, `assigned_to_user_id` | belongs to requester and optionally event | index `status,priority`; index `event_id` |
| `feature_flags` | platform-level rollouts | `key`, `variant`, `rules_json`, `enabled` | global | unique `key` |
| `cms_pages` | static/support content | `slug`, `title`, `body_json`, `seo_title`, `seo_description`, `published_at` | standalone | unique `slug` |

Critical constraints:
- active registration uniqueness prevents duplicate joins
- waitlist uniqueness prevents re-queue spam
- all event timestamps stored in UTC; venue timezone stored separately if needed
- file uploads accepted only after signed URL issuance and metadata validation

# 11. API Design

API style: REST for MVP. Public-read endpoints can be cached aggressively; authenticated mutations require idempotency keys on critical writes.

## Auth

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/auth/signup` | none | `name,email,password,mobile?` | user + session | duplicate email/mobile, weak password |
| `POST` | `/v1/auth/login` | none | `email,password` or `mobile,otp` | user + session | invalid creds, locked account |
| `POST` | `/v1/auth/logout` | user | none | `204` | invalid session |
| `POST` | `/v1/auth/password-reset` | none | `email` | `202` | rate-limited |

## Profile

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/v1/me` | user | none | profile dashboard payload | unauthorized |
| `PATCH` | `/v1/me/profile` | user | editable profile fields | updated profile | invalid mobile/email, consent checks |

## Events

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events` | host | create-event payload | draft event | invalid timing, invalid capacity, missing QR for paid event |
| `PATCH` | `/v1/events/:id` | host/co-host policy | partial event payload | updated event | forbidden, event started, invalid change policy |
| `POST` | `/v1/events/:id/publish` | host | none | published event | draft incomplete |
| `DELETE` | `/v1/events/:id` | host/admin | optional reason | `204` | forbidden, already completed |
| `GET` | `/v1/events` | optional | filters and sort query | paginated event list | invalid geo/date filters |
| `GET` | `/v1/events/:slug` | optional | none | event detail page payload | 404, access denied for private event |
| `GET` | `/v1/events/:slug/calendar.ics` | optional | none | ICS file | 404, access denied for private event |

## Registration

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events/:id/join` | user | `team_notes?`, `source?`, `idempotency_key` | registration status + payment instructions | seat unavailable, duplicate active registration, blocked user, invite code required |
| `POST` | `/v1/events/:id/leave` | user | `reason` | updated registration | too late to cancel, refund policy constraints |
| `POST` | `/v1/events/:id/waitlist/accept-promotion` | user | none | confirmed registration | promotion expired |

## Uploads and Payments

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events/:id/payment-qr/upload-url` | host | `filename,mime_type,size` | signed upload URL | invalid file type, too large |
| `POST` | `/v1/registrations/:id/payment-proofs/upload-url` | user | `filename,mime_type,size` | signed upload URL | forbidden, too large |
| `POST` | `/v1/registrations/:id/payments` | user | `amount,proof_object_key?,payer_note?` | payment created | amount mismatch, duplicate pending payment |
| `POST` | `/v1/payments/:id/verify` | host/admin | `decision,status,reason?` | updated payment + registration | forbidden, already verified |

## Reminders and Unpaid Review

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events/:id/reminders/send` | host/admin | `type,registration_ids?` | send summary | event not eligible |
| `GET` | `/v1/events/:id/unpaid-review` | host/admin | query filters | unpaid action queue | forbidden |
| `POST` | `/v1/registrations/:id/unpaid-action` | host/admin | `action=remove|cash_on_arrival|extend_deadline|message`, `deadline?`, `message?`, `reason` | updated registration | invalid action, forbidden, registration no longer unpaid |

## Announcements and Chat

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events/:id/announcements` | host/co-host | `title,body,is_pinned` | created announcement | forbidden |
| `GET` | `/v1/events/:id/announcements` | participant | none | announcement list | forbidden |
| `POST` | `/v1/events/:id/chat-messages` | participant if enabled | `body` | created message | chat disabled, blocked user |

## Attendance

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events/:id/attendance` | host/co-host | `registration_id,status,method` | updated attendance | registration invalid |

## Reviews and Disputes

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/v1/events/:id/reviews` | user | `target_type,target_user_id?,rating,review_text` | review | not eligible, duplicate review |
| `POST` | `/v1/disputes` | user | `type,target_id,event_id?,payment_id?,summary,details` | dispute case | invalid target |

## Analytics

| Method | Route | Auth | Request | Response | Validation / Errors |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/v1/host/dashboard` | host | date filters | host KPIs and recent events | forbidden |
| `GET` | `/v1/admin/analytics` | super_admin | date filters, city, sport | platform KPI payload | forbidden |

Sample join request:

```json
{
  "source": "shared_link",
  "idempotency_key": "91a447fb-84fa-4ceb-a53f-4f9d4b3f7d55"
}
```

Sample join response:

```json
{
  "registrationId": "reg_123",
  "status": "payment_pending",
  "paymentDeadlineAt": "2026-04-18T10:00:00Z",
  "eventStatus": "open",
  "seatType": "confirmed",
  "paymentInstructions": {
    "amount": 300,
    "currency": "INR",
    "qrImageUrl": "https://cdn.example.com/...",
    "upiId": "host@upi"
  }
}
```

# 12. Reminder and Payment Logic

## Registration and payment lifecycle
1. Player joins event.
2. If free event, status becomes `joined`.
3. If paid event, status becomes `payment_pending`.
4. Payment deadline defaults to `min(event_start - 12h, join_time + host_configured_window)`.
5. Payment proof submission changes payment status to `pending_verification`.
6. Host verification changes registration to `payment_verified`.

## 24-hour reminder job
- cron runs every 15 minutes
- query events starting between `now + 23h45m` and `now + 24h15m`
- fetch registrations in `payment_pending` or `payment_submitted`
- create reminder records per channel
- send via provider abstraction
- retry transient failures with exponential backoff
- mark reminder outcomes and write audit logs

## 12-hour unpaid review job
- cron runs every 15 minutes
- query events starting between `now + 11h45m` and `now + 12h15m`
- create host/admin task items for still-unpaid registrations
- set registration flag `requires_payment_review = true`
- send host/admin actionable notification

## Host/admin action rules
- `remove`: set registration `removed_non_payment`, release seat, audit actor/reason
- `cash_on_arrival`: set payment state `cash_on_arrival`, keep seat
- `extend_deadline`: set new `payment_deadline_at`, clear current review flag
- `message`: open outbound notification without state change

## Waitlist promotion rules
- on seat release, transaction selects earliest waitlist entry with status `waiting`
- promoted player becomes registration `payment_pending`
- new payment deadline is `min(event_start - 6h, now + promotion_window)`
- if player does not accept or pay within promotion window, seat moves to next player

## QR versioning rule
- each QR update increments `host_qr_version`
- future payment submissions use latest active version
- existing payments retain submitted QR version for audit

## Fraud checks
- reject blank or unsupported proof uploads
- hash duplicate proofs to catch re-use across users
- OCR/similarity heuristics flag suspicious proofs for manual review
- repeated proof rejection lowers reliability score

## Admin override principle
- no irreversible automatic player removal in MVP
- platform-level future flag can enable limited automation by host policy

# 13. Admin and Moderation Design

## Super admin console modules
- user management
- event moderation
- dispute center
- suspicious activity queue
- CMS/pages
- feature flags
- analytics
- exports

## Host control panel modules
- event overview with fill rate and countdowns
- roster and payment verification queue
- waitlist management
- reminders and participant messaging
- attendance sheet
- event performance and repeat template actions

## Moderation rules
- review text and report abuse queue
- host abuse detection using removal-rate anomalies
- repeated no-show or payment-fraud player flags
- shadow restrictions for spammy accounts pending manual review

## Audit requirements
- every admin action must store actor, target, reason, before/after snapshot, timestamp, IP
- export actions require explicit logging
- emergency contact access requires justification capture

# 14. UX/UI Screen Breakdown

## Landing page
- city-focused hero with search CTA
- proof-of-trust modules: verified hosts, ratings, no-show reduction
- sport/category blocks
- featured games and social proof

## Browse events
- sticky filter bar
- map/list toggle
- seat-left badges, price, skill, host score, distance
- sorting chips and empty-state recommendations

## Event detail
- bold sport/time/venue header
- trust summary: host rating, completion rate, player count
- slot fill progress bar and countdown
- rules, amenities, parking, jersey notes, cancellation policy
- sticky mobile CTA for join/share

## Create event
- stepper or progressive single-column form
- realtime preview of public card
- smart defaults from previous template
- validation for timing, capacity, and payment fields

## Host dashboard
- event cards with status badges
- unpaid action queue
- payment verification inbox
- analytics tiles and participant export

## Player dashboard
- upcoming games
- payment pending alerts
- attendance/reliability summary
- reviews and saved preferences

## Registration/payment page
- seat confirmation banner
- QR image, amount, UPI/payment instructions
- proof upload area with file requirements
- deadline countdown and status timeline

## Admin moderation panel
- queue-centric layout with filters and severity tags
- user/event side panel with audit history

## Support and trust pages
- FAQ and help center
- host verification explainer
- ratings and reliability explainer
- dispute and refund support entry points

## Notifications center
- grouped by event and urgency
- unread, action-needed, promotional tabs

UX specifics:
- use high-contrast status colors with text labels, not color alone
- optimistic UI only for non-critical reads; seat assignment waits for server confirmation
- skeletons on browse/detail pages
- empty states that push users to host or widen filters

# 15. Security and Compliance

- auth provider plus app-level RBAC checks on every protected mutation
- signed upload URLs with MIME, size, and checksum validation
- antivirus/malware scan before proofs become visible to reviewers
- server-side authorization for every file access involving private proofs
- encrypted storage for highly sensitive fields where supported
- CSRF protection for cookie-authenticated flows
- XSS-safe rendering of user text; sanitize rich text if later introduced
- SQL injection protection through ORM and parameterized raw SQL only
- rate limits on auth, join, upload, review, and dispute endpoints
- PII access logging for internal tools
- consent log for injuries/health notes and emergency contact data
- retention policy: archive audit logs long-term, delete unnecessary proof files after configurable period
- backup, recovery, and incident runbooks

# 16. Edge Cases and Failure Scenarios

- two users hit the last seat simultaneously: row lock plus idempotency key ensures only one succeeds
- host changes event time after confirmations: notify all participants, preserve audit log, allow policy-based cancellation window
- event below minimum threshold: mark `at_risk`, notify players, prompt host to confirm or cancel
- QR updated after some players paid: preserve QR version on payment record to avoid reconciliation confusion
- player removed tries to rejoin: block unless host explicitly reinstates
- waitlist promotion expires: next player promoted automatically, previous user marked `promotion_expired`
- private link leaks publicly: rotate invite token and enable request-to-join or close registrations
- fake proof upload: proof flagged, player remains unpaid, host can reject with reason
- notification provider outage: retry and show degraded-delivery banner in admin tools
- storage upload failure: keep registration intact, show retry path, do not corrupt payment state
- malicious file upload: reject and flag account
- player cancels after payment: refund note flow and rating impact depend on policy/cutoff
- host abuse via selective removal: anomaly detection based on remove rate and reports
- timezone mismatch: render venue-local time everywhere, store UTC internally
- recurring event exception: support single-instance edits without mutating template history
- cash-on-arrival no-show: heavy penalty to reliability score
- duplicate identities using same mobile/email/device: flag for moderation and optionally block join
- invite-only flow: require matching invite token or approved email/mobile list
- review abuse: delay public posting for suspicious accounts or reciprocal spam patterns

# 17. Analytics and Business Metrics

Primary KPIs:
- weekly active players
- weekly active hosts
- events created
- publish-to-fill rate
- join conversion rate
- payment completion rate
- no-show rate
- repeat 30-day participation rate

Host KPIs:
- average fill rate
- average verification time
- cancellation rate
- average rating
- repeat player ratio

Operational KPIs:
- reminder delivery success
- overdue registration ratio
- waitlist promotion conversion
- dispute rate
- suspicious proof rate
- support response SLA

Event taxonomy for tracking:
- `event_created`
- `event_published`
- `event_viewed`
- `join_started`
- `join_completed`
- `payment_submitted`
- `payment_verified`
- `reminder_sent`
- `waitlist_promoted`
- `attendance_marked`
- `review_submitted`

# 18. Monetization Options

- booking fee per confirmed paid player
- host subscription for advanced controls, exports, and branding
- verified host badge fee or premium tier
- promoted event placements in browse results
- venue partner lead fees and booking integrations
- community club packages for recurring groups
- convenience fee when full payment gateway arrives
- sponsored city/sport pages and local brand placements

Recommended MVP monetization:
- keep player pricing simple
- charge hosts only after supply liquidity is proven
- start with verified host subscription and promoted listings

# 19. Go-to-Market Suggestions

- launch in one dense city with 2-3 sports only
- recruit 20-30 reliable hosts before broad player acquisition
- seed inventory through turf operators and existing WhatsApp communities
- run referral loops around shared event links
- create SEO pages for `football in [city]`, `badminton games near me`, and similar demand capture
- offer concierge onboarding for early hosts and premium support for their first 5 events
- publish trust metrics publicly: completion rate, verified host, average attendance

# 20. MVP vs V2 Roadmap

| Area | MVP | V2 |
| --- | --- | --- |
| Payments | QR + manual verification | payment gateway, wallet, escrow |
| Discovery | city/sport browse, basic map | personalization, ML recommendations |
| Event types | one-off and recurring templates | leagues, tournaments, team rosters |
| Trust | ratings, reliability score, moderation | identity verification, waiver workflows |
| Notifications | email + in-app, SMS/WhatsApp-ready | full omnichannel orchestration |
| Attendance | manual + OTP-ready | QR check-in and auto geo-verified attendance |
| Monetization | subscriptions, promoted listings | booking fees, memberships, sponsor marketplace |

# 21. Suggested Folder Structure

```text
apps/
  web/
    app/
    components/
    features/
      auth/
      browse/
      events/
      payments/
      dashboard/
    lib/
    styles/
  api/
    src/
      modules/
        auth/
        users/
        profiles/
        sports/
        venues/
        events/
        registrations/
        waitlist/
        payments/
        notifications/
        attendance/
        reviews/
        disputes/
        admin/
        analytics/
      common/
      config/
  worker/
    src/
      jobs/
      queues/
      processors/
packages/
  ui/
  config/
  types/
  analytics/
  notifications/
  testing/
infra/
  docker/
  github-actions/
  terraform/
prisma/
  schema.prisma
  migrations/
docs/
  product/
  api/
  runbooks/
```

# 22. Suggested Development Milestones

1. Foundation
- repo setup, monorepo tooling, auth, design tokens, CI, environments

2. Core supply creation
- host onboarding, event create/edit/publish, venue handling, share pages

3. Core demand flow
- browse, filters, event detail, join flow, FCFS seat allocation

4. Payments and roster ops
- QR uploads, proof uploads, verification queue, host dashboard

5. Reminder automation
- 24h and 12h jobs, unpaid action queue, waitlist promotions

6. Trust and retention
- profiles, ratings, reliability score, notifications center, attendance

7. Admin and launch hardening
- moderation console, exports, analytics, audit views, security pass, load test

# 23. QA/Test Strategy

Test layers:
- unit tests for pricing, deadline calculation, reliability scoring, and policy rules
- integration tests for join transaction, waitlist promotion, payment verification, reminder jobs
- API contract tests for critical endpoints
- end-to-end tests for signup, host create/publish, player join/pay, host verify, remove/promote flow
- security tests for RBAC, upload validation, rate limits, and direct object access
- performance tests for browse traffic and simultaneous last-seat joins

Critical regression suites:
- join same event from two users at the same millisecond
- host changes event timing after payments
- promoted waitlist player expires, next promotion triggers correctly
- duplicate proof upload is flagged
- private invite link without token is denied

Operational QA:
- notification sandbox validation
- backup restore drill
- audit log review of admin actions

# 24. Launch Readiness Checklist

- production environments separated for web, API, worker, database, Redis, storage
- database backups and restore tested
- core pages indexed with proper SEO metadata
- error monitoring and alerting configured
- rate limits and abuse rules enabled
- signed upload flow and malware scan live
- admin moderation queue staffed
- support workflow and escalation ownership defined
- policy pages published: privacy, terms, cancellations, refunds, community standards
- host onboarding playbook ready
- analytics dashboards validated against source data
- reminder jobs tested against real clock windows
- load test run for concurrent joins
- incident runbooks written for payment disputes, delivery outages, and venue/event cancellations

This specification is deliberately MVP-first but structurally ready for a larger marketplace. The main architectural bet is that operational correctness around slots, payments, and reminders matters more than feature breadth at launch.
