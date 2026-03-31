// Loumar Hub Auth Guard
// Injetado em cada app para verificar acesso via cookie compartilhado
(function() {
  var COOKIE_NAME = 'loumar_hub_session';
  var HUB_URL = 'https://hub.solutionprime.com.br';

  // Detectar qual app é baseado no subdomínio
  var hostname = window.location.hostname;
  var appId = hostname.split('.')[0]; // ex: "loumind" de "loumind.solutionprime.com.br"

  // Não aplicar no próprio hub
  if (appId === 'hub') return;

  // Ler cookie
  var match = document.cookie.match(new RegExp(COOKIE_NAME + '=([^;]+)'));
  if (!match) {
    redirectToHub('not_logged_in');
    return;
  }

  try {
    var payload = JSON.parse(decodeURIComponent(escape(atob(match[1]))));
    var access = payload.access || [];

    // Admin tem acesso total
    if (access.indexOf('all') !== -1) return;

    // Verificar se tem acesso a esta app
    if (access.indexOf(appId) === -1) {
      showNoAccess(payload.full_name || payload.email, appId);
      return;
    }

    // Acesso OK - continuar carregando a app
  } catch(e) {
    redirectToHub('invalid_session');
  }

  function redirectToHub(reason) {
    window.location.href = HUB_URL + '/login?redirect=' + encodeURIComponent(window.location.href) + '&reason=' + reason;
  }

  function showNoAccess(userName, appName) {
    // Bloquear o conteúdo da app e mostrar mensagem
    document.addEventListener('DOMContentLoaded', function() {
      document.body.innerHTML = '';
      var container = document.createElement('div');
      container.style.cssText = 'min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#07264b 0%,#0053a6 100%);font-family:Inter,system-ui,sans-serif;';
      container.innerHTML =
        '<div style="text-align:center;color:white;max-width:420px;padding:40px;">' +
          '<div style="width:64px;height:64px;border-radius:16px;background:rgba(255,255,255,0.15);display:inline-flex;align-items:center;justify-content:center;margin-bottom:24px;">' +
            '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' +
          '</div>' +
          '<h1 style="font-size:24px;font-weight:700;margin:0 0 12px;">Acesso Restrito</h1>' +
          '<p style="font-size:16px;opacity:0.8;margin:0 0 8px;">Ola, ' + userName + '</p>' +
          '<p style="font-size:14px;opacity:0.6;margin:0 0 32px;">Voce nao tem permissao para acessar <strong>' + appName + '</strong>. Solicite acesso ao administrador pelo Loumar Hub.</p>' +
          '<a href="' + HUB_URL + '" style="display:inline-block;padding:12px 32px;background:white;color:#0053a6;border-radius:12px;text-decoration:none;font-weight:600;font-size:14px;">Voltar ao Hub</a>' +
        '</div>';
      document.body.appendChild(container);
    });
  }
})();
