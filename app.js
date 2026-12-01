'use strict';
/* ====== CONFIG ====== */
const ADMIN_PASSPHRASE = 'change-me'; // client-side gate only: NOT secure on a public site
const KEY = 'portfolio-data-v2';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast = m => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 2800); };

/* ====== DEFAULT DATA (placeholders; edit in the dashboard) ====== */
const DEFAULTS = {
  profile: { name: 'Aishwarya S', title: 'Software & AI Engineer',
    tagline: 'Engineering practical AI and full-stack software built to solve real-world problems.',
    about: 'Hi, I\u2019m Aishwarya S, an Information Science & Engineering undergraduate in Bengaluru, passionate about building practical AI, full-stack web apps, and secure systems.\n\nFrom leading hackathon teams to solving algorithmic and cybersecurity challenges, I love turning complex ideas into clean, live software.',
    email: 'aishwarya2007ps@gmail.com',
    github: 'https://github.com/aishwarya2007ps-gif',
    linkedin: 'https://www.linkedin.com/in/aishwarya-s-0b533a386',
    leetcode: 'https://leetcode.com/u/aishwarya_2007ps/',
    codolio: 'https://codolio.com/profile/aishwarya_s2007',
    linkedinHeadline: 'Software & AI Engineer | ISE Undergraduate at Sambhram Institute of Technology',
    linkedinIntro: 'Happy to connect with fellow developers, hackathon teams and recruiters.',
    photo: '', resume: '', formEndpoint: '',
    githubUser: 'aishwarya2007ps-gif', leetUser: 'aishwarya_2007ps', codolioUser: 'aishwarya_s2007', autoGithub: 'yes',
    leetTotal: '', leetEasy: '', leetMedium: '', leetHard: '', leetAcceptance: '', leetRating: '', leetRank: '',
    codTotal: '', codPlatforms: '', codDsa: '', codAchievements: '' },
  skills: [
    ['Programming Languages', 'Python,C,C++,Java,JavaScript'],
    ['Web Development', 'HTML,CSS,JavaScript,Full-Stack Development,REST APIs'],
    ['AI & Data', 'Machine Learning,Applied AI,Data Analysis'],
    ['Security', 'Cybersecurity Fundamentals,Secure Systems'],
    ['Tools and Technologies', 'Git,GitHub,VS Code,APIs'],
    ['Core Concepts', 'Data Structures and Algorithms,Object-Oriented Programming,Problem Solving,Database Fundamentals'],
    ['Additional Skills', 'Leadership,Teamwork,Communication,Critical Thinking']
  ].flatMap(([cat, s]) => s.split(',').map(name => ({ id: crypto.randomUUID(), cat, name, level: '' }))),
  projects: [
    { id: 'p1', title: 'Namma Khata', status: 'In Progress', image: '', desc: 'A voice-first digital credit ledger for kirana shopkeepers to record credit, payments and corrections through natural voice interaction.', problem: 'Shopkeepers track credit on paper, which is slow and error-prone.', solution: 'Kannada-English code-mix voice commands to log and correct entries.', tech: 'HTML, CSS, JavaScript, Voice processing', repo: '', demo: '' },
    { id: 'p2', title: 'Pravaha', status: 'In Progress', image: '', desc: 'An urban rainfall and city flood prediction and early-warning system that identifies flood-risk zones.', problem: 'Cities lack timely, localised flood warnings.', solution: 'Predict flood-risk zones so authorities and residents can act early.', tech: 'Python, Machine Learning, GIS, Web Development', repo: '', demo: '' },
    { id: 'p3', title: 'Hyperlocal Monsoon Onset & Break Prediction System', status: 'In Progress', image: '', desc: 'A weather prediction system for monsoon onset and rainfall breaks at block level, to support farmers\' decisions.', problem: 'Farmers lack block-level monsoon forecasts.', solution: 'Predict onset and breaks at hyperlocal level.', tech: 'Python, Machine Learning, Weather Data, GIS', repo: '', demo: '' }],
  education: [
    { id: 'e1', school: 'Sambhram Institute of Technology', degree: 'Bachelor of Engineering (B.E.)', field: 'Information Science & Engineering', start: '', end: '', notes: 'Bengaluru, Karnataka' }],
  certs: [
    { id: 'c1', title: 'Certificate of Participation: Round 1 \u2013 Ideathon (PPT Submission), NexBuildOn Hack 2026', org: 'Unstop', date: 'Aug 2026', credId: 'd8a7da4d-5550-4a61-becf-9b6326d0f219', image: '', url: '' },
    { id: 'c2', title: 'Build Bengaluru 2.0', org: 'HackBriven', date: 'Nov 2026', credId: 'BUILD-Q2MU3K', image: '', url: '' }],
  achievements: [],
  experience: [
    { id: 'x1', role: 'Internshala Student Partner', org: 'Internshala \u00b7 Sambhram Institute of Technology', start: 'Aug 2026', end: 'Sep 2026', desc: 'Represented Internshala at Sambhram Institute of Technology (Remote, Bengaluru, Karnataka).', skills: '', url: '' },
    { id: 'x2', role: 'Technical Team Member', org: 'NexBuildOn SAIT Chapter \u00b7 Part-time', start: 'Jun 2026', end: 'Aug 2026', desc: 'Part of the technical team of the NexBuildOn SAIT Chapter (Greater Bengaluru Area, Hybrid).', skills: '', url: '' }]
};

