// "Instalar Lumo": muestra solo los pasos que sirven en el equipo y el navegador de quien mira,
// y usa el botón de instalar del navegador cuando existe (Chrome, Edge, Samsung, Opera).
// Lo usan la página de inicio y el editor. También registra el service worker de la raíz
// (/sw.js), que guarda la página de inicio para abrirla sin conexión.
//
// En el HTML:
//   data-install          botón o link que instala (o abre los pasos si el navegador no tiene botón)
//   data-install-hide     se oculta cuando Lumo ya está instalado o el navegador no puede instalarlo
//   data-install-guide    acá se dibujan los pasos para este equipo (y, plegados, los de los demás)
window.LumoInstall = (() => {
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const iPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  // Navegadores de adentro de otras apps (Instagram, Facebook, TikTok...): no instalan y muchas veces no descargan.
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|Bytedance|Snapchat|LinkedInApp|Twitter|Pinterest/i.test(ua) || (android && /; wv\)/.test(ua));
  const firefox = /Firefox\/|FxiOS/.test(ua);
  const edge = /Edg(e|A|iOS)?\//.test(ua);
  const samsung = /SamsungBrowser/.test(ua);
  const opera = /OPR\/|OPT\//.test(ua);
  const mac = /Macintosh/.test(ua) && !iOS;
  const windows = /Windows/.test(ua);
  const safariMac = mac && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
  const safariVersion = Number((ua.match(/Version\/(\d+)/) || [])[1] || 0);
  const iosSafari = iOS && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo/.test(ua) && !inApp;
  const mobile = iOS || android;

  const mq = (q) => window.matchMedia && matchMedia(q).matches;
  const isInstalled = () => mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || mq('(display-mode: minimal-ui)') || mq('(display-mode: window-controls-overlay)') || navigator.standalone === true;

  const DISMISS = 'lumo.instalar.cerrado';
  const dismissed = () => { try { return localStorage.getItem(DISMISS) === '1'; } catch { return false; } };
  const dismiss = () => { try { localStorage.setItem(DISMISS, '1'); } catch { /* sin almacenamiento */ } };
  let deferred = null; // el evento beforeinstallprompt, para mostrar el botón de instalar del navegador
  let justInstalled = false;

  const svg = (d, extra = '') => `<svg class="li-ico" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    share: svg('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>'),
    install: svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 7.5v6M9.5 11 12 13.5 14.5 11M8 21h8"/>'),
    plus: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'),
    dots: svg('<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>', 'fill="currentColor" stroke="none"'),
    dotsH: svg('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>', 'fill="currentColor" stroke="none"'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    phone: svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
    laptop: svg('<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>'),
  };

  // Qué ve cada uno. "prompt": el navegador tiene su propio botón de instalar (beforeinstallprompt).
  function guide() {
    const device = iPad ? 'tu iPad' : iOS ? 'tu iPhone' : android ? 'tu celular' : mac ? 'tu Mac' : windows ? 'tu compu' : 'tu compu';
    if (isInstalled()) return { kind: 'installed', title: 'Ya estás usando Lumo como app', steps: [], note: 'Lo abrís desde su ícono, como cualquier app.' };
    if (inApp) {
      return {
        kind: 'inapp', title: 'Abrí Lumo en tu navegador',
        lead: 'Estás en el navegador de adentro de otra app (Instagram, Facebook o similar). Ahí no se puede instalar y las descargas suelen fallar.',
        steps: iOS
          ? [`Tocá ${ICON.dotsH} o ${ICON.share} (arriba o abajo a la derecha).`, 'Elegí «Abrir en el navegador» o «Abrir en Safari».', 'Desde Safari lo instalás en dos toques.']
          : [`Tocá ${ICON.dots} (arriba a la derecha).`, 'Elegí «Abrir en el navegador» o «Abrir en Chrome».', 'Desde Chrome lo instalás con «Instalar app».'],
        copy: true,
      };
    }
    if (iOS) {
      if (iosSafari) {
        return {
          kind: 'ios-safari', title: `Instalá Lumo en ${device}`,
          steps: [
            `Tocá Compartir ${ICON.share} en la barra de Safari. Si no lo ves, tocá ${ICON.dotsH} primero.`,
            `Bajá y elegí «Agregar a inicio» ${ICON.plus} (puede decir «Agregar a pantalla de inicio»).`,
            'Tocá «Agregar». Lumo queda en tu pantalla de inicio, con su ícono.',
          ],
        };
      }
      return {
        kind: 'ios-other', title: `Instalá Lumo en ${device}`,
        steps: [
          firefox ? `Tocá el menú ☰ y después Compartir ${ICON.share}.` : `Tocá Compartir ${ICON.share}, al lado de la dirección de la página.`,
          `Elegí «Agregar a inicio» ${ICON.plus} (puede decir «Agregar a pantalla de inicio»).`,
          'Tocá «Agregar».',
        ],
        note: '¿No te aparece? Abrí lumo.briloapps.com en Safari y hacelo desde ahí.',
        copy: true,
      };
    }
    if (android) {
      const steps = samsung
        ? ['Tocá el menú ☰ (abajo a la derecha).', 'Elegí «Agregar página a» y después «Pantalla de inicio».']
        : edge
          ? [`Tocá el menú ${ICON.dotsH} (abajo).`, 'Elegí «Agregar al teléfono».']
          : firefox
            ? [`Tocá el menú ${ICON.dots}.`, 'Elegí «Instalar» o «Agregar a la pantalla de inicio».']
            : [`Tocá el menú ${ICON.dots} (arriba a la derecha).`, 'Elegí «Instalar app» o «Agregar a la pantalla principal».'];
      return { kind: 'android', title: `Instalá Lumo en ${device}`, prompt: true, steps, fallbackLead: 'Si no ves el botón, hacelo desde el menú:' };
    }
    if (safariMac) {
      if (safariVersion && safariVersion < 17) {
        return { kind: 'mac-safari-old', title: 'Instalá Lumo en tu Mac', steps: [], lead: 'Tu Safari todavía no instala apps web: llegó con macOS Sonoma (Safari 17). Actualizá macOS, o abrí Lumo en Chrome o Edge e instalalo desde ahí.', note: 'Mientras tanto, Lumo anda igual en esta pestaña.' };
      }
      return {
        kind: 'mac-safari', title: 'Instalá Lumo en tu Mac',
        steps: ['En la barra de menú de arriba, abrí «Archivo».', 'Elegí «Agregar al Dock».', 'Hacé clic en «Agregar». Lumo queda en el Dock y en Aplicaciones.'],
      };
    }
    if (firefox) {
      return {
        kind: 'desktop-firefox', title: 'Firefox no instala apps en la compu',
        lead: 'No pasa nada: Lumo anda igual en esta pestaña. Guardá la pestaña en favoritos con ' + (mac ? '⌘D' : 'Ctrl+D') + ' para tenerla a mano.',
        steps: [], note: 'Si lo querés como app, con su ícono y su ventana, abrí lumo.briloapps.com en Chrome o Edge e instalalo desde ahí.',
      };
    }
    const where = windows ? 'Queda en el menú Inicio y lo podés anclar a la barra de tareas.' : mac ? 'Queda en Aplicaciones y lo podés dejar en el Dock.' : 'Queda en el menú de aplicaciones.';
    const steps = edge
      ? [`Hacé clic en el ícono ${ICON.install} «Aplicación disponible», a la derecha de la barra de direcciones.`, `O en el menú ${ICON.dotsH} > «Aplicaciones» > «Instalar este sitio como una aplicación».`]
      : [`Hacé clic en el ícono ${ICON.install} a la derecha de la barra de direcciones.`, `O en el menú ${ICON.dots} > «Transmitir, guardar y compartir» > «Instalar página como app».`];
    return { kind: 'desktop', title: `Instalá Lumo en ${device}`, prompt: true, steps, fallbackLead: 'Si no ves el botón:', note: where + ' Se abre en su propia ventana.' };
  }

  // Todos los equipos, para la página de inicio ("¿Lo querés en otro equipo?").
  const ALL = [
    ['phone', 'iPhone y iPad', `En Safari: Compartir ${ICON.share} > «Agregar a inicio» > «Agregar».`],
    ['phone', 'Android', `En Chrome: menú ${ICON.dots} > «Instalar app». En Samsung Internet: menú ☰ > «Agregar página a» > «Pantalla de inicio».`],
    ['laptop', 'Windows, Linux y Chromebook', `En Chrome o Edge: el ícono ${ICON.install} de la barra de direcciones, o el menú > «Instalar».`],
    ['laptop', 'Mac', 'En Safari 17 o más nuevo: Archivo > «Agregar al Dock». En Chrome o Edge, como en Windows.'],
    ['laptop', 'Firefox', 'En la compu no instala apps: usá Lumo en la pestaña o abrilo en Chrome o Edge.'],
  ];

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function card(g, { all = false } = {}) {
    const box = document.createElement('div');
    box.className = 'li-card';
    box.dataset.kind = g.kind;
    let html = `<h3 class="li-title">${esc(g.title)}</h3>`;
    if (justInstalled) html = `<h3 class="li-title">${ICON.check} Listo, Lumo quedó instalado</h3><p class="li-lead">Abrila desde su ícono, como cualquier app.</p>`;
    else {
      if (g.lead) html += `<p class="li-lead">${g.lead}</p>`;
      if (g.prompt && deferred) html += `<button type="button" class="li-btn" data-li-prompt>${ICON.install}Instalar Lumo</button>`;
      if (g.steps.length) {
        if (g.prompt && deferred && g.fallbackLead) html += `<p class="li-lead li-small">${g.fallbackLead}</p>`;
        html += '<ol class="li-steps">' + g.steps.map((s) => `<li><span>${s}</span></li>`).join('') + '</ol>';
      }
      if (g.note) html += `<p class="li-note">${esc(g.note)}</p>`;
      if (g.copy) html += `<button type="button" class="li-btn li-ghost" data-li-copy>Copiar el link de Lumo</button>`;
    }
    if (all) {
      html += '<details class="li-all"><summary>¿Lo querés en otro equipo?</summary><ul>'
        + ALL.map(([ico, name, text]) => `<li>${ICON[ico]}<div><b>${name}</b><span>${text}</span></div></li>`).join('')
        + '</ul></details>';
    }
    box.innerHTML = html;
    box.querySelector('[data-li-prompt]')?.addEventListener('click', install);
    box.querySelector('[data-li-copy]')?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      const link = location.origin + '/';
      try { await navigator.clipboard.writeText(link); button.textContent = 'Link copiado. Pegalo en tu navegador.'; } catch { button.textContent = link; }
    });
    return box;
  }

  let dialog;
  function open() {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'li-dialog';
      dialog.setAttribute('aria-label', 'Instalar Lumo');
      dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
      document.body.append(dialog);
    }
    const shut = document.createElement('button');
    shut.type = 'button';
    shut.className = 'li-close';
    shut.setAttribute('aria-label', 'Cerrar');
    shut.innerHTML = ICON.close;
    shut.addEventListener('click', close);
    dialog.replaceChildren(shut, card(guide()));
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  }
  function close() { if (dialog) { if (typeof dialog.close === 'function' && dialog.open) dialog.close(); else dialog.removeAttribute('open'); } }

  async function install() {
    if (!deferred) return open();
    const event = deferred;
    deferred = null;
    try {
      event.prompt();
      await event.userChoice;
    } catch { /* el navegador no lo dejó mostrar: quedan los pasos */ }
    refresh();
  }

  function refresh() {
    const g = guide();
    const hide = g.kind === 'installed' || justInstalled;
    document.querySelectorAll('[data-install-hide]').forEach((el) => { el.hidden = hide; });
    // El aviso chico del editor: se puede cerrar y no vuelve a aparecer en este navegador.
    const cannot = g.kind === 'desktop-firefox' || g.kind === 'mac-safari-old'; // ahí no hay forma de instalar: no se insiste
    document.querySelectorAll('[data-install-chip]').forEach((el) => { el.hidden = hide || cannot || dismissed(); });
    if (inApp) document.querySelectorAll('[data-install-label]').forEach((el) => { el.textContent = 'Abrilo en tu navegador para descargar e instalar'; });
    document.querySelectorAll('[data-install-guide]').forEach((el) => el.replaceChildren(card(g, { all: el.hasAttribute('data-all') })));
    if (dialog && dialog.open) open();
  }

  function wire() {
    document.addEventListener('click', (event) => {
      const shut = event.target.closest && event.target.closest('[data-install-dismiss]');
      if (shut) {
        dismiss();
        refresh();
        return;
      }
      const trigger = event.target.closest && event.target.closest('[data-install]');
      if (!trigger) return;
      event.preventDefault();
      install();
    });
    refresh();
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // sin el cartel automático: lo pide quien toca "Instalar"
    deferred = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    justInstalled = true;
    refresh();
  });
  if (window.matchMedia) matchMedia('(display-mode: standalone)').addEventListener?.('change', refresh);

  const style = document.createElement('style');
  style.textContent = `
    .li-ico { width: 1.15em; height: 1.15em; display: inline-block; vertical-align: -0.2em; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; flex: none; }
    .li-card { color: var(--ink, #121625); text-align: left; }
    .li-title { margin: 0 0 12px; font-size: 19px; font-weight: 700; line-height: 1.25; display: flex; align-items: center; gap: 8px; color: var(--ink, #121625); letter-spacing: -0.01em; }
    .li-lead { margin: 0 0 14px; color: var(--muted, #5b6377); }
    .li-small { margin: 14px 0 6px; font-size: 14px; }
    .li-steps { margin: 4px 0 0; padding: 0; list-style: none; counter-reset: li; display: grid; gap: 10px; }
    .li-steps li { counter-increment: li; display: grid; grid-template-columns: 28px 1fr; gap: 10px; align-items: start; line-height: 1.45; }
    .li-steps li::before { content: counter(li); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft, #e8ecff); color: var(--accent, #2b4fe0); font-weight: 700; font-size: 13px; }
    .li-steps .li-ico { color: var(--accent, #2b4fe0); }
    .li-note { margin: 14px 0 0; font-size: 14px; color: var(--muted, #5b6377); }
    .li-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; padding: 0 20px; border-radius: 12px; border: 1px solid var(--accent, #2b4fe0); background: var(--accent, #2b4fe0); color: var(--on-accent, #fff); font: inherit; font-weight: 600; font-size: 15px; cursor: pointer; margin: 4px 0 2px; }
    .li-btn.li-ghost { background: transparent; color: var(--ink, #121625); border-color: var(--line-strong, var(--line, #cdd3e1)); margin-top: 14px; min-height: 42px; }
    .li-all { margin-top: 18px; border-top: 1px solid var(--line, #e1e5ef); padding-top: 4px; }
    .li-all summary { cursor: pointer; font-weight: 600; padding: 10px 0; font-size: 15px; }
    .li-all ul { list-style: none; padding: 0; margin: 4px 0 0; display: grid; gap: 12px; }
    .li-all li { display: grid; grid-template-columns: 24px 1fr; gap: 10px; font-size: 14px; color: var(--muted, #5b6377); }
    .li-all li > .li-ico { color: var(--accent, #2b4fe0); width: 20px; height: 20px; margin-top: 2px; }
    .li-all b { display: block; color: var(--ink, #121625); }
    .li-dialog { border: 0; border-radius: 16px; padding: 24px 22px 22px; width: min(440px, calc(100% - 24px)); max-height: calc(100% - 24px); overflow: auto; background: var(--surface, #fff); color: var(--ink, #121625); box-shadow: 0 30px 70px -20px rgba(0,0,0,.55); font-family: var(--sans, system-ui, sans-serif); font-size: 15px; line-height: 1.5; }
    .li-dialog:not([open]) { display: none; }
    .li-dialog[open]:not(:modal) { position: fixed; inset: 0; margin: auto; z-index: 1000; height: fit-content; }
    .li-dialog::backdrop { background: rgba(20, 24, 36, .45); }
    .li-dialog .li-title { padding-right: 32px; }
    .li-close { position: absolute; top: 12px; right: 12px; width: 40px; height: 40px; border-radius: 10px; border: 0; background: transparent; color: var(--muted, #5b6377); display: grid; place-items: center; cursor: pointer; padding: 0; }
    .li-close:hover { background: var(--hover, var(--bg-2, #eef1f8)); }
    @media (prefers-color-scheme: dark) { .li-btn:not(.li-ghost) { color: var(--on-accent, #0f121b); } }
  `;
  document.head.append(style);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  // El service worker de la raíz (el editor registra el suyo en boot.js).
  if ('serviceWorker' in navigator && location.hostname !== 'brianwider.github.io' && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }

  return {
    guide, open, close, install, refresh, isInstalled,
    canPrompt: () => Boolean(deferred),
    mobile, iOS, android, inApp,
    dismissed, dismiss,
  };
})();
