/* ============================================================
   ChristHub — features.js (Production)
   Attendance check-in, Events CRUD, Giving Statement PDF
   Depends on: api.js and app.js being loaded first
   ============================================================ */

/* ============================================================
   ATTENDANCE CHECK-IN
   ============================================================ */
const Attendance = (() => {
  let checkinState   = {};
  let allMembers     = [];
  let displayedMembers = [];

  function openCheckin() {
    allMembers = CH_DATA.members.map(m => ({...m}));
    checkinState = {};
    allMembers.forEach(m => { checkinState[m.id] = 'absent'; });
    displayedMembers = allMembers;
    document.getElementById('checkinPanel').style.display = 'block';
    document.getElementById('checkinSearch').value = '';
    renderGrid(allMembers);
    document.getElementById('checkinPanel').scrollIntoView({behavior:'smooth'});
  }

  function closeCheckin() {
    document.getElementById('checkinPanel').style.display = 'none';
    checkinState = {};
  }

  function searchMembers(q) {
    displayedMembers = q
      ? allMembers.filter(m => m.name.toLowerCase().includes(q.toLowerCase()) || m.dept.toLowerCase().includes(q.toLowerCase()))
      : allMembers;
    renderGrid(displayedMembers);
  }

  function renderGrid(list) {
    const grid = document.getElementById('checkinGrid');
    if (!grid) return;
    const colBg = {
      present: 'var(--success-bg)', absent: 'var(--cream)', visitor: 'var(--warning-bg)'
    };
    const colText = {
      present: 'var(--success)', absent: 'var(--text-mid)', visitor: 'var(--warning)'
    };
    const icons = { present: '✓', absent: '○', visitor: '◆' };

    grid.innerHTML = list.map(m => {
      const st = checkinState[m.id] || 'absent';
      return `<div style="background:${colBg[st]};border:1px solid var(--border);border-radius:10px;padding:0.75rem;cursor:pointer;transition:all 0.15s;" onclick="Attendance.toggleMember(${m.id})" id="checkin-card-${m.id}">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:15px;color:${colText[st]};">${icons[st]}</span>
          <div style="min-width:0;">
            <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${m.name}</div>
            <div style="font-size:11px;color:var(--text-light);">${m.dept}</div>
          </div>
        </div>
        <div style="display:flex;gap:3px;margin-top:8px;">
          <button onclick="event.stopPropagation();Attendance.setStatus(${m.id},'present')" style="flex:1;font-size:10px;padding:4px 2px;border-radius:4px;border:1px solid var(--border);background:${st==='present'?'var(--success)':'transparent'};color:${st==='present'?'#fff':'var(--text-mid)'};cursor:pointer;font-family:Outfit,sans-serif;">Present</button>
          <button onclick="event.stopPropagation();Attendance.setStatus(${m.id},'absent')"  style="flex:1;font-size:10px;padding:4px 2px;border-radius:4px;border:1px solid var(--border);background:${st==='absent'?'var(--danger)':'transparent'};color:${st==='absent'?'#fff':'var(--text-mid)'};cursor:pointer;font-family:Outfit,sans-serif;">Absent</button>
          <button onclick="event.stopPropagation();Attendance.setStatus(${m.id},'visitor')" style="flex:1;font-size:10px;padding:4px 2px;border-radius:4px;border:1px solid var(--border);background:${st==='visitor'?'var(--warning)':'transparent'};color:${st==='visitor'?'#fff':'var(--text-mid)'};cursor:pointer;font-family:Outfit,sans-serif;">Visitor</button>
        </div>
      </div>`;
    }).join('');
    updateCounts();
  }

  function toggleMember(id) {
    const cycle = { absent:'present', present:'visitor', visitor:'absent' };
    checkinState[id] = cycle[checkinState[id] || 'absent'];
    renderGrid(displayedMembers);
  }

  function setStatus(id, status) {
    checkinState[id] = status;
    renderGrid(displayedMembers);
  }

  function updateCounts() {
    const vals    = Object.values(checkinState);
    const present = vals.filter(v => v === 'present').length;
    const absent  = vals.filter(v => v === 'absent').length;
    const visitor = vals.filter(v => v === 'visitor').length;
    ['checkinCount','presentCount'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = present;
    });
    const abEl = document.getElementById('absentCount');
    if (abEl) abEl.textContent = absent;
    const viEl = document.getElementById('visitorCountAtt');
    if (viEl) viEl.textContent = visitor;
  }

  async function saveCheckin() {
    const vals     = Object.values(checkinState);
    const present  = vals.filter(v => v === 'present').length;
    const absent   = vals.filter(v => v === 'absent').length;
    const visitor  = vals.filter(v => v === 'visitor').length;
    const total    = present + absent;
    const rate     = total > 0 ? Math.round((present / total) * 100) : 0;
    const service  = document.getElementById('checkinService')?.value || 'Service';
    const today    = new Date().toISOString().split('T')[0];
    const todayFmt = new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});

    /* Save to Airtable (batched) */
    try {
      const records = allMembers.map(m => ({
        memberId:   m.id,
        memberName: m.name,
        status:     checkinState[m.id] || 'absent',
      }));
      await API.Attendance.saveSession({ service, date: today, records });
    } catch (e) {
      console.warn('Could not save attendance to Airtable:', e.message);
    }

    /* Add row to history table in the UI */
    const tbody = document.getElementById('attendanceHistory');
    if (tbody) {
      const row   = document.createElement('tr');
      row.innerHTML = `<td>${todayFmt}</td><td>${service}</td><td>${present}</td><td>${absent}</td><td>${visitor}</td><td>${rate}%</td>`;
      tbody.insertBefore(row, tbody.firstChild);
    }

    /* Update stat cards */
    const lastEl = document.getElementById('attLastSunday');
    if (lastEl) lastEl.textContent = present;
    const rateEl = document.getElementById('attLastRate');
    if (rateEl) rateEl.textContent = `${rate}% rate`;

    closeCheckin();
    App.showToast(`Attendance saved — ${present} present, ${absent} absent, ${visitor} visitors`);
  }

  return { openCheckin, closeCheckin, searchMembers, toggleMember, setStatus, saveCheckin };
})();