/* ====== STATE + STORAGE ====== */
let D = load(); let FILES = {}; let GH = null, ghErr = '';
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return { ...structuredClone(DEFAULTS), ...s, profile: { ...DEFAULTS.profile, ...s.profile } }; } catch (e) {} return structuredClone(DEFAULTS); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast('Could not save: browser storage is full or blocked.'); } }
const idb = () => new Promise((ok, no) => { const r = indexedDB.open('portfolio-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function idbAll() { try { const db = await idb(), o = {}; await new Promise(res => { const q = db.transaction('f').objectStore('f').openCursor(); q.onsuccess = e => { const c = e.target.result; if (c) { o[c.key] = c.value; c.continue(); } else res(); }; }); return o; } catch (e) { return {}; } }
async function idbPut(k, v) { const db = await idb(); return new Promise((ok, no) => { const t = db.transaction('f', 'readwrite'); t.objectStore('f').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); }
async function idbClear() { const db = await idb(); db.transaction('f', 'readwrite').objectStore('f').clear(); }
const file = k => FILES[k] || (/^(https?:|data:)/.test(k || '') || /^[\w\-./]+\.(jpe?g|png|webp|gif|svg|pdf)$/i.test(k || '') ? k : '');
const link = (u, t, cls = 'btn sm ghost') => u ? `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : '';
const empty = m => `<p class="muted">${m}</p>`;

/* ====== RENDER ====== */
const NAV = ['Home','About','Skills','Projects','Profiles:Coding Profiles','Education','Achievements','Experience','Contact'];
function render() {
  const p = D.profile;
  document.title = `${p.name} | Portfolio`;
  $('#logo').textContent = p.name.split(' ')[0] || 'Portfolio';
  $('#links').innerHTML = NAV.map(n => { const [id, l] = n.includes(':') ? n.split(':') : [n.toLowerCase(), n]; return `<a href="#${id}">${l}</a>`; }).join('');
  $('#hName').textContent = p.name; $('#hTitle').textContent = p.title; $('#hTag').textContent = p.tagline;
  $('#photo').src = file(p.photo) || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='300' height='300' fill='%230e1428'/%3E%3Ctext x='150' y='160' fill='%2393a0c8' font-size='16' text-anchor='middle' font-family='sans-serif'%3EProfile photo%3C/text%3E%3C/svg%3E";
  $('#socials').innerHTML = [['GitHub', p.github], ['LinkedIn', p.linkedin], ['LeetCode', p.leetcode], ['Codolio', p.codolio]].map(([t, u]) => u ? link(u, t) : '').join('') || empty('Add your profile links in Edit Portfolio.');
  $('#aboutText').textContent = p.about;
  const cats = [...new Set(D.skills.map(s => s.cat))];
  $('#skillsGrid').innerHTML = cats.length ? cats.map(c => `<div class="card"><h3>${esc(c)}</h3>${D.skills.filter(s => s.cat === c).map(s => `<span class="tag">${esc(s.name)}${s.level ? ' · ' + esc(s.level) : ''}</span>`).join('')}</div>`).join('') : empty('No skills yet.');
  $('#projGrid').innerHTML = D.projects.length ? D.projects.map(x => `<div class="card">${file(x.image) ? `<img class="th" src="${esc(file(x.image))}" alt="">` : ''}<span class="st">${esc(x.status)}</span><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p><p>${(x.tech || '').split(',').filter(Boolean).map(t => `<span class="tag">${esc(t.trim())}</span>`).join('')}</p><div class="row">${link(x.repo, 'GitHub')}${link(x.demo, 'Live demo')}<button class="btn sm" data-detail="${esc(x.id)}">View details</button></div></div>`).join('') : empty('No projects yet.');
  renderProfiles();
  const tl = (arr, f) => arr.length ? arr.map(f).join('') : empty('Nothing added yet.');
  $('#eduList').innerHTML = tl(D.education, e => `<div class="card"><h3>${esc(e.school)}</h3><p>${esc(e.degree)} ${e.field ? '· ' + esc(e.field) : ''}</p>${e.start || e.end ? `<p class="muted">${esc([e.start, e.end].filter(Boolean).join(' – '))}</p>` : ''}<p>${esc(e.notes)}</p></div>`);
  $('#expList').innerHTML = tl(D.experience, e => `<div class="card"><h3>${esc(e.role)} · ${esc(e.org)}</h3><p class="muted">${esc([e.start, e.end].filter(Boolean).join(' – '))}</p><p>${esc(e.desc)}</p>${(e.skills || '').split(',').filter(Boolean).map(t => `<span class="tag">${esc(t.trim())}</span>`).join('')}<div class="row">${link(e.url, 'Link')}</div></div>`);
  const ach = [...D.certs.map(c => `<div class="card">${file(c.image) ? `<img class="th" src="${esc(file(c.image))}" alt="">` : ''}<span class="st">Certification</span><h3>${esc(c.title)}</h3><p class="muted">${esc(c.org)} · ${esc(c.date)}</p>${c.credId ? `<p class="muted">Credential ID: ${esc(c.credId)}</p>` : ''}${link(c.url, 'Verify')}</div>`),
    ...D.achievements.map(a => `<div class="card"><span class="st">${esc(a.type)}</span><h3>${esc(a.title)}</h3><p class="muted">${esc(a.date)}</p><details><summary>Details</summary><p>${esc(a.desc)}</p></details></div>`)];
  $('#achList').innerHTML = ach.length ? ach.join('') : empty('Nothing added yet.');
  const rf = file(p.resume);
  $('#resumeBox').innerHTML = rf ? `<iframe src="${esc(rf)}" style="width:100%;height:480px;border:0;border-radius:10px" title="Resume preview"></iframe><div class="row"><a class="btn" href="${esc(rf)}" download="Resume.pdf">Download Resume</a><a class="btn ghost" href="${esc(rf)}" target="_blank" rel="noopener">View Resume</a></div>` : empty('No resume uploaded yet. Open Edit Portfolio → Profile to upload a PDF.');
  $('#navResume').href = rf || '#resume';
  $('#contactInfo').innerHTML = `<h3>Get in touch</h3><p>${p.email ? esc(p.email) + '</p><button class="btn sm" id="copyMail">Copy Email</button>' : 'Add your email in the dashboard.</p>'}<div class="row">${[['GitHub', p.github], ['LinkedIn', p.linkedin], ['LeetCode', p.leetcode], ['Codolio', p.codolio]].map(([t, u]) => link(u, t)).join('')}</div>`;
  $('#fName').textContent = p.name; $('#yr').textContent = new Date().getFullYear();
  observe(); spy();
}
const ring = (v, max, label, c) => { const ok = v !== '' && !isNaN(v); return `<div style="text-align:center"><div class="ring" style="--c:${c};--p:${ok && +max ? Math.min(100, v / max * 100) : 0}"><i>${ok ? v : 'n/a'}</i></div><div class="muted">${label}</div></div>`; };
function renderProfiles() {
  const p = D.profile, num = v => v !== '' && !isNaN(v);
  const gh = GH ? `<div class="row"><span class="tag">${GH.u.public_repos} repos</span><span class="tag">${GH.u.followers} followers</span><span class="tag">${GH.u.following} following</span></div>` + GH.r.slice(0, 5).map(r => `<p><a href="${esc(r.html_url)}" target="_blank" rel="noopener">${esc(r.name)}</a> <span class="muted">${esc(r.language || '')} ★${r.stargazers_count} ⑂${r.forks_count}</span><br><span class="muted">${esc(r.description || '')}</span></p>`).join('') : `<p class="muted">${p.autoGithub === 'yes' && p.githubUser ? (ghErr || 'Loading…') : 'Live data off or no username set.'}</p>`;
  $('#profGrid').innerHTML = `
  <div class="card"><h3>GitHub</h3><p class="muted">${esc(p.githubUser)}</p>${GH ? `<img src="${esc(GH.u.avatar_url)}" width="56" height="56" style="border-radius:50%" alt="">` : ''}${gh}${link(p.github, 'View GitHub Profile')}</div>
  <div class="card"><h3>LeetCode</h3><p class="muted">${esc(p.leetUser)} · manually entered</p><div class="row">${ring(p.leetEasy, p.leetTotal, 'Easy', '#22c55e')}${ring(p.leetMedium, p.leetTotal, 'Medium', '#f59e0b')}${ring(p.leetHard, p.leetTotal, 'Hard', '#ef4444')}</div><p>Total: ${p.leetTotal || 'n/a'} · Acceptance: ${p.leetAcceptance || 'n/a'} · Rating: ${p.leetRating || 'n/a'} · Rank: ${p.leetRank || 'n/a'}</p>${link(p.leetcode, 'View LeetCode Profile')}</div>
  <div class="card"><h3>Codolio</h3><p class="muted">${esc(p.codolioUser)} · manually entered</p><p>Total solved: ${p.codTotal || 'n/a'}</p><p>DSA progress: ${esc(p.codDsa) || 'n/a'}</p><p>Platforms: ${esc(p.codPlatforms) || 'n/a'}</p><p>${esc(p.codAchievements)}</p>${link(p.codolio, 'View Codolio Profile')}</div>
  <div class="card"><h3>LinkedIn</h3><p>${esc(p.linkedinHeadline) || '<span class="muted">Add a headline</span>'}</p><p class="muted">${esc(p.linkedinIntro)}</p>${link(p.linkedin, 'Connect on LinkedIn', 'btn sm')}</div>`;
  const rep = GH ? GH.u.public_repos : null;
  $('#statsBar').innerHTML = [['GitHub repos', rep ?? 'n/a'], ['LeetCode solved', num(p.leetTotal) ? p.leetTotal : 'n/a'], ['Codolio solved', num(p.codTotal) ? p.codTotal : 'n/a']].map(([l, v]) => `<div class="card"><b>${v}</b>${l}</div>`).join('') + '<p class="muted" style="grid-column:1/-1">Platform totals are shown separately because the same problem may be counted on more than one platform.</p>';
}
async function fetchGH(force) {
  const p = D.profile; GH = null; ghErr = '';
  if (p.autoGithub !== 'yes' || !p.githubUser) return renderProfiles();
  const ck = 'gh-cache'; try { const c = JSON.parse(sessionStorage.getItem(ck)); if (!force && c && c.n === p.githubUser) { GH = c.d; return renderProfiles(); } } catch (e) {}
  renderProfiles();
  try {
    const [u, r] = await Promise.all([fetch(`https://api.github.com/users/${encodeURIComponent(p.githubUser)}`), fetch(`https://api.github.com/users/${encodeURIComponent(p.githubUser)}/repos?sort=updated&per_page=6`)]);
    if (!u.ok || !r.ok) throw new Error(u.status === 403 ? 'GitHub rate limit reached. Try again later.' : `GitHub returned ${u.status}. Check the username.`);
    GH = { u: await u.json(), r: await r.json() }; sessionStorage.setItem(ck, JSON.stringify({ n: p.githubUser, d: GH }));
  } catch (e) { ghErr = e.message.startsWith('GitHub') ? e.message : 'Could not reach GitHub. Showing manual info only.'; }
  renderProfiles();
}

/* ====== UI BEHAVIOUR ====== */
function observe() { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .08 }); document.querySelectorAll('section:not(.hero) h2,.card').forEach(el => { el.classList.add('reveal'); io.observe(el); }); }
function spy() { const links = [...document.querySelectorAll('#links a')], secs = links.map(a => $(a.getAttribute('href')));
  const on = () => { let cur = 0; secs.forEach((s, i) => s && s.getBoundingClientRect().top < 140 && (cur = i)); links.forEach((a, i) => a.classList.toggle('on', i === cur)); $('#top').style.display = scrollY > 500 ? 'block' : 'none'; };
  onscroll = on; on(); }
