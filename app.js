/* Da Idea a Pagina - logica principale */
(function () {
  'use strict';

  // ---------- Stato ----------
  const state = {
    currentUser: null, // email
    lastPlan: null,
    lastPageHtml: null,
    lastIdea: ''
  };

  // ---------- Utility ----------
  function $(id) { return document.getElementById(id); }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setStatus(msg, isError) {
    const el = $('statusMsg');
    el.textContent = msg || '';
    el.style.color = isError ? '#dc2626' : '';
  }

  function bcrypt() {
    if (window.dcodeIO && window.dcodeIO.bcrypt) return window.dcodeIO.bcrypt;
    if (window.bcrypt) return window.bcrypt;
    return null;
  }

  // ---------- Account / storage ----------
  const USERS_KEY = 'daidea_users';
  const SESSION_KEY = 'daidea_session';

  function loadUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function projectsKey(email) { return 'daidea_projects_' + email; }
  function loadProjects(email) {
    try { return JSON.parse(localStorage.getItem(projectsKey(email)) || '[]'); }
    catch (e) { return []; }
  }
  function saveProjects(email, projects) {
    localStorage.setItem(projectsKey(email), JSON.stringify(projects));
  }

  function setSession(email) {
    state.currentUser = email;
    if (email) localStorage.setItem(SESSION_KEY, email);
    else localStorage.removeItem(SESSION_KEY);
    updateAuthUI();
    renderProjects();
  }

  function restoreSession() {
    const email = localStorage.getItem(SESSION_KEY);
    if (email) {
      const users = loadUsers();
      if (users.some(u => u.email === email)) setSession(email);
      else localStorage.removeItem(SESSION_KEY);
    }
  }

  // ---------- Generazione ----------
  function normalizeIdea(raw) {
    return String(raw || '').trim().replace(/\s+/g, ' ');
  }

  function makeTitle(idea) {
    let t = idea.trim();
    // prendi la prima frase/clausola
    const m = t.match(/^[^.?!]+/);
    if (m) t = m[0];
    t = t.replace(/[,;:]+$/, '').trim();
    if (t.length > 70) t = t.slice(0, 67).trim() + '…';
    if (!t) t = 'La mia idea';
    // maiuscola iniziale
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return t;
  }

  function makeSubtitle(idea) {
    return 'Un progetto nato dall\'idea: "' + idea + '".';
  }

  function generatePlan(idea) {
    const title = makeTitle(idea);
    return [
      {
        title: '1. Analisi dell\'idea',
        text: 'Definisci il problema che "' + idea + '" risolve, chi è l\'utente e qual è il risultato atteso. Raccogli 3-5 requisiti principali.'
      },
      {
        title: '2. Progettazione',
        text: 'Disegna la struttura della pagina: titolo, sezioni, contenuti e stile. Scegli colori e tipografia coerenti con "' + title + '".'
      },
      {
        title: '3. Sviluppo',
        text: 'Realizza la pagina web (HTML, CSS, JavaScript) responsive, adatta a telefono e computer. Inserisci i testi già pronti generati.'
      },
      {
        title: '4. Test',
        text: 'Verifica su telefono e computer: leggibilità, navigazione, tempi di caricamento e accessibilità di base.'
      },
      {
        title: '5. Pubblicazione',
        text: 'Pubblica il sito (es. GitHub Pages) e condividi il link. Raccogli feedback e migliora.'
      }
    ];
  }

  function generateFeatures(idea) {
    const base = [
      'Presenta in modo chiaro l\'idea: ' + idea + '.',
      'Organizza i contenuti in sezioni leggibili su telefono e computer.',
      'Offre un testo già scritto, pronto da personalizzare.',
      'Permette di scaricare la pagina come file HTML pronto all\'uso.'
    ];
    return base;
  }

  function generatePageHtml(idea) {
    const title = makeTitle(idea);
    const subtitle = makeSubtitle(idea);
    const features = generateFeatures(idea);
    const featureItems = features.map(f => '<li>' + escapeHtml(f) + '</li>').join('\n');
    const steps = generatePlan(idea).map((p, i) => '<li><strong>' + escapeHtml(p.title) + '</strong><br>' + escapeHtml(p.text) + '</li>').join('\n');

    return `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    :root { --p:#2563eb; --t:#1f2937; --m:#6b7280; --b:#e5e7eb; --bg:#f5f7fb; }
    * { box-sizing: border-box; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; background:var(--bg); color:var(--t); line-height:1.6; }
    header { background:#fff; border-bottom:1px solid var(--b); padding:24px 20px; text-align:center; }
    header h1 { margin:0 0 8px; color:var(--p); }
    header p { margin:0; color:var(--m); }
    main { max-width:900px; margin:0 auto; padding:24px 16px 60px; }
    section { background:#fff; border:1px solid var(--b); border-radius:12px; padding:18px; margin:16px 0; box-shadow:0 4px 16px rgba(0,0,0,.06); }
    h2 { color:var(--p); margin-top:0; }
    ul, ol { padding-left:20px; }
    li { margin:6px 0; }
    .cta { display:inline-block; background:var(--p); color:#fff; padding:10px 16px; border-radius:8px; text-decoration:none; }
    footer { text-align:center; color:var(--m); font-size:.85rem; padding:20px; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(subtitle)}</p>
  </header>
  <main>
    <section>
      <h2>Introduzione</h2>
      <p>Questa pagina presenta il progetto "${escapeHtml(title)}", nato dall'idea: ${escapeHtml(idea)}. L'obiettivo è rendere l'idea chiara, accessibile e pronta all'uso.</p>
    </section>
    <section>
      <h2>Cosa fa</h2>
      <ul>
${featureItems}
      </ul>
    </section>
    <section>
      <h2>Come funziona</h2>
      <ol>
${steps}
      </ol>
    </section>
    <section>
      <h2>Vantaggi</h2>
      <p>Semplice, veloce e adatto a telefono e computer. Il testo è già scritto e pronto da personalizzare secondo le tue esigenze.</p>
    </section>
    <section>
      <h2>Contatti</h2>
      <p>Hai domande o suggerimenti? Scrivi a <a href="mailto:info@example.com">info@example.com</a>.</p>
      <a class="cta" href="#">Inizia ora</a>
    </section>
  </main>
  <footer>
    <p>Pagina generata con DaIdeaAPagina.</p>
  </footer>
</body>
</html>`;
  }

  function renderPlan(plan) {
    const ol = $('planList');
    ol.innerHTML = '';
    plan.forEach(p => {
      const li = document.createElement('li');
      li.innerHTML = '<strong>' + escapeHtml(p.title) + '</strong>' + escapeHtml(p.text);
      ol.appendChild(li);
    });
  }

  function renderPreview(html) {
    const el = $('preview');
    // sandboxed preview via iframe srcdoc
    const iframe = document.createElement('iframe');
    iframe.style.width = '100%';
    iframe.style.height = '420px';
    iframe.style.border = '0';
    iframe.setAttribute('sandbox', 'allow-same-origin');
    iframe.srcdoc = html;
    el.innerHTML = '';
    el.appendChild(iframe);
  }

  // ---------- Azioni principali ----------
  function generate() {
    const idea = normalizeIdea($('ideaInput').value);
    if (!idea) {
      setStatus('Scrivi prima la tua idea.', true);
      return;
    }
    state.lastIdea = idea;
    const plan = generatePlan(idea);
    const pageHtml = generatePageHtml(idea);
    state.lastPlan = plan;
    state.lastPageHtml = pageHtml;
    renderPlan(plan);
    renderPreview(pageHtml);
    setStatus('Piano e pagina generati. Puoi scaricare l\'HTML o salvare il progetto.');
  }

  function clearAll() {
    $('ideaInput').value = '';
    $('planList').innerHTML = '';
    $('preview').innerHTML = '';
    state.lastPlan = null;
    state.lastPageHtml = null;
    state.lastIdea = '';
    setStatus('');
  }

  function copyPlan() {
    if (!state.lastPlan) { setStatus('Genera prima un piano.', true); return; }
    const text = state.lastPlan.map(p => p.title + '\n' + p.text).join('\n\n');
    navigator.clipboard.writeText(text).then(() => setStatus('Piano copiato negli appunti.')).catch(() => setStatus('Impossibile copiare.', true));
  }

  function downloadPage() {
    if (!state.lastPageHtml) { setStatus('Genera prima una pagina.', true); return; }
    const blob = new Blob([state.lastPageHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pagina.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus('File HTML scaricato.');
  }

  // ---------- Progetti salvati ----------
  function saveProject() {
    if (!state.currentUser) { openAuth('login'); setStatus('Accedi per salvare i progetti.', true); return; }
    if (!state.lastPageHtml) { setStatus('Genera prima una pagina.', true); return; }
    const projects = loadProjects(state.currentUser);
    const proj = {
      id: 'p_' + Date.now(),
      idea: state.lastIdea,
      title: makeTitle(state.lastIdea),
      plan: state.lastPlan,
      pageHtml: state.lastPageHtml,
      createdAt: new Date().toISOString()
    };
    projects.unshift(proj);
    saveProjects(state.currentUser, projects);
    renderProjects();
    setStatus('Progetto salvato.');
  }

  function renderProjects() {
    const card = $('projectsCard');
    const list = $('projectsList');
    list.innerHTML = '';
    if (!state.currentUser) { card.hidden = true; return; }
    card.hidden = false;
    const projects = loadProjects(state.currentUser);
    if (projects.length === 0) {
      list.innerHTML = '<li>Nessun progetto salvato.</li>';
      return;
    }
    projects.forEach(p => {
      const li = document.createElement('li');
      const date = new Date(p.createdAt).toLocaleDateString('it-IT');
      li.innerHTML = `
        <div>
          <span class="proj-title">${escapeHtml(p.title)}</span>
          <div class="proj-date">${date}</div>
        </div>
        <div class="card-actions">
          <button class="btn btn-small" data-action="load" data-id="${p.id}">Apri</button>
          <button class="btn btn-small" data-action="delete" data-id="${p.id}">Elimina</button>
        </div>`;
      list.appendChild(li);
    });
  }

  function loadProject(id) {
    if (!state.currentUser) return;
    const projects = loadProjects(state.currentUser);
    const p = projects.find(x => x.id === id);
    if (!p) return;
    $('ideaInput').value = p.idea;
    state.lastIdea = p.idea;
    state.lastPlan = p.plan;
    state.lastPageHtml = p.pageHtml;
    renderPlan(p.plan);
    renderPreview(p.pageHtml);
    setStatus('Progetto aperto.');
  }

  function deleteProject(id) {
    if (!state.currentUser) return;
    let projects = loadProjects(state.currentUser);
    projects = projects.filter(x => x.id !== id);
    saveProjects(state.currentUser, projects);
    renderProjects();
    setStatus('Progetto eliminato.');
  }

  // ---------- Auth UI ----------
  let authMode = 'login'; // 'login' | 'register'

  function updateAuthUI() {
    const nav = $('authNav');
    if (state.currentUser) {
      nav.innerHTML = `
        <span class="user-email">${escapeHtml(state.currentUser)}</span>
        <button id="btnLogout" class="btn btn-ghost">Esci</button>`;
      $('btnLogout').addEventListener('click', logout);
    } else {
      nav.innerHTML = `
        <button id="btnShowLogin" class="btn btn-ghost">Accedi</button>
        <button id="btnShowRegister" class="btn btn-ghost">Registrati</button>`;
      $('btnShowLogin').addEventListener('click', () => openAuth('login'));
      $('btnShowRegister').addEventListener('click', () => openAuth('register'));
    }
  }

  function openAuth(mode) {
    authMode = mode;
    $('modalTitle').textContent = mode === 'login' ? 'Accedi' : 'Registrati';
    $('authSubmit').textContent = mode === 'login' ? 'Accedi' : 'Registrati';
    const sw = $('switchToRegister');
    if (mode === 'login') {
      sw.textContent = 'Registrati';
      sw.parentElement.innerHTML = 'Non hai un account? <a href="#" id="switchToRegister">Registrati</a>';
    } else {
      sw.parentElement.innerHTML = 'Hai già un account? <a href="#" id="switchToRegister">Accedi</a>';
    }
    $('switchToRegister').addEventListener('click', (e) => {
      e.preventDefault();
      openAuth(mode === 'login' ? 'register' : 'login');
    });
    $('authMsg').textContent = '';
    $('authModal').hidden = false;
  }

  function closeAuth() {
    $('authModal').hidden = true;
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const email = $('authEmail').value.trim().toLowerCase();
    const password = $('authPassword').value;
    const bc = bcrypt();
    if (!bc) {
      $('authMsg').textContent = 'Libreria di sicurezza non caricata. Riprova.';
      $('authMsg').style.color = '#dc2626';
      return;
    }
    const msg = $('authMsg');
    msg.style.color = '#dc2626';

    if (authMode === 'register') {
      if (password.length < 6) { msg.textContent = 'Password di almeno 6 caratteri.'; return; }
      const users = loadUsers();
      if (users.some(u => u.email === email)) { msg.textContent = 'Email già registrata.'; return; }
      // hash con salt (bcrypt gestisce il salt internamente)
      const hash = await new Promise((resolve, reject) => {
        bc.hash(password, 10, (err, h) => err ? reject(err) : resolve(h));
      });
      users.push({ email, passwordHash: hash, createdAt: new Date().toISOString() });
      saveUsers(users);
      msg.style.color = '#16a34a';
      msg.textContent = 'Registrazione completata. Accesso in corso…';
      setTimeout(() => { closeAuth(); setSession(email); }, 600);
    } else {
      const users = loadUsers();
      const user = users.find(u => u.email === email);
      if (!user) { msg.textContent = 'Utente non trovato.'; return; }
      const ok = await new Promise((resolve) => {
        bc.compare(password, user.passwordHash, (err, same) => resolve(!err && same));
      });
      if (!ok) { msg.textContent = 'Password errata.'; return; }
      msg.style.color = '#16a34a';
      msg.textContent = 'Accesso riuscito.';
      setTimeout(() => { closeAuth(); setSession(email); }, 400);
    }
  }

  function logout() {
    setSession(null);
    setStatus('Sei uscito dall\'account.');
  }

  // ---------- Eventi ----------
  function bindEvents() {
    $('btnGenerate').addEventListener('click', generate);
    $('btnClear').addEventListener('click', clearAll);
    $('btnCopyPlan').addEventListener('click', copyPlan);
    $('btnDownload').addEventListener('click', downloadPage);
    $('btnSaveProject').addEventListener('click', saveProject);
    $('btnCloseModal').addEventListener('click', closeAuth);
    $('authForm').addEventListener('submit', handleAuthSubmit);
    $('authModal').addEventListener('click', (e) => { if (e.target === $('authModal')) closeAuth(); });

    $('projectsList').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const action = btn.getAttribute('data-action');
      if (action === 'load') loadProject(id);
      if (action === 'delete') deleteProject(id);
    });
  }

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    restoreSession();
    bindEvents();
    updateAuthUI();
  });
})();
