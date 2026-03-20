# SMTP Setup

This project already supports payment confirmation emails from the API.

## What happens

When a host marks a payment as `paid`, the API:

1. updates the payment and registration status
2. attempts to send a confirmation email to the player
3. stores a `Notification` record in the database

If SMTP is not configured, the email is skipped and the notification is still recorded with `deliveryStatus = skipped_smtp_not_configured`.

## Required environment variables

Set these on the API service:

```env
SMTP_FROM="hello@yourdomain.com"
SMTP_HOST="smtp.yourprovider.com"
SMTP_PORT="587"
SMTP_USER="your-smtp-username"
SMTP_PASS="your-smtp-password"
SMTP_SECURE="false"
```

## Meaning of each variable

- `SMTP_FROM`: sender email address shown to players
- `SMTP_HOST`: SMTP server host
- `SMTP_PORT`: SMTP server port
- `SMTP_USER`: SMTP login username
- `SMTP_PASS`: SMTP login password
- `SMTP_SECURE`: use `"true"` for SSL/TLS-only connections, usually port `465`; use `"false"` for STARTTLS/plain SMTP, usually port `587`

## Render setup

Open your `turf-api` service in Render and add:

- `SMTP_FROM`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_SECURE`

Then redeploy the API service.

## Recommended providers

Any SMTP provider will work. Common options:

- Resend SMTP
- SendGrid SMTP
- Mailgun SMTP
- Postmark SMTP
- Zoho Mail SMTP
- Gmail SMTP

For production, use a real transactional provider instead of personal Gmail if possible.

## How to test after setup

1. Open the host dashboard.
2. Mark a player's payment as `paid`.
3. Check the player's inbox.
4. If needed, verify the latest notification row in Postgres:

```sql
select "templateKey", "deliveryStatus", "title"
from "Notification"
order by "createdAt" desc
limit 10;
```

Expected successful value:

- `deliveryStatus = sent`

## Current implementation note

The email is plain text and is triggered from the API payment verification flow.
