/* ============================================================
   ChristHub — app.js (Production)
   Main application module — calls API module for live data
   Depends on: config.js → data.js → auth.js → api.js → app.js
   ============================================================ */

const App = (() => {

  /* ── STATE ── */
  let currentUser    = null;
  let currentRole    = 'admin';
  let currentBook    = 'Genesis';
  let currentChapter = 1;
  let members        = [];
  let transactions   = [];

  /* ── INIT ── */
  async function init(user) {
    currentUser = user;
    currentRole = user.role;

    document.getElementById('appShell').classList.add('active');
    document.getElementById('sidebarAvatarText').textContent = user.avatar || initials(user.name);
    document.getElementById('sidebarUserName').textContent   = user.name;
    document.getElementById('sidebarUserEmail').textContent  = user.email;

    const role = currentRole;
    document.getElementById('adminNav').style.display        = role === 'admin'  ? 'block' : 'none';
    document.getElementById('memberNav').style.display       = role === 'member' ? 'block' : 'none';
    document.getElementById('sidebarRoleLabel').textContent  = role === 'admin'  ? 'Admin Portal' : 'Member Portal';
    document.getElementById('topbarActionBtn').textContent   = role === 'admin'  ? '+ Add Member' : 'Give Now';

    buildBottomNav(role);
    updateBottomNavVisibility();

    /* Navigate to home page first so user sees something immediately */
    const home = role === 'admin' ? 'dashboard' : 'mdashboard';
    navigateTo(home);

    /* Pre-render static content that doesn't need the API */
    Hymnal.render('all');
    Creeds.show('apostles');
    Bible.load('Genesis', 1);

    /* Load live data from Airtable in the background */
    if (role === 'admin') {
      loadAdminData();
    }
  }

  /* Load all admin data from Airtable */
  async function loadAdminData() {
    try {
      /* Members */
      showToast('Loading member data…');
      const liveMembers = await API.Members.getAll();
      if (liveMembers && liveMembers.length > 0) {
        members = liveMembers;
        Members.render(members);
        showToast('');
      }
    } catch (e) {
      console.warn('Could not load members from Airtable — using demo data.');
      members = CH_DATA.members.map(m => ({...m}));
      Members.render(members);
    }

    try {
      /* Transactions */
      const liveTx = await API.Transactions.getAll();
      if (liveTx && liveTx.length > 0) {
        transactions = liveTx;
        Finance.render(transactions);
      }
    } catch (e) {
      console.warn('Could not load transactions from Airtable — using demo data.');
      transactions = CH_DATA.transactions.map(t => ({...t}));
      Finance.render(transactions);
    }

    try {
      /* Events */
      const liveEvents = await API.Events.getAll();
      if (liveEvents && liveEvents.length > 0) {
        /* Merge into Events module */
        if (typeof Events !== 'undefined') Events.loadFromAPI(liveEvents);
      }
    } catch (e) {
      console.warn('Could not load events from Airtable — using demo data.');
    }
  }

  /* ── NAVIGATION ── */
  function navigateTo(pageId, sidebarEl) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const pg = document.getElementById(pageId);
    if (pg) pg.classList.add('active');

    const titles = {
      dashboard:'Dashboard', members:'Members', attendance:'Attendance',
      departments:'Departments', events:'Events', finance:'Tithes & Offerings',
      reports:'Reports', broadcast:'Broadcast', mdashboard:'Home', bible:'Bible',
      hymnal:'Hymnal', creeds:'Creeds & Confessions', mevents:'Events',
      giving:'Give Online', prayer:'Prayer Requests', profile:'My Profile',
    };
    document.getElementById('topbarTitle').textContent = titles[pageId] || pageId;

    if (sidebarEl) {
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      sidebarEl.classList.add('active');
    }
    document.querySelectorAll('.bnav-item').forEach(b => {
      b.classList.toggle('active', b.dataset.page === pageId);
    });

    closeSidebar();
    window.scrollTo(0, 0);
  }

  /* ── SIDEBAR ── */
  function toggleSidebar() {
    document.getElementById('appSidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('open');
  }
  function closeSidebar() {
    document.getElementById('appSidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('open');
  }

  /* ── BOTTOM NAV ── */
  function buildBottomNav(role) {
    const adminItems = [
      {icon:'⊞',label:'Dashboard',page:'dashboard'},
      {icon:'👥',label:'Members',  page:'members'},
      {icon:'💰',label:'Finance',  page:'finance'},
      {icon:'📅',label:'Events',   page:'events'},
      {icon:'✉', label:'Broadcast',page:'broadcast'},
    ];
    const memberItems = [
      {icon:'⊞',label:'Home',   page:'mdashboard'},
      {icon:'📖',label:'Bible',  page:'bible'},
      {icon:'🎵',label:'Hymnal', page:'hymnal'},
      {icon:'💸',label:'Give',   page:'giving'},
      {icon:'👤',label:'Profile',page:'profile'},
    ];
    const items = role === 'admin' ? adminItems : memberItems;
    document.getElementById('bottomNavInner').innerHTML = items.map(i =>
      `<button class="bnav-item" data-page="${i.page}" onclick="App.navigateTo('${i.page}')">
        <span class="b-icon">${i.icon}</span>
        <span class="b-label">${i.label}</span>
      </button>`
    ).join('');
  }

  function updateBottomNavVisibility() {
    const bn = document.getElementById('bottomNav');
    bn.style.display = window.innerWidth <= 640 ? 'block' : 'none';
  }

  function topbarAction() {
    if (currentRole === 'admin') Members.openAddForm();
    else navigateTo('giving');
  }

  /* ── MEMBERS MODULE ── */
  const Members = {
    render(list) {
      const tbody = document.getElementById('membersBody');
      if (!tbody) return;
      if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-light);">No members found. Add your first member above.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(m => `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              ${m.photoUrl
                ? `<img src="${m.photoUrl}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;" onerror="this.outerHTML='<div style=width:28px;height:28px;border-radius:50%;background:var(--navy);display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--gold);font-weight:600;>${initials(m.name)}</div>'">`
                : `<div style="width:28px;height:28px;border-radius:50%;background:var(--navy);display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--gold);font-weight:600;">${initials(m.name)}</div>`}
              <strong>${m.name}</strong>
            </div>
          </td>
          <td>${m.phone}</td>
          <td>${m.dept}</td>
          <td>${m.joined}</td>
          <td><span class="badge ${m.status}">${cap(m.status)}</span></td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="App.Members.viewMember('${m.id}')">View</button>
          </td>
        </tr>`).join('');
    },

    filter(q) {
      const filtered = members.filter(m =>
        m.name.toLowerCase().includes(q.toLowerCase()) ||
        m.dept.toLowerCase().includes(q.toLowerCase()) ||
        m.phone.includes(q) ||
        (m.email && m.email.toLowerCase().includes(q.toLowerCase()))
      );
      this.render(filtered);
    },

    openAddForm() {
      const f = document.getElementById('addMemberForm');
      if (!f) return;
      const visible = f.style.display === 'block';
      f.style.display = visible ? 'none' : 'block';
      if (!visible) f.scrollIntoView({behavior:'smooth', block:'start'});
    },

    async add() {
      const first  = document.getElementById('mFirst').value.trim();
      const last   = document.getElementById('mLast').value.trim();
      const phone  = document.getElementById('mPhone').value.trim();
      const email  = document.getElementById('mEmail').value.trim();
      const dept   = document.getElementById('mDept').value;
      const status = document.getElementById('mStatus').value.toLowerCase();

      if (!first || !last) { showToast('Please enter the member\'s full name.'); return; }

      const memberData = { name:`${first} ${last}`, phone, email, dept, status };

      /* Save to Airtable if connected, else save locally */
      try {
        const saved = await API.Members.create(memberData);
        /* Add to local array with Airtable ID */
        members.unshift({
          id: saved.id, ...memberData,
          joined: new Date().toLocaleDateString('en-GB',{month:'short',year:'numeric'}),
          photoUrl: null,
        });
      } catch (e) {
        /* Airtable not connected yet — save locally */
        members.unshift({
          id: `local-${Date.now()}`, ...memberData,
          joined: 'Just now', photoUrl: null,
        });
        showToast(`${first} ${last} added (offline mode).`);
      }

      this.render(members);
      document.getElementById('addMemberForm').style.display = 'none';
      ['mFirst','mLast','mPhone','mEmail'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
    },

    viewMember(id) {
      const m = members.find(x => String(x.id) === String(id));
      if (!m) return;
      alert(`Member Profile\n\nName:       ${m.name}\nPhone:      ${m.phone}\nEmail:      ${m.email || '—'}\nDepartment: ${m.dept}\nJoined:     ${m.joined}\nStatus:     ${cap(m.status)}`);
    },
  };

  /* ── FINANCE MODULE ── */
  const Finance = {
    render(list) {
      const tbody = document.getElementById('financeBody');
      if (!tbody) return;
      if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-light);">No transactions yet.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(t => `
        <tr>
          <td>${t.member}</td>
          <td>${t.date}</td>
          <td>${t.type}</td>
          <td><strong>${t.amount}</strong></td>
          <td>${t.method || '—'}</td>
          <td><span class="badge ${t.status}">${cap(t.status)}</span></td>
        </tr>`).join('');
    },

    async recordOffering() {
      const amt    = document.getElementById('offerAmount').value;
      const type   = document.getElementById('offerType').value;
      const method = document.getElementById('offerMethod').value;

      if (!amt || isNaN(amt) || Number(amt) <= 0) {
        showToast('Please enter a valid amount.');
        return;
      }

      const tx = {
        member: 'Walk-in',
        type,
        amount: Number(amt),
        method,
        reference: `CH-${Date.now()}`,
      };

      try {
        await API.Transactions.create(tx);
        transactions.unshift({
          ...tx,
          date:   new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'}),
          amount: `GHS ${Number(amt).toFixed(2)}`,
          status: 'paid',
        });
      } catch (e) {
        transactions.unshift({
          ...tx,
          date:   'Today',
          amount: `GHS ${Number(amt).toFixed(2)}`,
          status: 'paid',
        });
        showToast('Offering recorded (offline mode).');
      }

      this.render(transactions);
      Modal.close('givingModal');
    },
  };

  /* ── BIBLE MODULE ── */
  const Bible = {
    async load(book, chapter, el) {
      currentBook    = book;
      currentChapter = chapter;

      if (el) {
        document.querySelectorAll('.book-item').forEach(b => b.classList.remove('active'));
        el.classList.add('active');
      }

      const titleEl = document.getElementById('chapterTitle');
      if (titleEl) titleEl.textContent = `${book} ${chapter}`;

      /* Populate chapter dropdown */
      const sel = document.getElementById('bibleChapter');
      if (sel) {
        sel.innerHTML = '';
        for (let i = 1; i <= 50; i++) {
          const o = document.createElement('option');
          o.value = i; o.textContent = `Chapter ${i}`;
          if (i === chapter) o.selected = true;
          sel.appendChild(o);
        }
      }

      /* Try live API first, fall back to local data */
      const translation = document.getElementById('bibleTranslation')?.value || 'KJV';
      let verses = null;

      const container = document.getElementById('versesContainer');
      if (container) container.innerHTML = '<div style="padding:1rem;color:var(--text-light);font-size:13px;">Loading…</div>';

      try {
        verses = await API.Bible.getChapter(book, chapter, translation);
      } catch (e) {
        verses = null;
      }

      /* Fall back to local demo data */
      if (!verses || verses.length === 0) {
        const local = CH_DATA.biblePassages;
        verses = local[book]?.[chapter] || [
          'This passage is loading from the Bible API.',
          'Ensure your API.Bible key is set in config.js.',
          'All 66 books are available once connected.',
        ];
      }

      if (container) {
        container.innerHTML = verses.map((v, i) =>
          `<div class="verse" onclick="this.classList.toggle('highlighted')">
            <span class="v-num">${i + 1}</span>
            <span class="v-text">${v}</span>
          </div>`
        ).join('');
      }
    },

    reload() {
      const chapter = parseInt(document.getElementById('bibleChapter').value) || 1;
      this.load(currentBook, chapter, null);
    },

    async search(q) {
      const resultsEl = document.getElementById('bibleSearchResults');
      const clearBtn  = document.getElementById('bibleSearchClear');
      if (!resultsEl) return;

      if (!q || q.trim().length < 2) {
        resultsEl.style.display = 'none';
        if (clearBtn) clearBtn.style.display = 'none';
        return;
      }
      if (clearBtn) clearBtn.style.display = 'inline-flex';
      resultsEl.style.display = 'block';
      resultsEl.innerHTML = '<div style="padding:1rem;font-size:13px;color:var(--text-light);">Searching…</div>';

      /* Try live Bible search */
      const translation = document.getElementById('bibleTranslation')?.value || 'KJV';
      let results = [];

      try {
        results = await API.Bible.search(q, translation);
      } catch (e) {
        results = [];
      }

      /* Fall back to local search */
      if (results.length === 0) {
        const ql = q.toLowerCase();
        Object.entries(CH_DATA.biblePassages).forEach(([book, chapters]) => {
          Object.entries(chapters).forEach(([chap, verses]) => {
            verses.forEach((v, i) => {
              if (v.toLowerCase().includes(ql)) {
                results.push({ bookName: book, chapter: parseInt(chap), verse: i+1, text: v, reference: `${book} ${chap}:${i+1}` });
              }
            });
          });
        });
      }

      if (results.length === 0) {
        resultsEl.innerHTML = `<div style="padding:1rem;font-size:13px;color:var(--text-light);text-align:center;">No results found for "${q}".</div>`;
        return;
      }

      resultsEl.innerHTML =
        `<div style="padding:8px 14px;font-size:11px;color:var(--text-light);border-bottom:1px solid var(--border);">${results.length} result${results.length>1?'s':''} for "${q}"</div>` +
        results.map(r => {
          const hl = (r.text||'').replace(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`, 'gi'),
            '<mark style="background:var(--gold-light);border-radius:2px;padding:0 2px;">$1</mark>');
          return `<div style="padding:10px 14px;border-bottom:1px solid var(--border);cursor:pointer;" onmouseover="this.style.background='var(--cream)'" onmouseout="this.style.background=''" onclick="App.Bible.load('${r.bookName}',${r.chapter},null);document.getElementById('bibleSearchResults').style.display='none';document.getElementById('bibleSearchInput').value='';">
            <div style="font-size:11px;color:var(--gold-dark);font-weight:600;margin-bottom:3px;">${r.reference || r.bookName+' '+r.chapter+':'+r.verse}</div>
            <div style="font-size:13px;color:var(--text-mid);line-height:1.5;">${hl}</div>
          </div>`;
        }).join('');
    },

    clearSearch() {
      const inp = document.getElementById('bibleSearchInput');
      const res = document.getElementById('bibleSearchResults');
      const btn = document.getElementById('bibleSearchClear');
      if (inp) inp.value = '';
      if (res) res.style.display = 'none';
      if (btn) btn.style.display = 'none';
    },

    toggleNotes() {
      const p = document.getElementById('notePanel');
      if (p) p.style.display = p.style.display === 'none' ? 'block' : 'none';
    },

    saveNote() { showToast('Note saved!'); },
  };

  /* ── HYMNAL MODULE ── */
  const Hymnal = {
    _currentCat: 'all',

    render(filter) {
      this._currentCat = filter;
      const grid = document.getElementById('hymnGrid');
      if (!grid) return;
      const q = document.getElementById('hymnSearchInput')?.value || '';
      this._renderFiltered(filter, q);
    },

    search(q) {
      this._renderFiltered(this._currentCat, q);
    },

    filter(cat, el) {
      this._currentCat = cat;
      document.querySelectorAll('#hymnal .tab').forEach(t => t.classList.remove('active'));
      if (el) el.classList.add('active');
      const q = document.getElementById('hymnSearchInput')?.value || '';
      this._renderFiltered(cat, q);
    },

    _renderFiltered(cat, q) {
      const grid = document.getElementById('hymnGrid');
      if (!grid) return;
      let list = cat === 'all' ? CH_DATA.hymns : CH_DATA.hymns.filter(h => h.cat === cat);
      if (q && q.trim()) {
        const ql = q.toLowerCase();
        list = list.filter(h =>
          h.title.toLowerCase().includes(ql) ||
          String(h.num).includes(ql) ||
          h.cat.toLowerCase().includes(ql) ||
          Object.values(h.lyrics).some(v => v.toLowerCase().includes(ql))
        );
      }
      if (list.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-light);font-size:13px;">No hymns found${q ? ' for "'+q+'"' : ''}.</div>`;
        return;
      }
      grid.innerHTML = list.map(h => {
        const lyricsHtml = Object.entries(h.lyrics).map(([k, v]) => {
          const label = k==='chorus'?'Chorus':k==='v1'?'Verse 1':k==='v2'?'Verse 2':'Verse';
          return `<div class="verse-label">${label}</div><p>${v.replace(/\n/g,'<br>')}</p>`;
        }).join('');
        return `<div class="hymn-card" onclick="this.classList.toggle('open')">
          <div class="h-num">No. ${h.num}</div>
          <div class="h-title">${h.title}</div>
          <div class="h-cat">${cap(h.cat)}</div>
          <div class="hymn-lyrics">${lyricsHtml}</div>
        </div>`;
      }).join('');
    },
  };

  /* ── CREEDS MODULE ── */
  const Creeds = {
    show(key, el) {
      if (el) {
        document.querySelectorAll('#creeds .tab').forEach(t => t.classList.remove('active'));
        el.classList.add('active');
      }
      const c = CH_DATA.creeds[key];
      if (!c) return;
      const container = document.getElementById('creedContent');
      if (container) {
        container.innerHTML = `<div class="creed-card">
          <h2>${c.title}</h2>
          <div class="c-sub">${c.subtitle}</div>
          <div class="creed-text">${c.text}</div>
        </div>`;
      }
    },
  };

  /* ── MODAL ── */
  const Modal = {
    open(id)  { const el = document.getElementById(id); if (el) el.classList.add('open'); },
    close(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); },
  };

  /* ── RSVP ── */
  function rsvp(btn) {
    btn.textContent = '✓ Going';
    btn.className   = 'btn btn-gold event-rsvp btn-sm';
    btn.disabled    = true;
  }

  /* ── TOAST NOTIFICATION ── */
  function showToast(msg) {
    if (!msg) return;
    let toast = document.getElementById('appToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'appToast';
      toast.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%) translateY(10px);background:var(--navy);color:#fff;padding:10px 22px;border-radius:8px;font-size:13px;z-index:9999;opacity:0;transition:opacity 0.2s,transform 0.2s;white-space:nowrap;pointer-events:none;';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(10px)';
    }, 2800);
  }

  /* ── UTILS ── */
  function cap(str)     { return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''; }
  function initials(n)  { const w = (n||'').split(' '); return (w[0][0]+(w[1]?w[1][0]:w[0][1]||'')).toUpperCase(); }
  function getCurrentUser() { return currentUser; }

  window.addEventListener('resize', updateBottomNavVisibility);

  /* ── PUBLIC ── */
  return {
    init, navigateTo, toggleSidebar, closeSidebar, topbarAction,
    updateBottomNavVisibility, Members, Finance, Bible, Hymnal,
    Creeds, Modal, rsvp, showToast, getCurrentUser,
  };

})();
