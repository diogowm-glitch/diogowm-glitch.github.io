// Área restrita Dinamus — login com Firebase (projeto "Dinamus Sistema").
// A chave abaixo é pública por natureza (identifica o projeto). Quem protege os dados
// são as regras do Firestore: só e-mails cadastrados na coleção "autorizados" leem e gravam.
(function () {
  var CFG = {
    apiKey: "AIzaSyC_qyLd__2kd5s-f_U3DiSF9z_CzM29eOY",
    authDomain: "dinamus-sistema.firebaseapp.com",
    projectId: "dinamus-sistema",
    storageBucket: "dinamus-sistema.firebasestorage.app",
    messagingSenderId: "395113470344",
    appId: "1:395113470344:web:9190ce089c2b0f00d0c23d"
  };
  var V = "10.12.2";
  var LOGIN = "/area/";

  function carrega(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }

  var pronto = carrega("https://www.gstatic.com/firebasejs/" + V + "/firebase-app-compat.js")
    .then(function () {
      return Promise.all([
        carrega("https://www.gstatic.com/firebasejs/" + V + "/firebase-auth-compat.js"),
        carrega("https://www.gstatic.com/firebasejs/" + V + "/firebase-firestore-compat.js")
      ]);
    })
    .then(function () {
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      return firebase;
    });

  // Confere se o usuário logado está na lista de autorizados.
  function autorizado(user) {
    var email = (user.email || "").toLowerCase();
    return firebase.firestore().doc("autorizados/" + email).get()
      .then(function (s) { return s.exists ? (s.data() || {}) : null; })
      .catch(function () { return null; });
  }

  // Esconde a página até confirmar o login (evita "piscar" o conteúdo).
  function esconder() {
    if (document.getElementById("dn-guard")) return;
    var st = document.createElement("style");
    st.id = "dn-guard";
    st.textContent = "body{visibility:hidden}";
    document.head.appendChild(st);
  }
  function mostrar() { document.querySelectorAll("#dn-guard").forEach(function (st) { st.remove(); }); }

  window.DN = {
    pronto: pronto,
    autorizado: autorizado,
    // Use nas páginas protegidas: devolve o usuário ou manda para o login.
    exigirLogin: function () {
      esconder();
      return pronto.then(function () {
        return new Promise(function (ok) {
          var un = firebase.auth().onAuthStateChanged(function (user) {
            un();
            if (!user) { location.replace(LOGIN + "?volta=" + encodeURIComponent(location.pathname + location.hash)); return; }
            autorizado(user).then(function (perfil) {
              if (!perfil) { firebase.auth().signOut().then(function () { location.replace(LOGIN + "?negado=1"); }); return; }
              mostrar();
              ok({ user: user, perfil: perfil });
            });
          });
        });
      });
    },
    sair: function () {
      return pronto.then(function () { return firebase.auth().signOut(); })
        .then(function () { location.replace(LOGIN); });
    },
    // Banco de dados com o mesmo jeito de usar do sistema antigo:
    // db.doc('dias/2026-12-01'), db.collection('dias').where(...)
    // Tudo fica dentro de financeiro/loja/... (ou outro prefixo).
    banco: function (prefixo) {
      var fs = firebase.firestore();
      var pre = prefixo.replace(/\/?$/, "/");
      function erro(e) {
        if (e && e.code) { try { e.code = String(e.code).replace(/-/g, "_"); } catch (x) {} }
        throw e;
      }
      function docRef(p) {
        var r = fs.doc(pre + p);
        return {
          id: r.id,
          get: function () { return r.get().catch(erro); },
          set: function (d) { return r.set(d).catch(erro); },
          // "update" do sistema antigo mescla os mapas: no Firestore isso é set com merge.
          update: function (d) { return r.set(d, { merge: true }).catch(erro); },
          delete: function () { return r.delete().catch(erro); },
          onSnapshot: function (ok, no) { return r.onSnapshot({ includeMetadataChanges: false }, ok, no); }
        };
      }
      function consulta(q) {
        return {
          where: function (a, b, c) { return consulta(q.where(a, b, c)); },
          orderBy: function (a, b) { return consulta(q.orderBy(a, b)); },
          limit: function (n) { return consulta(q.limit(n)); },
          get: function () { return q.get().catch(erro); },
          onSnapshot: function (ok, no) { return q.onSnapshot(ok, no); }
        };
      }
      return {
        doc: docRef,
        collection: function (c) { return consulta(fs.collection(pre + c)); },
        batch: function () { return fs.batch(); },
        raw: fs,
        prefixo: pre
      };
    }
  };
})();