document.addEventListener('click', e => {
  const t = e.target;
  if (t.id === 'burger') $('#links').classList.toggle('open');
  if (t.closest('#links a')) $('#links').classList.remove('open');
  if (t.id === 'theme') { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'light' ? 'dark' : 'light'; localStorage.setItem('theme', d.dataset.theme); }
  if (t.id === 'top') scrollTo({ top: 0 });
  if (t.id === 'refresh') fetchGH(true);
  if (t.id === 'copyMail') navigator.clipboard.writeText(D.profile.email).then(() => toast('Email copied'), () => toast('Copy failed'));
  if (t.dataset.detail) { const x = D.projects.find(p => p.id === t.dataset.detail); $('#dlg').innerHTML = `<h3>${esc(x.title)}</h3><p class="st">${esc(x.status)}</p><p>${esc(x.desc)}</p><h4>Problem</h4><p>${esc(x.problem)}</p><h4>Solution</h4><p>${esc(x.solution)}</p><p>${esc(x.tech)}</p><div class="row"><button class="btn" data-close>Close</button></div>`; $('#dlg').showModal(); }
  if (t.dataset.close !== undefined) $('#dlg').close();
});
$('#editBtn').onclick = () => { const k = prompt('Enter admin passphrase (client-side gate only):'); if (k === ADMIN_PASSPHRASE) admin(); else if (k !== null) toast('Incorrect passphrase'); };
$('#form').onsubmit = async e => {
  e.preventDefault(); const ep = D.profile.formEndpoint, m = $('#formMsg');
  if (!ep) { m.textContent = 'Contact form is not connected yet. Add a Formspree endpoint in Edit Portfolio → Profile.'; return; }
  m.textContent = 'Sending…';
  try { const r = await fetch(ep, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(e.target) }); if (!r.ok) throw 0; m.textContent = 'Message sent.'; e.target.reset(); }
  catch (x) { m.textContent = 'Message failed to send. Please email me directly.'; }
};

