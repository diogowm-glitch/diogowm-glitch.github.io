// Hypērétēs — portão de acesso da versão comercial (login + assinatura) e ponte para o banco de dados e o Doulos.
(function () {
  const CFG = window.HYP_CFG || {};
  const ok = CFG.firebase && CFG.firebase.apiKey && !/COLE/.test(CFG.firebase.apiKey);
  let pronto, prontoRes; pronto = new Promise(r => prontoRes = r);
  let fbUser = null, fs = null;

  // ---------- ponte: o app chama claude.use('db' | 'user' | 'sample') ----------
  const colecao = path => {
    const c = fs.collection(path);
    return {
      doc: id => ({ set: v => c.doc(id).set(v), delete: () => c.doc(id).delete() }),
      get: async () => { const q = await c.get({ source: 'server' }); return { metadata: { fromCache: false }, docs: q.docs.map(d => ({ id: d.id, data: () => d.data() })) }; }
    };
  };
  async function sample(input, opts = {}) {
    const msgs = typeof input === 'string' ? [{ role: 'user', content: input }] : input;
    const token = await fbUser.getIdToken();
    const r = await fetch(CFG.servidor.replace(/\/$/, '') + '/doulos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ messages: msgs }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: r.status === 429 ? 'limit' : 'erro', message: j.erro || 'O Doulos não respondeu.' };
    if (opts.onText) opts.onText({ text: j.text, delta: j.text });
    window.HYP_RESTANTE = j.restante;
    return { text: j.text, truncated: false };
  }
  sample.json = async (input, opts) => {
    const r = await sample(input + '\n\nResponda somente com o JSON, sem texto antes ou depois.', opts);
    const m = r.text.match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null;
  };
  window.claude = {
    use: async name => {
      await pronto;
      if (name === 'db') return { collection: colecao };
      if (name === 'user') return { id: async () => fbUser.uid };
      if (name === 'sample') return CFG.servidor && !/SEU-USUARIO/.test(CFG.servidor) ? sample : null;
      return null;
    }
  };

  // ---------- tela de acesso ----------
  const css = `#gate{position:fixed;inset:0;z-index:200;background:var(--bg);overflow:auto;display:grid;place-items:center;padding:24px}
#gate .gb{width:min(420px,100%)}#gate h1{font:600 40px/1.05 Fraunces,Georgia,serif;color:var(--wine);margin:0}#gate .gr{color:var(--soft);margin:4px 0 22px}
#gate form{display:grid;gap:10px}#gate label{font-weight:600;font-size:14px}#gate .msg{font-size:14px;padding:10px 12px;border-radius:10px;background:var(--panel)}
#gate .msg.err{background:#f6d9cf;color:#5a2e22}#gate .lk{background:none;border:0;color:var(--blue);text-decoration:underline;padding:6px 0;font-size:14px}
#gate .row{display:flex;gap:8px;flex-wrap:wrap}#gate .row .btn{flex:1;justify-content:center}`;
  function tela(html) {
    let g = document.getElementById('gate');
    if (!g) { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); g = document.createElement('div'); g.id = 'gate'; document.body.appendChild(g); }
    g.innerHTML = `<div class="gb"><h1>Hypērétēs</h1><p class="gr">ὑπηρέτης · estudo bíblico e sermões</p>${html}</div>`;
    return g;
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const traduz = e => ({ 'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'Senha incorreta.', 'auth/user-not-found': 'Não há conta com este e-mail.', 'auth/email-already-in-use': 'Já existe uma conta com este e-mail. Toque em Entrar.', 'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.', 'auth/invalid-email': 'E-mail inválido.', 'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos.', 'auth/network-request-failed': 'Sem internet. Confira a conexão.' }[e && e.code] || 'Não foi possível concluir. Tente de novo.');

  function telaLogin(modo = 'entrar', aviso = '') {
    const g = tela(`${aviso ? `<p class="msg">${aviso}</p>` : ''}
      <form id="gf">${modo === 'criar' ? '<label for="gn">Seu nome</label><input id="gn" type="text" autocomplete="name" maxlength="60" placeholder="como você quer ser chamado">' : ''}<label for="ge">E-mail</label><input id="ge" type="email" autocomplete="email" required placeholder="o mesmo e-mail da compra">
      <label for="gs">Senha</label><input id="gs" type="password" autocomplete="${modo === 'criar' ? 'new-password' : 'current-password'}" required minlength="6">
      <p class="msg err" id="gx" hidden></p>
      ${modo === 'criar' ? '<p class="small muted" style="margin:6px 0 10px">Ao criar a conta, você concorda com os <a href="../termos/" target="_blank" rel="noopener">Termos de uso</a> e a <a href="../privacidade/" target="_blank" rel="noopener">Política de privacidade</a>.</p>' : ''}<button class="btn pri" type="submit">${modo === 'criar' ? 'Criar minha conta' : 'Entrar'}</button></form>
      <div class="row" style="margin-top:8px"><button class="lk" id="gm">${modo === 'criar' ? 'Já tenho conta: entrar' : 'Primeiro acesso: criar conta'}</button><button class="lk" id="gp">Esqueci a senha</button></div>
      <p class="small muted" style="margin-top:18px">Ainda não é assinante? Assine: <a href="${esc(CFG.checkout)}" target="_blank" rel="noopener">mensal R$ 30</a> ou <a href="${esc(CFG.checkoutAnual||CFG.checkout)}" target="_blank" rel="noopener">anual R$ 300</a> · <a href="${esc(CFG.suporte)}" target="_blank" rel="noopener">Suporte</a></p>`);
    const err = m => { const x = g.querySelector('#gx'); x.textContent = m; x.hidden = false; };
    g.querySelector('#gm').onclick = () => telaLogin(modo === 'criar' ? 'entrar' : 'criar');
    g.querySelector('#gp').onclick = async () => { const e = g.querySelector('#ge').value.trim(); if (!e) return err('Digite seu e-mail acima e toque de novo em "Esqueci a senha".'); try { await firebase.auth().sendPasswordResetEmail(e); telaLogin('entrar', 'Enviamos um e-mail para você criar uma nova senha. Confira também o spam.'); } catch (x) { err(traduz(x)); } };
    g.querySelector('#gf').onsubmit = async ev => {
      ev.preventDefault(); const e = g.querySelector('#ge').value.trim(), s = g.querySelector('#gs').value;
      try {
        if (modo === 'criar') { const c = await firebase.auth().createUserWithEmailAndPassword(e, s); const n = (g.querySelector('#gn')?.value || '').trim(); if (n) { try { await c.user.updateProfile({ displayName: n }); } catch (x) {} } await c.user.sendEmailVerification(); }
        else await firebase.auth().signInWithEmailAndPassword(e, s);
      } catch (x) { err(traduz(x)); }
    };
  }
  function telaVerificar(u) {
    const g = tela(`<p class="msg">Enviamos um link de confirmação para <b>${esc(u.email)}</b>. Abra o e-mail (veja também o spam), toque no link e depois volte aqui.</p>
      <div class="row" style="margin-top:12px"><button class="btn pri" id="gv">Já confirmei</button><button class="btn" id="gr">Reenviar e-mail</button></div><button class="lk" id="gs2">Sair</button>`);
    g.querySelector('#gv').onclick = async () => { await u.reload(); await u.getIdToken(true); entrar(firebase.auth().currentUser); };
    g.querySelector('#gr').onclick = async () => { try { await u.sendEmailVerification(); alertar('E-mail reenviado.'); } catch (x) { alertar(traduz(x)); } };
    g.querySelector('#gs2').onclick = () => firebase.auth().signOut();
  }
  function alertar(m) { const g = document.getElementById('gate'); const p = document.createElement('p'); p.className = 'msg'; p.textContent = m; g.querySelector('.gb').appendChild(p); }
  function telaSemAssinatura(u, motivo) {
    tela(`<p class="msg">${motivo}</p><p>Conta: <b>${esc(u.email)}</b></p>
      <div class="row" style="margin-top:12px"><a class="btn pri" href="${esc(CFG.checkout)}" target="_blank" rel="noopener">Assinar mensal (R$ 30)</a><a class="btn" href="${esc(CFG.checkoutAnual||CFG.checkout)}" target="_blank" rel="noopener">Assinar anual (R$ 300)</a><button class="btn" id="gt">Já assinei: tentar de novo</button></div>
      <p class="small muted" style="margin-top:12px">Use na compra o mesmo e-mail desta conta. A liberação costuma levar poucos minutos depois do pagamento aprovado. Dúvidas? <a href="${esc(CFG.suporte)}" target="_blank" rel="noopener">Fale com o suporte</a>.</p><button class="lk" id="gs3">Entrar com outra conta</button>`);
    document.getElementById('gt').onclick = () => entrar(u);
    document.getElementById('gs3').onclick = () => firebase.auth().signOut();
  }
  async function entrar(u) {
    if (!u) return telaLogin();
    if (!u.emailVerified) return telaVerificar(u);
    tela('<p class="msg">Conferindo sua assinatura…</p>');
    try {
      const d = await fs.collection('assinaturas').doc(u.email.toLowerCase()).get({ source: 'server' });
      const a = d.exists ? d.data() : null;
      const val = a && a.validade && a.validade.toDate ? a.validade.toDate() : null;
      if (!a) return telaSemAssinatura(u, 'Não encontramos uma assinatura para este e-mail.');
      if (a.status !== 'ativa' || !val || val < new Date()) return telaSemAssinatura(u, 'Sua assinatura não está ativa. Renove para continuar usando o Hypērétēs.');
      try { localStorage.setItem('hyp-ok', JSON.stringify({ e: u.email, ate: Date.now() + 3 * 864e5 })); } catch (e) {}
      liberar(u, a);
    } catch (e) {
      // sem internet: deixa entrar por até 3 dias desde a última conferência
      try { const c = JSON.parse(localStorage.getItem('hyp-ok') || 'null'); if (c && c.e === u.email && c.ate > Date.now()) return liberar(u); } catch (x) {}
      telaSemAssinatura(u, 'Não foi possível conferir sua assinatura agora. Verifique a internet e tente de novo.');
    }
  }
  function liberar(u, a) {
    fbUser = u; const g = document.getElementById('gate'); if (g) g.remove();
    prontoRes();
    window.HYP_EMAIL = u.email;
    window.HYP_NOME = (a && a.nome) || u.displayName || '';
    try { dispatchEvent(new Event('hyp-user')); } catch (e) {}
    try { localStorage.setItem('hyp-dono', (u.email || '').toLowerCase()); } catch (e) {}
    const dt = x => (x && x.toDate) ? x.toDate() : null;
    window.HYP_ASSIN = a ? { plano: a.plano || 'mensal', status: a.status || '', validade: dt(a.validade), inicio: dt(a.inicio), atualizado: dt(a.atualizado) } : null;
    window.hypSair = async () => {
      try { if (window.hypAntesDeSair) await window.hypAntesDeSair(); } catch (e) {}
      try { localStorage.removeItem('hyperetes-v1'); localStorage.removeItem('hyp-ok'); localStorage.removeItem('hyp-dono'); } catch (e) {}
      await firebase.auth().signOut(); location.reload();
    };
    window.hypTrocarSenha = async (atual, nova) => {
      const cu = firebase.auth().currentUser; if (!cu) throw { message: 'Entre de novo e tente outra vez.' };
      try { await cu.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(cu.email, atual)); }
      catch (x) { throw { message: (x && (x.code === 'auth/invalid-credential' || x.code === 'auth/wrong-password')) ? 'A senha atual está incorreta.' : traduz(x) }; }
      try { await cu.updatePassword(nova); } catch (x) { throw { message: traduz(x) }; }
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!ok) { tela('<p class="msg err">Configuração do Firebase ainda não foi preenchida no arquivo config.js.</p>'); return; }
    firebase.initializeApp(CFG.firebase);
    fs = firebase.firestore();
    try { fs.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) {}
    tela('<p class="msg">Carregando…</p>');
    let primeiro = true;
    firebase.auth().onAuthStateChanged(u => { if (u) { try { const dono = localStorage.getItem('hyp-dono'), em = (u.email || '').toLowerCase(); if (dono && dono !== em) { localStorage.removeItem('hyperetes-v1'); localStorage.removeItem('hyp-ok'); localStorage.setItem('hyp-dono', em); return location.reload(); } } catch (e) {} } if (fbUser && !u) return location.reload(); if (primeiro || !fbUser) { primeiro = false; entrar(u); } });
  });
})();
