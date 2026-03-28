/* ============================================================
   ChristHub — config.js
   ⚠️  FILL IN YOUR KEYS BEFORE DEPLOYING
   ⚠️  NEVER commit this file to a public GitHub repo
   ============================================================ */

const CH_CONFIG = {

  /* ── AIRTABLE ──────────────────────────────────────────────
     1. Go to https://airtable.com/create/tokens
     2. Click "Create new token"
     3. Scopes needed: data.records:read, data.records:write
     4. Grant access to your ChristHub base
     5. Copy the token that starts with "pat..."
  ──────────────────────────────────────────────────────────── */
  AIRTABLE_TOKEN:   'patXXXXXXXXXXXXXX.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
  AIRTABLE_BASE_ID: 'appXXXXXXXXXXXXXX',   // From your base URL: airtable.com/appXXX/...

  /* Airtable table names — must match EXACTLY what you named them */
  AIRTABLE_TABLES: {
    MEMBERS:     'Members',
    TRANSACTIONS:'Transactions',
    EVENTS:      'Events',
    ATTENDANCE:  'Attendance',
  },

  /* ── API.BIBLE ─────────────────────────────────────────────
     1. Go to https://scripture.api.bible
     2. Sign up → My Account → Add App → Copy API Key
     KJV Bible ID is fixed — do not change it
  ──────────────────────────────────────────────────────────── */
  BIBLE_API_KEY:  'YOUR_API_BIBLE_KEY_HERE',
  BIBLE_ID_KJV:   'de4e12af7f28f599-02',
  BIBLE_ID_NIV:   '06125adad2d5898a-01',
  BIBLE_ID_ESV:   '9879dbb7cfe39e4d-04',
  BIBLE_ID_NKJV:  '40072c4a5aba4022-01',

  /* ── PAYSTACK ──────────────────────────────────────────────
     1. Go to https://dashboard.paystack.com/#/settings/developer
     2. Copy your PUBLIC key (starts with pk_live_ or pk_test_)
     ⚠️  Use pk_test_ while testing, pk_live_ for real money
  ──────────────────────────────────────────────────────────── */
  PAYSTACK_PUBLIC_KEY: 'pk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',

  /* ── BREVO (SMS + EMAIL) ───────────────────────────────────
     1. Go to https://app.brevo.com/settings/keys/api
     2. Create a new API key → Copy it
     3. For SMS sender name: max 11 characters, no spaces
  ──────────────────────────────────────────────────────────── */
  BREVO_API_KEY:     'xkeysib-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
  BREVO_SENDER_EMAIL:'noreply@yourchurch.org',
  BREVO_SENDER_NAME: 'ChristHub',
  BREVO_SMS_SENDER:  'ChristHub',   // max 11 chars

  /* ── MAKE.COM WEBHOOKS ─────────────────────────────────────
     For each automation in Make.com:
     1. Create a new scenario
     2. Add "Webhooks → Custom webhook" as trigger
     3. Copy the webhook URL
  ──────────────────────────────────────────────────────────── */
  MAKE_WEBHOOKS: {
    BROADCAST:       'https://hook.eu1.make.com/XXXXXXXXXXXXXXXXXXXXXXXX',
    WELCOME_EMAIL:   'https://hook.eu1.make.com/XXXXXXXXXXXXXXXXXXXXXXXX',
    PAYMENT_CONFIRM: 'https://hook.eu1.make.com/XXXXXXXXXXXXXXXXXXXXXXXX',
  },

  /* ── APP SETTINGS ──────────────────────────────────────────
     Change these to match your church
  ──────────────────────────────────────────────────────────── */
  CHURCH_NAME:     'Your Church Name',
  CHURCH_EMAIL:    'info@yourchurch.org',
  CHURCH_PHONE:    '+233 XX XXX XXXX',
  CHURCH_ADDRESS:  'Your Church Address, Ghana',
  APP_VERSION:     '1.0.0',

  /* ── FEATURE FLAGS ─────────────────────────────────────────
     Set to false to disable a feature without deleting code
  ──────────────────────────────────────────────────────────── */
  FEATURES: {
    LIVE_BIBLE:    true,   // false = use local demo passages
    LIVE_PAYMENTS: true,   // false = simulate payments
    LIVE_SMS:      true,   // false = log to console only
    LIVE_EMAIL:    true,   // false = log to console only
    PHOTO_UPLOADS: true,   // false = show initials only
  },
};