/* ====== ADMIN DASHBOARD ====== */
const T = (k, l, t = 'text', o) => ({ k, l, t, o });
const SCHEMA = {
  profile: [T('name','Full name'),T('title','Professional title'),T('tagline','Tagline'),T('about','About me','area'),T('photo','Profile photo','image'),T('email','Email'),T('github','GitHub URL'),T('githubUser','GitHub username'),T('autoGithub','Fetch GitHub automatically','select',['yes','no']),T('linkedin','LinkedIn URL'),T('linkedinHeadline','LinkedIn headline'),T('linkedinIntro','LinkedIn intro'),T('leetcode','LeetCode URL'),T('leetUser','LeetCode username'),T('leetTotal','LeetCode total'),T('leetEasy','Easy'),T('leetMedium','Medium'),T('leetHard','Hard'),T('leetAcceptance','Acceptance rate'),T('leetRating','Contest rating'),T('leetRank','Global rank'),T('codolio','Codolio URL'),T('codolioUser','Codolio username'),T('codTotal','Codolio total solved'),T('codDsa','DSA progress'),T('codPlatforms','Platform breakdown'),T('codAchievements','Codolio achievements'),T('resume','Resume (PDF)','pdf'),T('formEndpoint','Contact form endpoint (Formspree URL)')],
  skills: [T('cat','Category'),T('name','Skill'),T('level','Level (optional)')],
  projects: [T('title','Title'),T('status','Status','select',['In Progress','Completed','Planned']),T('image','Thumbnail','image'),T('desc','Description','area'),T('problem','Problem','area'),T('solution','Solution','area'),T('tech','Technologies (comma separated)'),T('repo','GitHub repo URL'),T('demo','Live demo URL')],
  education: [T('school','Institution'),T('degree','Degree'),T('field','Specialization'),T('start','Start'),T('end','End'),T('notes','Achievements','area')],
  certs: [T('title','Certificate title'),T('org','Issuer'),T('date','Issue date'),T('credId','Credential ID'),T('image','Certificate image','image'),T('url','Verification URL')],
  achievements: [T('title','Title'),T('type','Type (Hackathon, Award…)'),T('date','Date'),T('desc','Details','area')],
  experience: [T('role','Role'),T('org','Organization'),T('start','Start'),T('end','End'),T('desc','Description','area'),T('skills','Skills gained'),T('url','Link')]
};
const LABEL = { profile: 'Profile & links', skills: 'Skills', projects: 'Projects', education: 'Education', certs: 'Certificates', achievements: 'Achievements', experience: 'Experience', data: 'Backup' };
function field(f, v) {
  const id = `f_${f.k}`;
  if (f.t === 'area') return `<label>${f.l}<textarea id="${id}" rows="4">${esc(v)}</textarea></label>`;
  if (f.t === 'select') return `<label>${f.l}<select id="${id}">${f.o.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  if (f.t === 'image' || f.t === 'pdf') return `<label>${f.l} ${v ? '(uploaded)' : ''}<input id="${id}" type="file" accept="${f.t === 'pdf' ? 'application/pdf' : 'image/*'}"></label>`;
  return `<label>${f.l}<input id="${id}" value="${esc(v)}"></label>`;
}
async function readForm(sch, obj) {
  for (const f of sch) { const el = $('#f_' + f.k); if (!el) continue;
    if (f.t === 'image' || f.t === 'pdf') { const fl = el.files[0]; if (fl) { if (fl.size > 8e6) { toast(`${f.l}: file over 8 MB, skipped`); continue; } const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(fl); }); const k = 'f-' + crypto.randomUUID(); await idbPut(k, data); FILES[k] = data; obj[f.k] = k; } }
    else obj[f.k] = el.value.trim(); }
}
async function admin(tab = 'profile', editing) {
  const dlg = $('#dlg'); const tabs = `<h3>Edit Portfolio</h3><div class="tabs">${Object.keys(LABEL).map(k => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${LABEL[k]}</button>`).join('')}</div><div id="pane"></div><div class="row"><button class="btn ghost" data-close>Close</button></div>`;
  dlg.innerHTML = tabs; if (!dlg.open) dlg.showModal();
  dlg.querySelectorAll('[data-t]').forEach(b => b.onclick = () => admin(b.dataset.t));
  const pane = $('#pane');
  if (tab === 'profile' || editing) {
    const isP = tab === 'profile', obj = isP ? D.profile : editing === 'new' ? {} : D[tab].find(i => i.id === editing), sch = SCHEMA[tab];
    pane.innerHTML = sch.map(f => field(f, obj[f.k] ?? '')).join('') + `<div class="row"><button class="btn" id="sv">Save changes</button>${isP ? '' : '<button class="btn ghost" id="cn">Cancel</button>'}</div>`;
    $('#sv').onclick = async () => { await readForm(sch, obj); if (!isP && editing === 'new') { obj.id = crypto.randomUUID(); D[tab].push(obj); } save(); render(); fetchGH(); toast('Saved'); admin(tab); };
    if ($('#cn')) $('#cn').onclick = () => admin(tab);
  } else if (tab === 'data') {
    pane.innerHTML = `<div class="row"><button class="btn" id="ex">Export JSON</button><label class="btn ghost">Import JSON<input id="im" type="file" accept=".json" hidden></label><button class="btn ghost" id="rs">Restore defaults</button></div><p class="muted">Data lives in this browser only. Exports include uploaded images and PDFs. Export regularly as a backup.</p>`;
    $('#ex').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ data: D, files: FILES })], { type: 'application/json' })); a.download = 'portfolio-backup.json'; a.click(); };
    $('#im').onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (!j.data) throw 0; D = { ...structuredClone(DEFAULTS), ...j.data }; FILES = j.files || {}; await idbClear(); for (const k in FILES) await idbPut(k, FILES[k]); save(); render(); fetchGH(); toast('Imported'); } catch (x) { toast('Invalid backup file'); } };
    $('#rs').onclick = async () => { if (confirm('Restore default content? This deletes your edits.')) { D = structuredClone(DEFAULTS); FILES = {}; await idbClear(); save(); render(); fetchGH(); toast('Defaults restored'); } };
  } else {
    const nm = i => i.title || i.name || i.school || i.role || '(untitled)';
    pane.innerHTML = `<div class="row"><button class="btn sm" id="add">Add ${LABEL[tab].toLowerCase()}</button></div>` + (D[tab].length ? D[tab].map(i => `<div class="item"><span>${esc(nm(i))}${i.cat ? ` <span class="muted">· ${esc(i.cat)}</span>` : ''}</span><span><button class="btn sm ghost" data-e="${i.id}">Edit</button> <button class="btn sm ghost" data-d="${i.id}">Delete</button></span></div>`).join('') : empty('Nothing here yet.'));
    $('#add').onclick = () => admin(tab, 'new');
    pane.querySelectorAll('[data-e]').forEach(b => b.onclick = () => admin(tab, b.dataset.e));
    pane.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (confirm('Delete this entry?')) { D[tab] = D[tab].filter(i => i.id !== b.dataset.d); save(); render(); admin(tab); } });
  }
}

/* ====== INIT ====== */
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark';
idbAll().then(f => { FILES = f; render(); fetchGH(); });
render();
