/* ============================================================
   ChristHub — api.js
   All real API calls to Airtable, Bible, Paystack, Brevo
   Reads keys from config.js — load config.js before this file
   ============================================================ */

const API = (() => {

  /* ── INTERNAL HELPERS ───────────────────────────────────── */

  const AIRTABLE_BASE = `https://api.airtable.com/v0/${CH_CONFIG.AIRTABLE_BASE_ID}`;

  function airtableHeaders() {
    return {
      'Authorization': `Bearer ${CH_CONFIG.AIRTABLE_TOKEN}`,
      'Content-Type':  'application/json',
    };
  }

  function brevoHeaders() {
    return {
      'api-key':      CH_CONFIG.BREVO_API_KEY,
      'Content-Type': 'application/json',
    };
  }

  /* Generic error handler — logs and re-throws */
  function handleError(context, err) {
    console.error(`[ChristHub API] ${context}:`, err);
    throw err;
  }

  /* Show/hide a loading spinner on an element */
  function setLoading(elId, loading) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (loading) {
      el.dataset.originalHtml = el.innerHTML;
      el.innerHTML = '<span style="opacity:0.5;font-size:12px;">Loading…</span>';
    } else if (el.dataset.originalHtml) {
      el.innerHTML = el.dataset.originalHtml;
    }
  }


  /* ============================================================
     AIRTABLE — MEMBERS
     ============================================================ */
  const Members = {

    /** Fetch all members from Airtable */
    async getAll() {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}?sort[0][field]=Name&sort[0][direction]=asc`,
          { headers: airtableHeaders() }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        const data = await res.json();
        /* Normalise Airtable records to our internal shape */
        return data.records.map(r => ({
          id:       r.id,
          name:     r.fields['Name']       || '',
          email:    r.fields['Email']      || '',
          phone:    r.fields['Phone']      || '—',
          dept:     r.fields['Department'] || '—',
          status:   (r.fields['Status']    || 'active').toLowerCase(),
          role:     (r.fields['Role']      || 'member').toLowerCase(),
          joined:   r.fields['Joined Date']
                      ? new Date(r.fields['Joined Date']).toLocaleDateString('en-GB',{month:'short',year:'numeric'})
                      : '—',
          photoUrl: r.fields['Photo']?.[0]?.url || null,
          cellGroup:r.fields['Cell Group'] || '',
        }));
      } catch (err) { handleError('Members.getAll', err); }
    },

    /** Create a new member record in Airtable */
    async create(member) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}`,
          {
            method:  'POST',
            headers: airtableHeaders(),
            body: JSON.stringify({
              fields: {
                'Name':        member.name,
                'Email':       member.email || '',
                'Phone':       member.phone || '',
                'Department':  member.dept  || '',
                'Status':      member.status.charAt(0).toUpperCase() + member.status.slice(1),
                'Role':        'Member',
                'Joined Date': new Date().toISOString().split('T')[0],
                'Cell Group':  member.cellGroup || '',
              }
            })
          }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        const data = await res.json();
        App.showToast(`${member.name} added successfully!`);
        /* Trigger welcome email via Make.com */
        if (CH_CONFIG.FEATURES.LIVE_EMAIL && member.email) {
          Notifications.sendWelcomeWebhook(member);
        }
        return data;
      } catch (err) { handleError('Members.create', err); }
    },

    /** Update an existing member record */
    async update(airtableId, fields) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}/${airtableId}`,
          {
            method:  'PATCH',
            headers: airtableHeaders(),
            body:    JSON.stringify({ fields })
          }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        App.showToast('Member updated!');
        return await res.json();
      } catch (err) { handleError('Members.update', err); }
    },

    /** Delete a member record */
    async delete(airtableId) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}/${airtableId}`,
          { method: 'DELETE', headers: airtableHeaders() }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        App.showToast('Member removed.');
        return true;
      } catch (err) { handleError('Members.delete', err); }
    },
  };


  /* ============================================================
     AIRTABLE — TRANSACTIONS
     ============================================================ */
  const Transactions = {

    async getAll() {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.TRANSACTIONS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}?sort[0][field]=Date&sort[0][direction]=desc`,
          { headers: airtableHeaders() }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.records.map(r => ({
          id:        r.id,
          member:    r.fields['Member Name'] || r.fields['Member']?.[0] || 'Unknown',
          date:      r.fields['Date']
                       ? new Date(r.fields['Date']).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
                       : '—',
          type:      r.fields['Type']   || '—',
          amount:    `GHS ${parseFloat(r.fields['Amount'] || 0).toFixed(2)}`,
          method:    r.fields['Method'] || '—',
          status:    (r.fields['Status'] || 'paid').toLowerCase(),
          reference: r.fields['Reference'] || '',
        }));
      } catch (err) { handleError('Transactions.getAll', err); }
    },

    async create(tx) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.TRANSACTIONS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}`,
          {
            method:  'POST',
            headers: airtableHeaders(),
            body: JSON.stringify({
              fields: {
                'Member Name': tx.member,
                'Date':        new Date().toISOString().split('T')[0],
                'Type':        tx.type,
                'Amount':      parseFloat(tx.amount),
                'Method':      tx.method,
                'Status':      'Paid',
                'Reference':   tx.reference || `CH-${Date.now()}`,
              }
            })
          }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        App.showToast('Offering recorded!');
        return await res.json();
      } catch (err) { handleError('Transactions.create', err); }
    },
  };


  /* ============================================================
     AIRTABLE — EVENTS
     ============================================================ */
  const Events = {

    async getAll() {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}?sort[0][field]=Date&sort[0][direction]=asc`,
          { headers: airtableHeaders() }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        const data = await res.json();
        return data.records.map(r => ({
          id:       r.id,
          title:    r.fields['Title']    || '',
          type:     r.fields['Type']     || '',
          date:     r.fields['Date']     || '',
          time:     r.fields['Time']     || '09:00',
          venue:    r.fields['Venue']    || '',
          expected: r.fields['Expected'] || 0,
          desc:     r.fields['Description'] || '',
          status:   (r.fields['Status']  || 'active').toLowerCase(),
        }));
      } catch (err) { handleError('Events.getAll', err); }
    },

    async create(ev) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}`,
          {
            method:  'POST',
            headers: airtableHeaders(),
            body: JSON.stringify({
              fields: {
                'Title':       ev.title,
                'Type':        ev.type,
                'Date':        ev.date,
                'Time':        ev.time,
                'Venue':       ev.venue,
                'Expected':    ev.expected || 0,
                'Description': ev.desc || '',
                'Status':      ev.status.charAt(0).toUpperCase() + ev.status.slice(1),
              }
            })
          }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        App.showToast('Event created!');
        return await res.json();
      } catch (err) { handleError('Events.create', err); }
    },

    async update(airtableId, ev) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}/${airtableId}`,
          {
            method:  'PATCH',
            headers: airtableHeaders(),
            body: JSON.stringify({
              fields: {
                'Title':       ev.title,
                'Type':        ev.type,
                'Date':        ev.date,
                'Time':        ev.time,
                'Venue':       ev.venue,
                'Expected':    ev.expected || 0,
                'Description': ev.desc || '',
                'Status':      ev.status.charAt(0).toUpperCase() + ev.status.slice(1),
              }
            })
          }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        App.showToast('Event updated!');
        return await res.json();
      } catch (err) { handleError('Events.update', err); }
    },

    async delete(airtableId) {
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS;
        const res = await fetch(
          `${AIRTABLE_BASE}/${encodeURIComponent(table)}/${airtableId}`,
          { method: 'DELETE', headers: airtableHeaders() }
        );
        if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        App.showToast('Event deleted.');
        return true;
      } catch (err) { handleError('Events.delete', err); }
    },
  };


  /* ============================================================
     AIRTABLE — ATTENDANCE
     ============================================================ */
  const Attendance = {

    /* Save a full attendance session — one record per member */
    async saveSession(sessionData) {
      /* sessionData = { service, date, records: [{memberId, memberName, status}] } */
      try {
        const table = CH_CONFIG.AIRTABLE_TABLES.ATTENDANCE;
        /* Airtable allows max 10 records per batch create request */
        const chunks = [];
        for (let i = 0; i < sessionData.records.length; i += 10) {
          chunks.push(sessionData.records.slice(i, i + 10));
        }
        for (const chunk of chunks) {
          const body = {
            records: chunk.map(r => ({
              fields: {
                'Member Name': r.memberName,
                'Service':     sessionData.service,
                'Date':        sessionData.date,
                'Status':      r.status.charAt(0).toUpperCase() + r.status.slice(1),
              }
            }))
          };
          const res = await fetch(
            `${AIRTABLE_BASE}/${encodeURIComponent(table)}`,
            { method: 'POST', headers: airtableHeaders(), body: JSON.stringify(body) }
          );
          if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
        }
        App.showToast('Attendance saved to database!');
        return true;
      } catch (err) { handleError('Attendance.saveSession', err); }
    },
  };


  /* ============================================================
     API.BIBLE — FULL SCRIPTURE
     ============================================================ */
  const Bible = {

    /* Bible ID map — matches translation selector values */
    _bibleIds() {
      return {
        KJV:  CH_CONFIG.BIBLE_ID_KJV,
        NIV:  CH_CONFIG.BIBLE_ID_NIV,
        ESV:  CH_CONFIG.BIBLE_ID_ESV,
        NKJV: CH_CONFIG.BIBLE_ID_NKJV,
      };
    },

    /* Book name → API.Bible book ID mapping (all 66 books) */
    _bookIds: {
      'Genesis':'GEN','Exodus':'EXO','Leviticus':'LEV','Numbers':'NUM','Deuteronomy':'DEU',
      'Joshua':'JOS','Judges':'JDG','Ruth':'RUT','1 Samuel':'1SA','2 Samuel':'2SA',
      '1 Kings':'1KI','2 Kings':'2KI','1 Chronicles':'1CH','2 Chronicles':'2CH',
      'Ezra':'EZR','Nehemiah':'NEH','Esther':'EST','Job':'JOB','Psalms':'PSA',
      'Proverbs':'PRO','Ecclesiastes':'ECC','Song of Solomon':'SNG','Isaiah':'ISA',
      'Jeremiah':'JER','Lamentations':'LAM','Ezekiel':'EZK','Daniel':'DAN','Hosea':'HOS',
      'Joel':'JOL','Amos':'AMO','Obadiah':'OBA','Jonah':'JON','Micah':'MIC',
      'Nahum':'NAH','Habakkuk':'HAB','Zephaniah':'ZEP','Haggai':'HAG','Zechariah':'ZEC',
      'Malachi':'MAL','Matthew':'MAT','Mark':'MRK','Luke':'LUK','John':'JHN',
      'Acts':'ACT','Romans':'ROM','1 Corinthians':'1CO','2 Corinthians':'2CO',
      'Galatians':'GAL','Ephesians':'EPH','Philippians':'PHP','Colossians':'COL',
      '1 Thessalonians':'1TH','2 Thessalonians':'2TH','1 Timothy':'1TI','2 Timothy':'2TI',
      'Titus':'TIT','Philemon':'PHM','Hebrews':'HEB','James':'JAS','1 Peter':'1PE',
      '2 Peter':'2PE','1 John':'1JN','2 John':'2JN','3 John':'3JN','Jude':'JUD',
      'Revelation':'REV',
    },

    /** Fetch a full chapter — returns array of verse strings */
    async getChapter(bookName, chapterNum, translation = 'KJV') {
      if (!CH_CONFIG.FEATURES.LIVE_BIBLE) return null; /* Fall back to local data */
      try {
        const bibleId = this._bibleIds()[translation] || CH_CONFIG.BIBLE_ID_KJV;
        const bookId  = this._bookIds[bookName];
        if (!bookId) throw new Error(`Unknown book: ${bookName}`);

        const chapterId = `${bookId}.${chapterNum}`;
        const url = `https://api.scripture.api.bible/v1/bibles/${bibleId}/chapters/${chapterId}/verses`;

        const res = await fetch(url, {
          headers: { 'api-key': CH_CONFIG.BIBLE_API_KEY }
        });
        if (!res.ok) throw new Error(`Bible API ${res.status}: ${await res.text()}`);
        const data = await res.json();

        /* Fetch each verse text */
        const verseIds = data.data.map(v => v.id);
        const verseTexts = await Promise.all(
          verseIds.map(async (vid) => {
            const vres = await fetch(
              `https://api.scripture.api.bible/v1/bibles/${bibleId}/verses/${vid}?content-type=text&include-verse-numbers=false`,
              { headers: { 'api-key': CH_CONFIG.BIBLE_API_KEY } }
            );
            const vdata = await vres.json();
            return vdata.data?.content?.trim() || '';
          })
        );
        return verseTexts.filter(v => v.length > 0);
      } catch (err) {
        console.warn('[ChristHub] Bible API failed, using local data:', err.message);
        return null; /* Caller should fall back to CH_DATA.biblePassages */
      }
    },

    /** Search across the Bible */
    async search(query, translation = 'KJV') {
      if (!CH_CONFIG.FEATURES.LIVE_BIBLE) return [];
      try {
        const bibleId = this._bibleIds()[translation] || CH_CONFIG.BIBLE_ID_KJV;
        const url = `https://api.scripture.api.bible/v1/bibles/${bibleId}/search?query=${encodeURIComponent(query)}&limit=20`;
        const res = await fetch(url, {
          headers: { 'api-key': CH_CONFIG.BIBLE_API_KEY }
        });
        if (!res.ok) throw new Error(`Bible API ${res.status}`);
        const data = await res.json();
        return (data.data?.verses || []).map(v => ({
          reference: v.reference,
          text:      v.text,
          bookName:  v.bookName,
          chapter:   v.chapterNum,
          verse:     v.verseNum,
        }));
      } catch (err) {
        console.warn('[ChristHub] Bible search failed:', err.message);
        return [];
      }
    },
  };


  /* ============================================================
     PAYSTACK — ONLINE GIVING
     ============================================================ */
  const Payments = {

    /**
     * Open Paystack payment popup
     * @param {object} opts — { amount (GHS), email, name, givingType, onSuccess }
     */
    charge(opts) {
      if (!CH_CONFIG.FEATURES.LIVE_PAYMENTS) {
        /* Simulate payment in test/demo mode */
        setTimeout(() => {
          const fakeRef = `CH-TEST-${Date.now()}`;
          App.showToast(`[TEST] Payment simulated — ref: ${fakeRef}`);
          if (opts.onSuccess) opts.onSuccess({ reference: fakeRef, status: 'success' });
        }, 1200);
        return;
      }

      if (typeof PaystackPop === 'undefined') {
        App.showToast('Paystack script not loaded. Check your internet connection.');
        return;
      }

      const handler = PaystackPop.setup({
        key:       CH_CONFIG.PAYSTACK_PUBLIC_KEY,
        email:     opts.email,
        amount:    Math.round(opts.amount * 100), /* Convert GHS to pesewas */
        currency:  'GHS',
        ref:       `CH-${Date.now()}-${Math.floor(Math.random()*9999)}`,
        metadata: {
          custom_fields: [
            { display_name: 'Donor Name',  variable_name: 'donor_name',  value: opts.name },
            { display_name: 'Giving Type', variable_name: 'giving_type', value: opts.givingType },
            { display_name: 'Church',      variable_name: 'church',      value: CH_CONFIG.CHURCH_NAME },
          ]
        },
        callback: async (response) => {
          /* Payment successful */
          App.showToast('Payment confirmed! Recording your gift…');
          /* Save to Airtable */
          await Transactions.create({
            member:    opts.name,
            type:      opts.givingType,
            amount:    opts.amount,
            method:    'Paystack Online',
            reference: response.reference,
          });
          /* Trigger Make.com confirmation webhook */
          if (CH_CONFIG.MAKE_WEBHOOKS.PAYMENT_CONFIRM) {
            fetch(CH_CONFIG.MAKE_WEBHOOKS.PAYMENT_CONFIRM, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                reference:  response.reference,
                amount:     opts.amount,
                givingType: opts.givingType,
                donorName:  opts.name,
                donorEmail: opts.email,
              })
            }).catch(e => console.warn('Make webhook failed:', e));
          }
          if (opts.onSuccess) opts.onSuccess(response);
        },
        onClose: () => {
          App.showToast('Payment cancelled.');
        }
      });
      handler.openIframe();
    },
  };


  /* ============================================================
     BREVO — EMAIL & SMS NOTIFICATIONS
     ============================================================ */
  const Notifications = {

    /** Send a single transactional email via Brevo */
    async sendEmail(to, subject, htmlBody) {
      if (!CH_CONFIG.FEATURES.LIVE_EMAIL) {
        console.log(`[ChristHub] EMAIL (test mode)\nTo: ${to}\nSubject: ${subject}`);
        return;
      }
      try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method:  'POST',
          headers: brevoHeaders(),
          body: JSON.stringify({
            sender:   { name: CH_CONFIG.BREVO_SENDER_NAME, email: CH_CONFIG.BREVO_SENDER_EMAIL },
            to:       [{ email: to }],
            subject,
            htmlContent: htmlBody,
          })
        });
        if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
        return await res.json();
      } catch (err) { handleError('Notifications.sendEmail', err); }
    },

    /** Send a single SMS via Brevo */
    async sendSMS(toPhone, message) {
      if (!CH_CONFIG.FEATURES.LIVE_SMS) {
        console.log(`[ChristHub] SMS (test mode)\nTo: ${toPhone}\nMessage: ${message}`);
        return;
      }
      /* Normalise Ghana number: 0244... → +233244... */
      const phone = toPhone.replace(/\s/g,'').replace(/^0/, '+233');
      try {
        const res = await fetch('https://api.brevo.com/v3/transactionalSMS/sms', {
          method:  'POST',
          headers: brevoHeaders(),
          body: JSON.stringify({
            sender:    CH_CONFIG.BREVO_SMS_SENDER,
            recipient: phone,
            content:   message,
            type:      'transactional',
          })
        });
        if (!res.ok) throw new Error(`Brevo SMS ${res.status}: ${await res.text()}`);
        return await res.json();
      } catch (err) { handleError('Notifications.sendSMS', err); }
    },

    /** Bulk broadcast — delegates to Make.com webhook */
    async broadcast(opts) {
      /* opts = { recipients, message, subject, channel ('sms'|'email'|'both') } */
      if (!CH_CONFIG.MAKE_WEBHOOKS.BROADCAST) {
        App.showToast('Broadcast webhook not configured in config.js');
        return;
      }
      try {
        const res = await fetch(CH_CONFIG.MAKE_WEBHOOKS.BROADCAST, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recipients: opts.recipients,
            message:    opts.message,
            subject:    opts.subject || '',
            channel:    opts.channel,
            churchName: CH_CONFIG.CHURCH_NAME,
            sentAt:     new Date().toISOString(),
          })
        });
        if (!res.ok) throw new Error(`Make webhook ${res.status}`);
        App.showToast(`Broadcast sent to ${opts.recipients}!`);
        return true;
      } catch (err) { handleError('Notifications.broadcast', err); }
    },

    /** Welcome email for new members — via Make.com */
    sendWelcomeWebhook(member) {
      if (!CH_CONFIG.MAKE_WEBHOOKS.WELCOME_EMAIL) return;
      fetch(CH_CONFIG.MAKE_WEBHOOKS.WELCOME_EMAIL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:       member.name,
          email:      member.email,
          phone:      member.phone || '',
          dept:       member.dept  || '',
          churchName: CH_CONFIG.CHURCH_NAME,
        })
      }).catch(e => console.warn('Welcome webhook failed:', e));
    },

    /** Pre-built welcome email HTML */
    welcomeEmailHtml(name) {
      return `
        <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:30px;">
          <h1 style="color:#C9A84C;font-size:28px;">&#10011; ${CH_CONFIG.CHURCH_NAME}</h1>
          <h2 style="color:#0F1F3D;">Welcome to the family, ${name}!</h2>
          <p style="color:#4A5568;line-height:1.8;">
            We are so glad you have joined us. Your profile has been created on ChristHub
            — our church management and member portal. You can now access the Bible,
            Hymnal, give online, and stay connected with church life.
          </p>
          <a href="#" style="background:#C9A84C;color:#0F1F3D;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block;margin-top:16px;">
            Access Your Portal
          </a>
          <p style="color:#8A96A8;font-size:12px;margin-top:30px;">
            ${CH_CONFIG.CHURCH_NAME} &middot; ${CH_CONFIG.CHURCH_ADDRESS}<br>
            ${CH_CONFIG.CHURCH_EMAIL} &middot; ${CH_CONFIG.CHURCH_PHONE}
          </p>
        </div>`;
    },
  };


  /* ── PUBLIC API ──────────────────────────────────────────── */
  return { Members, Transactions, Events, Attendance, Bible, Payments, Notifications };

})();
