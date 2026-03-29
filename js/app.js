/* ============================================================
   ChristHub — api.js (Airtable Edition)
   Reads config from config.js — load config.js first in HTML
   ============================================================ */

const API = (() => {

  /* ── INTERNAL HELPERS ─────────────────────────────────── */

  const BASE_URL = `https://api.airtable.com/v0/${CH_CONFIG.AIRTABLE_BASE_ID}`

  function headers() {
    return {
      'Authorization': `Bearer ${CH_CONFIG.AIRTABLE_TOKEN}`,
      'Content-Type':  'application/json',
    }
  }

  async function airtableFetch(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: headers(),
      ...options,
    })
    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Airtable error ${res.status}: ${errText}`)
    }
    return res.json()
  }

  function normaliseStatus(s) {
    return (s || 'active').toLowerCase()
  }

  function cap(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
  }

  /* ============================================================
     USERS — Login & Signup against Airtable Users table
     ============================================================ */
  const Users = {

    async login(email, password, role) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table    = CH_CONFIG.AIRTABLE_TABLES.USERS
      const formula  = encodeURIComponent(`AND(LOWER({Email})="${email.toLowerCase()}",{Password}="${password}",{Role}="${cap(role)}")`)
      const data     = await airtableFetch(`/${encodeURIComponent(table)}?filterByFormula=${formula}&maxRecords=1`)
      if (!data.records || data.records.length === 0) return null
      const r   = data.records[0]
      const name = r.fields['Name'] || ''
      const words = name.trim().split(' ')
      return {
        id:     r.id,
        name,
        email:  r.fields['Email']      || email,
        role:   (r.fields['Role']      || 'member').toLowerCase(),
        dept:   r.fields['Department'] || '',
        avatar: ((words[0]?.[0] || '') + (words[1]?.[0] || words[0]?.[1] || '')).toUpperCase(),
      }
    },

    async signup(data, role) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table   = CH_CONFIG.AIRTABLE_TABLES.USERS
      const formula = encodeURIComponent(`LOWER({Email})="${data.email.toLowerCase()}"`)
      const exists  = await airtableFetch(`/${encodeURIComponent(table)}?filterByFormula=${formula}&maxRecords=1`)
      if (exists.records && exists.records.length > 0) {
        throw new Error('An account with this email already exists.')
      }
      const words  = (data.name || '').trim().split(' ')
      const avatar = ((words[0]?.[0] || '') + (words[1]?.[0] || words[0]?.[1] || '')).toUpperCase()
      const result = await airtableFetch(`/${encodeURIComponent(table)}`, {
        method: 'POST',
        body: JSON.stringify({
          fields: {
            'Name':       data.name,
            'Email':      data.email.toLowerCase(),
            'Password':   data.password,
            'Role':       cap(role),
            'Department': role === 'admin' ? 'Leadership' : 'General',
          }
        })
      })
      return {
        id: result.id, name: data.name,
        email: data.email, role, avatar,
        dept: role === 'admin' ? 'Leadership' : 'General',
      }
    },
  }

  /* ============================================================
     MEMBERS
     ============================================================ */
  const Members = {

    async getAll() {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS
      const data  = await airtableFetch(
        `/${encodeURIComponent(table)}?sort[0][field]=Name&sort[0][direction]=asc`
      )
      return data.records.map(r => ({
        id:        r.id,
        name:      r.fields['Name']        || '',
        email:     r.fields['Email']       || '',
        phone:     r.fields['Phone']       || '—',
        dept:      r.fields['Department']  || '—',
        status:    normaliseStatus(r.fields['Status']),
        role:      normaliseStatus(r.fields['Role'] || 'member'),
        joined:    r.fields['Joined Date']
                     ? new Date(r.fields['Joined Date']).toLocaleDateString('en-GB',{month:'short',year:'numeric'})
                     : '—',
        photoUrl:  r.fields['Photo']?.[0]?.url || null,
        cellGroup: r.fields['Cell Group']  || '',
      }))
    },

    async create(member) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table  = CH_CONFIG.AIRTABLE_TABLES.MEMBERS
      const result = await airtableFetch(`/${encodeURIComponent(table)}`, {
        method: 'POST',
        body: JSON.stringify({
          fields: {
            'Name':        member.name,
            'Email':       member.email      || '',
            'Phone':       member.phone      || '',
            'Department':  member.dept       || '',
            'Status':      cap(member.status || 'active'),
            'Role':        'Member',
            'Joined Date': new Date().toISOString().split('T')[0],
            'Cell Group':  member.cellGroup  || '',
          }
        })
      })
      return result
    },

    async update(airtableId, fields) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS
      return airtableFetch(`/${encodeURIComponent(table)}/${airtableId}`, {
        method: 'PATCH',
        body: JSON.stringify({ fields })
      })
    },

    async delete(airtableId) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.MEMBERS
      return airtableFetch(`/${encodeURIComponent(table)}/${airtableId}`, {
        method: 'DELETE'
      })
    },
  }

  /* ============================================================
     TRANSACTIONS
     ============================================================ */
  const Transactions = {

    async getAll() {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.TRANSACTIONS
      const data  = await airtableFetch(
        `/${encodeURIComponent(table)}?sort[0][field]=Date&sort[0][direction]=desc`
      )
      return data.records.map(r => ({
        id:        r.id,
        member:    r.fields['Member Name'] || 'Unknown',
        date:      r.fields['Date']
                     ? new Date(r.fields['Date']).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
                     : '—',
        type:      r.fields['Type']      || '—',
        amount:    `GHS ${parseFloat(r.fields['Amount'] || 0).toFixed(2)}`,
        method:    r.fields['Method']    || '—',
        status:    normaliseStatus(r.fields['Status'] || 'paid'),
        reference: r.fields['Reference'] || '',
      }))
    },

    async create(tx) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table  = CH_CONFIG.AIRTABLE_TABLES.TRANSACTIONS
      const result = await airtableFetch(`/${encodeURIComponent(table)}`, {
        method: 'POST',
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
      })
      return result
    },
  }

  /* ============================================================
     EVENTS
     ============================================================ */
  const Events = {

    async getAll() {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS
      const data  = await airtableFetch(
        `/${encodeURIComponent(table)}?sort[0][field]=Date&sort[0][direction]=asc`
      )
      return data.records.map(r => ({
        id:       r.id,
        title:    r.fields['Title']       || '',
        type:     r.fields['Type']        || '',
        date:     r.fields['Date']        || '',
        time:     r.fields['Time']        || '09:00',
        venue:    r.fields['Venue']       || '',
        expected: r.fields['Expected']    || 0,
        desc:     r.fields['Description'] || '',
        status:   normaliseStatus(r.fields['Status'] || 'active'),
      }))
    },

    async create(ev) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table  = CH_CONFIG.AIRTABLE_TABLES.EVENTS
      const result = await airtableFetch(`/${encodeURIComponent(table)}`, {
        method: 'POST',
        body: JSON.stringify({
          fields: {
            'Title':       ev.title,
            'Type':        ev.type,
            'Date':        ev.date,
            'Time':        ev.time,
            'Venue':       ev.venue,
            'Expected':    ev.expected || 0,
            'Description': ev.desc     || '',
            'Status':      cap(ev.status || 'active'),
          }
        })
      })
      return result
    },

    async update(airtableId, ev) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS
      return airtableFetch(`/${encodeURIComponent(table)}/${airtableId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fields: {
            'Title':       ev.title,
            'Type':        ev.type        || '',
            'Date':        ev.date,
            'Time':        ev.time        || '09:00',
            'Venue':       ev.venue       || '',
            'Expected':    ev.expected    || 0,
            'Description': ev.desc        || '',
            'Status':      cap(ev.status  || 'active'),
          }
        })
      })
    },

    async delete(airtableId) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.EVENTS
      return airtableFetch(`/${encodeURIComponent(table)}/${airtableId}`, {
        method: 'DELETE'
      })
    },
  }

  /* ============================================================
     ATTENDANCE
     ============================================================ */
  const Attendance = {

    async saveSession({ service, date, records }) {
      if (!CH_CONFIG.FEATURES.LIVE_AIRTABLE) return null
      const table = CH_CONFIG.AIRTABLE_TABLES.ATTENDANCE
      // Airtable allows max 10 records per batch create
      for (let i = 0; i < records.length; i += 10) {
        const chunk = records.slice(i, i + 10)
        await airtableFetch(`/${encodeURIComponent(table)}`, {
          method: 'POST',
          body: JSON.stringify({
            records: chunk.map(r => ({
              fields: {
                'Member Name': r.memberName,
                'Service':     service,
                'Date':        date,
                'Status':      cap(r.status),
              }
            }))
          })
        })
      }
      return true
    },
  }

  /* ============================================================
     BIBLE — API.Bible (full 66 books)
     ============================================================ */
  const Bible = {

    _ids() {
      return {
        KJV:  CH_CONFIG.BIBLE_ID_KJV,
        NIV:  CH_CONFIG.BIBLE_ID_NIV,
        ESV:  CH_CONFIG.BIBLE_ID_ESV,
        NKJV: CH_CONFIG.BIBLE_ID_NKJV,
      }
    },

    _books: {
      'Genesis':'GEN','Exodus':'EXO','Leviticus':'LEV','Numbers':'NUM','Deuteronomy':'DEU',
      'Joshua':'JOS','Judges':'JDG','Ruth':'RUT','1 Samuel':'1SA','2 Samuel':'2SA',
      '1 Kings':'1KI','2 Kings':'2KI','1 Chronicles':'1CH','2 Chronicles':'2CH',
      'Ezra':'EZR','Nehemiah':'NEH','Esther':'EST','Job':'JOB','Psalms':'PSA',
      'Proverbs':'PRO','Ecclesiastes':'ECC','Isaiah':'ISA','Jeremiah':'JER',
      'Lamentations':'LAM','Ezekiel':'EZK','Daniel':'DAN','Hosea':'HOS','Joel':'JOL',
      'Amos':'AMO','Obadiah':'OBA','Jonah':'JON','Micah':'MIC','Nahum':'NAH',
      'Habakkuk':'HAB','Zephaniah':'ZEP','Haggai':'HAG','Zechariah':'ZEC','Malachi':'MAL',
      'Matthew':'MAT','Mark':'MRK','Luke':'LUK','John':'JHN','Acts':'ACT',
      'Romans':'ROM','1 Corinthians':'1CO','2 Corinthians':'2CO','Galatians':'GAL',
      'Ephesians':'EPH','Philippians':'PHP','Colossians':'COL',
      '1 Thessalonians':'1TH','2 Thessalonians':'2TH',
      '1 Timothy':'1TI','2 Timothy':'2TI','Titus':'TIT','Philemon':'PHM',
      'Hebrews':'HEB','James':'JAS','1 Peter':'1PE','2 Peter':'2PE',
      '1 John':'1JN','2 John':'2JN','3 John':'3JN','Jude':'JUD','Revelation':'REV',
    },

    async getChapter(bookName, chapterNum, translation = 'KJV') {
      if (!CH_CONFIG.FEATURES.LIVE_BIBLE) return null
      try {
        const bibleId = this._ids()[translation] || CH_CONFIG.BIBLE_ID_KJV
        const bookId  = this._books[bookName]
        if (!bookId) return null
        const chapterId = `${bookId}.${chapterNum}`
        const url       = `https://api.scripture.api.bible/v1/bibles/${bibleId}/chapters/${chapterId}/verses`
        const res       = await fetch(url, { headers: { 'api-key': CH_CONFIG.BIBLE_API_KEY } })
        if (!res.ok) return null
        const data      = await res.json()
        const verseIds  = data.data.map(v => v.id)
        const texts     = await Promise.all(verseIds.map(async (vid) => {
          const vr   = await fetch(
            `https://api.scripture.api.bible/v1/bibles/${bibleId}/verses/${vid}?content-type=text&include-verse-numbers=false`,
            { headers: { 'api-key': CH_CONFIG.BIBLE_API_KEY } }
          )
          const vd   = await vr.json()
          return vd.data?.content?.trim() || ''
        }))
        return texts.filter(Boolean)
      } catch (err) {
        console.warn('[ChristHub] Bible API failed, using local data:', err.message)
        return null
      }
    },

    async search(query, translation = 'KJV') {
      if (!CH_CONFIG.FEATURES.LIVE_BIBLE) return []
      try {
        const bibleId = this._ids()[translation] || CH_CONFIG.BIBLE_ID_KJV
        const res     = await fetch(
          `https://api.scripture.api.bible/v1/bibles/${bibleId}/search?query=${encodeURIComponent(query)}&limit=20`,
          { headers: { 'api-key': CH_CONFIG.BIBLE_API_KEY } }
        )
        if (!res.ok) return []
        const data = await res.json()
        return (data.data?.verses || []).map(v => ({
          reference: v.reference,
          text:      v.text,
          bookName:  v.bookName,
          chapter:   v.chapterNum,
          verse:     v.verseNum,
        }))
      } catch (err) {
        console.warn('[ChristHub] Bible search failed:', err.message)
        return []
      }
    },
  }

  /* ============================================================
     PAYSTACK — Online Giving
     ============================================================ */
  const Payments = {

    charge({ amount, email, name, givingType, onSuccess, onClose }) {
      if (!CH_CONFIG.FEATURES.LIVE_PAYMENTS) {
        setTimeout(() => {
          App.showToast('[TEST] Payment simulated successfully!')
          if (onSuccess) onSuccess({ reference: `CH-TEST-${Date.now()}` })
        }, 1200)
        return
      }
      if (typeof PaystackPop === 'undefined') {
        App.showToast('Paystack not loaded. Check your connection.')
        return
      }
      const handler = PaystackPop.setup({
        key:      CH_CONFIG.PAYSTACK_PUBLIC_KEY,
        email,
        amount:   Math.round(amount * 100),
        currency: 'GHS',
        ref:      `CH-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        metadata: {
          custom_fields: [
            { display_name:'Donor Name',  variable_name:'donor_name',  value: name },
            { display_name:'Giving Type', variable_name:'giving_type', value: givingType },
            { display_name:'Church',      variable_name:'church',      value: CH_CONFIG.CHURCH_NAME },
          ]
        },
        callback: async (response) => {
          App.showToast('Payment confirmed! Recording your gift…')
          await Transactions.create({
            member:    name,
            type:      givingType,
            amount:    amount,
            method:    'Paystack Online',
            reference: response.reference,
          })
          if (onSuccess) onSuccess(response)
        },
        onClose: () => {
          App.showToast('Payment cancelled.')
          if (onClose) onClose()
        },
      })
      handler.openIframe()
    },
  }

  /* ============================================================
     NOTIFICATIONS — Brevo Email & SMS
     ============================================================ */
  const Notifications = {

    async sendEmail(to, subject, htmlBody) {
      if (!CH_CONFIG.FEATURES.LIVE_EMAIL) {
        console.log(`[ChristHub] EMAIL (test)\nTo: ${to}\nSubject: ${subject}`)
        return
      }
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method:  'POST',
        headers: { 'api-key': CH_CONFIG.BREVO_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender:      { name: CH_CONFIG.BREVO_SENDER_NAME, email: CH_CONFIG.BREVO_SENDER_EMAIL },
          to:          [{ email: to }],
          subject,
          htmlContent: htmlBody,
        })
      })
      if (!res.ok) throw new Error(`Brevo error: ${await res.text()}`)
      return res.json()
    },

    async sendSMS(toPhone, message) {
      if (!CH_CONFIG.FEATURES.LIVE_SMS) {
        console.log(`[ChristHub] SMS (test)\nTo: ${toPhone}\nMessage: ${message}`)
        return
      }
      const phone = toPhone.replace(/\s/g, '').replace(/^0/, '+233')
      const res   = await fetch('https://api.brevo.com/v3/transactionalSMS/sms', {
        method:  'POST',
        headers: { 'api-key': CH_CONFIG.BREVO_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender:    CH_CONFIG.BREVO_SMS_SENDER,
          recipient: phone,
          content:   message,
          type:      'transactional',
        })
      })
      if (!res.ok) throw new Error(`Brevo SMS error: ${await res.text()}`)
      return res.json()
    },

    async broadcast(opts) {
      if (!CH_CONFIG.MAKE_WEBHOOKS.BROADCAST) {
        App.showToast('Broadcast webhook not set in config.js')
        return
      }
      const res = await fetch(CH_CONFIG.MAKE_WEBHOOKS.BROADCAST, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...opts,
          churchName: CH_CONFIG.CHURCH_NAME,
          sentAt:     new Date().toISOString(),
        })
      })
      if (!res.ok) throw new Error(`Make webhook error: ${res.status}`)
      App.showToast(`Broadcast sent!`)
    },

    sendWelcomeWebhook(member) {
      if (!CH_CONFIG.MAKE_WEBHOOKS.WELCOME_EMAIL) return
      fetch(CH_CONFIG.MAKE_WEBHOOKS.WELCOME_EMAIL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:       member.name,
          email:      member.email,
          phone:      member.phone      || '',
          dept:       member.dept       || '',
          churchName: CH_CONFIG.CHURCH_NAME,
        })
      }).catch(e => console.warn('Welcome webhook failed:', e))
    },
  }

  /* ── PUBLIC API ───────────────────────────────────────── */
  return { Users, Members, Transactions, Events, Attendance, Bible, Payments, Notifications }

})()

/* ============================================================
   ChristHub — Main Application Module (App)
   Manages: Navigation, Hymnal, Creeds, Bible, UI state
   ============================================================ */

const App = (() => {

  let currentUser = null;
  let toastTimeout = null;

  // ── INITIALIZATION ──
  function init(user) {
    currentUser = user;
    showMainNav();
  }

  // ── NAVIGATION ──
  function showMainNav() {
    const navEls = document.querySelectorAll('.page');
    navEls.forEach(el => el.classList.remove('active'));
    const homePage = document.getElementById('homePage');
    if (homePage) homePage.classList.add('active');
    updateBottomNavVisibility();
  }

  function navTo(pageId) {
    const navEls = document.querySelectorAll('.page');
    navEls.forEach(el => el.classList.remove('active'));
    const page = document.getElementById(pageId);
    if (page) page.classList.add('active');
    updateBottomNavVisibility();
  }

  function updateBottomNavVisibility() {
    const isAdmin = currentUser && currentUser.role === 'admin';
    const adminTabs = document.querySelectorAll('[data-role="admin"]');
    adminTabs.forEach(tab => {
      tab.style.display = isAdmin ? 'block' : 'none';
    });
  }

  // ── HYMNAL ──
  const Hymnal = {
    currentFilter: 'all',
    allHymns: CH_DATA.hymns || [],

    render(filter = 'all') {
      this.currentFilter = filter;
      const hymnList = document.getElementById('hymnList');
      if (!hymnList) return;

      const filtered = filter === 'all' 
        ? this.allHymns 
        : this.allHymns.filter(h => h.cat === filter);

      hymnList.innerHTML = filtered.map(h => `
        <div class="hymn-card" onclick="App.Hymnal.show(${h.num})">
          <div class="hymn-num">${h.num}</div>
          <div class="hymn-info">
            <div class="hymn-title">${h.title}</div>
            <div class="hymn-cat">${h.cat}</div>
          </div>
        </div>
      `).join('');
    },

    filter(cat, btnEl) {
      document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      this.render(cat);
    },

    search(query) {
      const hymnList = document.getElementById('hymnList');
      if (!hymnList) return;

      const q = query.toLowerCase();
      const results = this.allHymns.filter(h => 
        h.title.toLowerCase().includes(q) || 
        h.num.toString().includes(q)
      );

      hymnList.innerHTML = results.map(h => `
        <div class="hymn-card" onclick="App.Hymnal.show(${h.num})">
          <div class="hymn-num">${h.num}</div>
          <div class="hymn-info">
            <div class="hymn-title">${h.title}</div>
            <div class="hymn-cat">${h.cat}</div>
          </div>
        </div>
      `).join('');
    },

    show(hymnNum) {
      const hymn = this.allHymns.find(h => h.num === hymnNum);
      if (!hymn) return;

      const panel = document.getElementById('hymnPanel');
      if (!panel) return;

      panel.innerHTML = `
        <div class="hymn-detail">
          <button class="close-btn" onclick="App.Hymnal.close()">✕</button>
          <h2>${hymn.title}</h2>
          <div class="hymn-lyrics">
            ${Object.values(hymn.lyrics).map(verse => 
              `<div class="verse">${verse.replace(/\n/g, '<br>')}</div>`
            ).join('')}
          </div>
        </div>
      `;
      panel.style.display = 'block';
    },

    close() {
      const panel = document.getElementById('hymnPanel');
      if (panel) panel.style.display = 'none';
    }
  };

  // ── CREEDS ──
  const Creeds = {
    show(creedKey) {
      const creed = CH_DATA.creeds[creedKey];
      if (!creed) return;

      const panel = document.getElementById('creeds-content') || document.getElementById('creede-display');
      if (!panel) return;

      panel.innerHTML = `
        <div class="creed-detail">
          <h2>${creed.title}</h2>
          <p class="creed-subtitle">${creed.subtitle}</p>
          <div class="creed-text">${creed.text}</div>
        </div>
      `;
    }
  };

  // ── BIBLE ──
  const Bible = {
    currentBook: 'Genesis',
    currentChapter: 1,

    async load(bookName, chapterNum, translation = 'KJV') {
      this.currentBook = bookName;
      this.currentChapter = chapterNum;

      const display = document.getElementById('bibleVerses');
      if (!display) return;

      display.innerHTML = '<p>Loading...</p>';

      try {
        let verses = null;

        // Try live API first if enabled
        if (typeof API !== 'undefined' && API.Bible) {
          verses = await API.Bible.getChapter(bookName, chapterNum, translation);
        }

        // Fall back to local data
        if (!verses || verses.length === 0) {
          const localData = CH_DATA.biblePassages[bookName];
          if (localData && localData[chapterNum]) {
            verses = localData[chapterNum];
          }
        }

        if (!verses || verses.length === 0) {
          display.innerHTML = '<p>Passage not found</p>';
          return;
        }

        display.innerHTML = verses
          .map((verse, idx) => `<p class="verse"><span class="verse-num">${idx + 1}</span> ${verse}</p>`)
          .join('');
      } catch (err) {
        console.warn('Bible load error:', err);
        display.innerHTML = '<p>Error loading passage</p>';
      }
    },

    search(query, translation = 'KJV') {
      if (typeof API === 'undefined' || !API.Bible) {
        App.showToast('Bible search requires internet connection');
        return;
      }
      // Implementation for search would go here
    }
  };

  // ── TOAST NOTIFICATIONS ──
  function showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      background: #333;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      z-index: 9999;
      animation: slideIn 0.3s ease-out;
    `;
    document.body.appendChild(toast);

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // ── PUBLIC API ──
  return {
    init,
    navTo,
    updateBottomNavVisibility,
    Hymnal,
    Creeds,
    Bible,
    showToast,
  }

})()