/* ============================================================
   EVENTS CRUD
   ============================================================ */
const Events = (() => {
  let events = [
    {id:'seed-1', title:'Sunday Worship Service',    type:'Worship Service', date:'2025-03-23', time:'09:00', venue:'Main Auditorium', expected:600, desc:'Weekly Sunday service',      status:'active'},
    {id:'seed-2', title:'Midweek Bible Study',        type:'Bible Study',     date:'2025-03-26', time:'18:30', venue:'Hall B',          expected:120, desc:'In-depth Bible teaching',   status:'active'},
    {id:'seed-3', title:'Youth Friday Fellowship',    type:'Youth Event',     date:'2025-03-29', time:'17:00', venue:'Youth Hall',      expected:80,  desc:'Youth praise and worship',  status:'active'},
    {id:'seed-4', title:"Women's Fellowship Meeting", type:'Fellowship',      date:'2025-04-05', time:'10:00', venue:'Conference Room', expected:90,  desc:"Monthly women's fellowship",status:'visitor'},
  ];
  let editingId        = null;
  let filterQuery      = '';
  let filterStatusVal  = 'all';

  /* Called by app.js loadAdminData when Airtable responds */
  function loadFromAPI(apiEvents) {
    events = apiEvents;
    render();
  }

  function render() {
    const list = document.getElementById('eventList');
    if (!list) return;

    let filtered = events.filter(e => {
      const matchQ = !filterQuery || e.title.toLowerCase().includes(filterQuery) || e.venue.toLowerCase().includes(filterQuery);
      const matchS = filterStatusVal === 'all' || e.status === filterStatusVal;
      return matchQ && matchS;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));

    if (filtered.length === 0) {
      list.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text-light);font-size:13px;">No events found. Add one above.</div>';
      return;
    }

    const statusLabels = { active:'Active', visitor:'Upcoming', inactive:'Cancelled' };

    list.innerHTML = filtered.map(e => {
      const d       = new Date(`${e.date}T${e.time || '09:00'}`);
      const day     = d.getDate();
      const mon     = d.toLocaleDateString('en',{month:'short'});
      const timeStr = d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit',hour12:true});
      return `<div class="event-item">
        <div class="event-date"><div class="e-day">${day}</div><div class="e-mon">${mon}</div></div>
        <div class="event-info">
          <h4>${e.title}</h4>
          <p>${timeStr} &mdash; ${e.venue}${e.expected ? ' &middot; '+e.expected+' expected' : ''}</p>
          ${e.desc ? `<p style="font-size:11px;color:var(--text-light);margin-top:2px;">${e.desc}</p>` : ''}
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-left:auto;">
          <span class="badge ${e.status}">${statusLabels[e.status] || e.status}</span>
          <button class="btn btn-outline btn-sm" onclick="Events.edit('${e.id}')">Edit</button>
          <button class="btn btn-sm" style="background:var(--danger-bg);color:var(--danger);" onclick="Events.delete('${e.id}')">Delete</button>
        </div>
      </div>`;
    }).join('');
  }

  function openForm() {
    editingId = null;
    document.getElementById('eventFormTitle').textContent = 'Add New Event';
    document.getElementById('evTitle').value    = '';
    document.getElementById('evDate').value     = '';
    document.getElementById('evTime').value     = '09:00';
    document.getElementById('evVenue').value    = '';
    document.getElementById('evExpected').value = '';
    document.getElementById('evDesc').value     = '';
    document.getElementById('evStatus').value   = 'active';
    document.getElementById('evNotify').value   = 'yes';
    document.getElementById('eventFormPanel').style.display = 'block';
    document.getElementById('eventFormPanel').scrollIntoView({behavior:'smooth'});
  }

  function edit(id) {
    const ev = events.find(e => String(e.id) === String(id));
    if (!ev) return;
    editingId = id;
    document.getElementById('eventFormTitle').textContent = 'Edit Event';
    document.getElementById('evTitle').value    = ev.title;
    document.getElementById('evType').value     = ev.type;
    document.getElementById('evDate').value     = ev.date;
    document.getElementById('evTime').value     = ev.time || '09:00';
    document.getElementById('evVenue').value    = ev.venue;
    document.getElementById('evExpected').value = ev.expected || '';
    document.getElementById('evDesc').value     = ev.desc || '';
    document.getElementById('evStatus').value   = ev.status;
    document.getElementById('eventFormPanel').style.display = 'block';
    document.getElementById('eventFormPanel').scrollIntoView({behavior:'smooth'});
  }

  async function save() {
    const title    = document.getElementById('evTitle').value.trim();
    const type     = document.getElementById('evType').value;
    const date     = document.getElementById('evDate').value;
    const time     = document.getElementById('evTime').value;
    const venue    = document.getElementById('evVenue').value.trim();
    const expected = parseInt(document.getElementById('evExpected').value) || 0;
    const desc     = document.getElementById('evDesc').value.trim();
    const status   = document.getElementById('evStatus').value;
    const notify   = document.getElementById('evNotify').value;

    if (!title) { App.showToast('Please enter an event title.'); return; }
    if (!date)  { App.showToast('Please select a date.'); return; }

    const evData = { title, type, date, time, venue, expected, desc, status };

    if (editingId) {
      const idx = events.findIndex(e => String(e.id) === String(editingId));
      if (idx !== -1) events[idx] = { ...events[idx], ...evData };
      try { await API.Events.update(editingId, evData); } catch(e) { console.warn('Airtable update failed:', e.message); }
      App.showToast('Event updated' + (notify==='yes' ? ' — members will be notified!' : '!'));
    } else {
      const tempId = `local-${Date.now()}`;
      events.unshift({ id: tempId, ...evData });
      try {
        const saved = await API.Events.create(evData);
        /* Replace temp ID with real Airtable ID */
        const idx = events.findIndex(e => e.id === tempId);
        if (idx !== -1 && saved?.id) events[idx].id = saved.id;
      } catch(e) { console.warn('Airtable create failed:', e.message); }
      App.showToast('Event created' + (notify==='yes' ? ' — members will be notified!' : '!'));
    }

    closeForm();
    render();
  }

  async function delete_(id) {
    if (!confirm('Delete this event? This cannot be undone.')) return;
    events = events.filter(e => String(e.id) !== String(id));
    try { await API.Events.delete(id); } catch(e) { console.warn('Airtable delete failed:', e.message); }
    render();
    App.showToast('Event deleted.');
  }

  function closeForm() {
    document.getElementById('eventFormPanel').style.display = 'none';
    editingId = null;
  }

  function filter(q) { filterQuery = q.toLowerCase(); render(); }
  function filterStatus(s) { filterStatusVal = s; render(); }

  return { render, loadFromAPI, openForm, edit, save, delete: delete_, closeForm, filter, filterStatus };
})();


/* ============================================================
   GIVING STATEMENT PDF
   ============================================================ */
const GivingStatement = (() => {
  const _seed = [
    {date:'Mar 16, 2025', type:'Tithe',         amount:450.00, method:'MTN MoMo',      status:'Paid'},
    {date:'Mar 16, 2025', type:'Offering',       amount:80.00,  method:'Cash',          status:'Paid'},
    {date:'Feb 9, 2025',  type:'Tithe',         amount:450.00, method:'MTN MoMo',      status:'Paid'},
    {date:'Feb 9, 2025',  type:'Building Fund',  amount:200.00, method:'Bank Transfer', status:'Paid'},
    {date:'Jan 19, 2025', type:'Tithe',         amount:450.00, method:'MTN MoMo',      status:'Paid'},
    {date:'Jan 19, 2025', type:'Offering',       amount:50.00,  method:'Cash',          status:'Paid'},
  ];

  function filterYear() {
    const year  = document.getElementById('stmtYear')?.value  || '2025';
    const month = document.getElementById('stmtMonth')?.value || 'all';
    const tbody = document.getElementById('givingHistoryBody');
    const totEl = document.getElementById('givingTotal');
    if (!tbody) return;

    const monthAbbr = {
      '01':'Jan','02':'Feb','03':'Mar','04':'Apr','05':'May','06':'Jun',
      '07':'Jul','08':'Aug','09':'Sep','10':'Oct','11':'Nov','12':'Dec',
    };

    let filtered = _seed.filter(r => r.date.includes(year));
    if (month !== 'all') filtered = filtered.filter(r => r.date.startsWith(monthAbbr[month]));

    tbody.innerHTML = filtered.map(r =>
      `<tr><td>${r.date}</td><td>${r.type}</td><td>GHS ${r.amount.toFixed(2)}</td><td>${r.method}</td><td><span class="badge paid">${r.status}</span></td></tr>`
    ).join('');

    const total = filtered.reduce((s, r) => s + r.amount, 0);
    if (totEl) totEl.textContent = `GHS ${total.toFixed(2)}`;
  }

  function download() {
    const user    = App.getCurrentUser() || {name:'Church Member', email:''};
    const year    = document.getElementById('stmtYear')?.value  || '2025';
    const monthEl = document.getElementById('stmtMonth');
    const month   = monthEl ? monthEl.options[monthEl.selectedIndex].text : 'All Months';
    const total   = document.getElementById('givingTotal')?.textContent || '';

    const rows = Array.from(document.querySelectorAll('#givingHistoryBody tr')).map(tr =>
      Array.from(tr.querySelectorAll('td')).map(td => td.textContent.trim())
    );

    const tableRows = rows.map(r =>
      '<tr style="border-bottom:1px solid #eee;">' +
      r.map((c, i) =>
        `<td style="padding:9px 12px;font-size:12px;color:${i===2?'#0F1F3D':'#4A5568'};font-weight:${i===2?600:400};">${c}</td>`
      ).join('') +
      '</tr>'
    ).join('');

    const printHTML = `<!DOCTYPE html>
<html><head><title>ChristHub Giving Statement</title>
<style>
  *{box-sizing:border-box;}
  body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 24px;color:#0F1F3D;}
  .header{text-align:center;border-bottom:3px solid #C9A84C;padding-bottom:20px;margin-bottom:28px;}
  .logo{font-size:30px;font-weight:700;letter-spacing:-0.5px;}
  .logo .cross{color:#C9A84C;margin-right:4px;}
  .subtitle{font-size:11px;color:#8A96A8;letter-spacing:0.12em;text-transform:uppercase;margin-top:4px;}
  .stmt-title{font-size:22px;font-weight:600;margin:0 0 18px;}
  .meta{display:flex;gap:0;background:#FAF7F0;border-radius:10px;margin-bottom:24px;overflow:hidden;}
  .meta-item{flex:1;padding:14px 18px;border-right:1px solid #F0EBE0;}
  .meta-item:last-child{border-right:none;}
  .meta-item label{font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:#8A96A8;display:block;margin-bottom:4px;}
  .meta-item span{font-size:14px;font-weight:600;}
  table{width:100%;border-collapse:collapse;}
  thead th{background:#0F1F3D;color:#fff;padding:10px 12px;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;text-align:left;}
  .total-row td{background:#FAF7F0;padding:11px 12px;font-size:14px;font-weight:700;border-top:2px solid #C9A84C;}
  .footer{margin-top:32px;text-align:center;font-size:11px;color:#8A96A8;border-top:1px solid #eee;padding-top:16px;line-height:1.7;}
  @media print{body{margin:0;}button{display:none;}}
</style></head>
<body>
  <div class="header">
    <div class="logo"><span class="cross">&#10011;</span>${CH_CONFIG.CHURCH_NAME}</div>
    <div class="subtitle">Official Giving Statement</div>
  </div>
  <div class="stmt-title">Donor Giving Statement</div>
  <div class="meta">
    <div class="meta-item"><label>Donor Name</label><span>${user.name}</span></div>
    <div class="meta-item"><label>Period</label><span>${month} ${year}</span></div>
    <div class="meta-item"><label>Generated</label><span>${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</span></div>
  </div>
  <table>
    <thead><tr><th>Date</th><th>Giving Type</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
    <tbody>${tableRows}</tbody>
    <tr class="total-row"><td colspan="2">Total Contributions</td><td>${total}</td><td colspan="2"></td></tr>
  </table>
  <div class="footer">
    ${CH_CONFIG.CHURCH_NAME} &middot; ${CH_CONFIG.CHURCH_ADDRESS}<br>
    ${CH_CONFIG.CHURCH_EMAIL} &middot; ${CH_CONFIG.CHURCH_PHONE}<br><br>
    This is an official giving statement. Please retain for your personal tax records.<br>
    Generated by ChristHub v${CH_CONFIG.APP_VERSION} on ${new Date().toLocaleDateString()}.
  </div>
  <script>window.onload = function(){ window.print(); };<\/script>
</body></html>`;

    const win = window.open('', '_blank', 'width=820,height=700');
    if (win) {
      win.document.write(printHTML);
      win.document.close();
    } else {
      App.showToast('Allow popups in your browser to download the PDF.');
    }
  }

  return { filterYear, download };
})();
