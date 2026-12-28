// Google Drive: «Abrir con > Brilo Lumo» y guardar de vuelta en Drive.
//
// El PDF viaja directo entre Google (www.googleapis.com) y este navegador. Nunca
// pasa por un servidor de Lumo. El permiso que se pide es el más chico que hay
// (drive.file): Lumo solo ve los archivos que la persona abre con Lumo o que Lumo
// crea, nunca el resto de su Drive.
//
// - El permiso de Google (token) vive solo en la memoria de esta pestaña: no se
//   guarda en el navegador ni se manda a ningún lado que no sea Google. Dura una hora.
// - Se usa la biblioteca oficial de Google (Google Identity Services), que se carga
//   solo cuando se llega desde Drive.
// - Guardar en Drive cuenta como una descarga: pide permiso al mismo servidor y con
//   el mismo límite (Pro.permitDownload, ver pro.js).
//
// Google abre /editor/?state={"ids":["..."],"action":"open","userId":"...","resourceKeys":{...}}.
// El identificador de la app en Google no va en este repositorio: lo da el Worker
// de Lumo (GET /cupo) y se pide solo al llegar desde Drive. Si el servidor no tiene
// ninguno, todo esto queda apagado. Quien publique su propia copia usa el suyo.
window.LumoDrive = (() => {
  const CONFIG = {
    clientId: '',
    server: 'https://lumo.briloapps.com/cupo',
    scopes: ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/drive.install'],
    library: 'https://accounts.google.com/gsi/client',
    files: 'https://www.googleapis.com/drive/v3/files',
    upload: 'https://www.googleapis.com/upload/drive/v3/files',
    folder: 'Brilo Lumo',
  };
  const FIELDS = 'id,name,mimeType,size,trashed,headRevisionId,capabilities(canEdit,canDownload),shortcutDetails(targetId,targetResourceKey)';
  const FOLDER = 'application/vnd.google-apps.folder';
  const SHORTCUT = 'application/vnd.google-apps.shortcut';
  const RETRY = 'Se cortó la conexión con Google Drive. Fijate tu internet y probá de nuevo.';
  const NO_ACCESS = 'Lumo no tiene permiso para ver ese archivo. Volvé a Drive y abrilo con clic derecho, Abrir con, Brilo Lumo. Si tenés varias cuentas de Google, fijate de elegir la misma.';

  const NO_DOWNLOAD = 'Quien compartió este archivo no permite descargarlo, así que Lumo no lo puede abrir.';

  const failure = (message, extra = {}) => Object.assign(new Error(message), extra);

  // ---------- Qué archivo pidió abrir Google ----------

  const validId = (id) => typeof id === 'string' && /^[\w-]{10,200}$/.test(id);
  const validKey = (key) => typeof key === 'string' && /^[\w-]{1,100}$/.test(key);
  const validUser = (user) => typeof user === 'string' && /^\d{5,40}$/.test(user);

  function fromGoogle(raw) {
    let state;
    try { state = JSON.parse(raw); } catch { return null; }
    if (!state || state.action !== 'open' || !Array.isArray(state.ids) || !validId(state.ids[0])) return null;
    const id = state.ids[0];
    const key = state.resourceKeys && state.resourceKeys[id];
    return { id, key: validKey(key) ? key : '', user: validUser(state.userId) ? state.userId : '', several: state.ids.length > 1 };
  }

  // Después de leerla, la dirección queda como /editor/#drive=...: lo que va detrás
  // del # no viaja a ningún servidor, y al recargar se vuelve a abrir el mismo archivo.
  function readTarget() {
    const query = new URLSearchParams(location.search);
    const raw = query.get('state');
    if (raw !== null) {
      const target = fromGoogle(raw);
      query.delete('state');
      const hash = target ? '#' + new URLSearchParams({ drive: target.id, ...(target.key && { key: target.key }), ...(target.user && { user: target.user }) }) : '';
      const search = query.toString();
      history.replaceState(null, '', location.pathname + (search ? '?' + search : '') + hash);
      return target || { bad: true };
    }
    const hash = new URLSearchParams(location.hash.slice(1));
    if (!hash.has('drive')) return null;
    const id = hash.get('drive');
    if (!validId(id)) return { bad: true };
    return { id, key: validKey(hash.get('key')) ? hash.get('key') : '', user: validUser(hash.get('user')) ? hash.get('user') : '' };
  }

  const target = readTarget();

  // ---------- Permiso de Google ----------

  let token = null; // { value, expires }
  let client = null;
  let waiting = null; // { resolve, reject } del pedido de permiso en curso
  let library = null;

  function loadLibrary() {
    library ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = CONFIG.library;
      script.async = true;
      script.onload = () => (window.google?.accounts?.oauth2 ? resolve() : reject(failure(RETRY)));
      script.onerror = () => {
        library = null; // se puede volver a intentar
        script.remove();
        reject(failure('No se pudo cargar la página de permisos de Google. Fijate tu internet, o si tenés un bloqueador pausalo acá, y probá de nuevo.'));
      };
      document.head.append(script);
    });
    return library;
  }

  function settle(kind, value) {
    const now = waiting;
    waiting = null;
    if (now) now[kind](value);
  }

  function onToken(answer) {
    if (answer.error) {
      const messages = {
        access_denied: 'Sin tu permiso, Lumo no puede abrir ni guardar el archivo. Tocá el botón de nuevo y elegí Permitir.',
        admin_policy_enforced: 'La persona que administra tu cuenta de Google no permite usar Lumo. Pedile que lo habilite, o descargá el PDF y abrilo acá.',
        org_internal: 'Esa cuenta de Google no puede usar Lumo. Probá con otra.',
      };
      return settle('reject', failure(messages[answer.error] || 'Google no pudo darle permiso a Lumo. Probá de nuevo.'));
    }
    if (!window.google.accounts.oauth2.hasGrantedAllScopes(answer, CONFIG.scopes[0])) {
      return settle('reject', failure('Faltó marcar el permiso de Google Drive. Tocá el botón de nuevo y dejá la casilla marcada.'));
    }
    token = { value: answer.access_token, expires: Date.now() + (Number(answer.expires_in) || 3600) * 1000 };
    settle('resolve', token.value);
  }

  // El identificador que muestra Google en su ventana de permiso.
  async function loadId() {
    if (CONFIG.clientId) return;
    let data;
    try {
      const res = await fetch(CONFIG.server);
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
    } catch {
      throw failure(RETRY);
    }
    if (typeof data.google === 'string' && /^[\w.-]+\.apps\.googleusercontent\.com$/.test(data.google)) CONFIG.clientId = data.google;
    if (!CONFIG.clientId) throw failure('Lumo todavía no está conectado con Google Drive. Podés descargar el PDF y abrirlo acá.', { off: true });
  }

  const prepare = () => loadId().then(loadLibrary);

  const fresh = () => (token && token.expires - Date.now() > 5 * 60000 ? token.value : null);

  // Hay que llamarla directo desde un clic: si falta el permiso abre la ventana de
  // Google, y los navegadores bloquean las ventanas que no salen de un clic.
  function authorize() {
    const value = fresh();
    if (value) return Promise.resolve(value);
    if (!CONFIG.clientId || !window.google?.accounts?.oauth2) {
      return prepare().then(() => { throw failure('Ya está. Tocá el botón de nuevo para seguir.'); });
    }
    if (waiting) settle('reject', failure('Se abrió otra ventana de Google.', { silent: true }));
    return new Promise((resolve, reject) => {
      waiting = { resolve, reject };
      client ??= window.google.accounts.oauth2.initTokenClient({
        client_id: CONFIG.clientId,
        scope: CONFIG.scopes.join(' '),
        callback: onToken,
        error_callback: (error) => settle('reject', failure(error?.type === 'popup_failed_to_open'
          ? 'Tu navegador bloqueó la ventana de Google. Permití las ventanas emergentes para Lumo y probá de nuevo.'
          : 'Se cerró la ventana de Google antes de terminar. Tocá el botón de nuevo.')),
      });
      // prompt vacío: Google pregunta solo la primera vez.
      client.requestAccessToken({ prompt: '', ...(target?.user && { login_hint: target.user }) });
    });
  }

  // ---------- Pedidos a Drive ----------

  async function explain(res) {
    let reason = '';
    try {
      const { error } = await res.json();
      reason = error?.errors?.[0]?.reason || error?.details?.[0]?.reason || error?.status || '';
    } catch { /* respuesta sin detalle */ }
    if (res.status === 401) {
      token = null;
      return failure('El permiso de Google venció. Tocá el botón de nuevo para renovarlo.', { reason });
    }
    if (reason === 'storageQuotaExceeded') return failure('Tu Google Drive está lleno. Liberá espacio y probá de nuevo, o descargá el PDF.', { reason });
    if (/rateLimit/i.test(reason) || res.status === 429 || res.status >= 500) return failure('Google Drive no respondió. Esperá un momento y probá de nuevo.', { reason });
    if (reason === 'cannotDownloadFile') return failure(NO_DOWNLOAD, { reason });
    if (reason === 'domainPolicy') return failure('La persona que administra tu cuenta de Google no permite usar Lumo. Pedile que lo habilite, o descargá el PDF y abrilo acá.', { reason });
    if (reason === 'accessNotConfigured') return failure('Lumo todavía no está conectado con Google Drive. Probá más tarde.', { reason });
    if (reason === 'insufficientFilePermissions') return failure('No tenés permiso para cambiar este archivo. Podés guardar una copia.', { reason });
    if (res.status === 403 || res.status === 404) return failure(NO_ACCESS, { reason, status: res.status });
    return failure('Google Drive no pudo completar el pedido. Probá de nuevo.', { reason });
  }

  // El permiso solo se manda a www.googleapis.com, aunque la dirección venga en una respuesta.
  async function drive(url, { file, headers, ...options } = {}) {
    if (new URL(url).origin !== 'https://www.googleapis.com') throw failure(RETRY);
    if (!token) throw failure('El permiso de Google venció. Tocá el botón de nuevo para renovarlo.');
    let res;
    try {
      res = await fetch(url, {
        ...options,
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
        headers: { Authorization: 'Bearer ' + token.value, ...(file?.key && { 'X-Goog-Drive-Resource-Keys': `${file.id}/${file.key}` }), ...headers },
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw failure(RETRY);
    }
    if (!res.ok) throw await explain(res);
    return res;
  }

  const fileUrl = (id, params) => `${CONFIG.files}/${encodeURIComponent(id)}?${new URLSearchParams({ supportsAllDrives: 'true', ...params })}`;
  const info = async (file) => (await drive(fileUrl(file.id, { fields: FIELDS }), { file })).json();

  async function download(file, size, onProgress) {
    const res = await drive(fileUrl(file.id, { alt: 'media' }), { file });
    if (!res.body || !size) return res.blob();
    const reader = res.body.getReader();
    const parts = [];
    let done = 0;
    try {
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        parts.push(value);
        done += value.length;
        onProgress(Math.min(99, Math.round((done / size) * 100)));
      }
    } catch { throw failure(RETRY); }
    return new Blob(parts, { type: 'application/pdf' });
  }

  // Subida «reanudable» (la que Google pide para más de 5 MB): primero avisa qué
  // viene y después manda el PDF a la dirección que contesta Google.
  async function upload(method, url, meta, blob, file) {
    const start = await drive(url, {
      method, file,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'application/pdf', 'X-Upload-Content-Length': String(blob.size) },
      body: JSON.stringify(meta),
    });
    const session = start.headers.get('Location');
    if (!session) throw failure(RETRY);
    return (await drive(session, { method: 'PUT', file, headers: { 'Content-Type': 'application/pdf' }, body: blob })).json();
  }

  const uploadParams = new URLSearchParams({ uploadType: 'resumable', supportsAllDrives: 'true', fields: 'id,name,headRevisionId' });

  const replace = (file, blob) => upload('PATCH', `${CONFIG.upload}/${encodeURIComponent(file.id)}?${uploadParams}`, {}, blob, file);

  // Las copias van a una carpeta propia: Google pide no dejar archivos sueltos en Mi unidad.
  async function copyFolder() {
    const q = `mimeType='${FOLDER}' and trashed=false and appProperties has { key='lumo' and value='copias' }`;
    const found = await (await drive(`${CONFIG.files}?${new URLSearchParams({ q, spaces: 'drive', pageSize: '1', fields: 'files(id)' })}`)).json();
    if (found.files?.[0]) return found.files[0].id;
    const made = await (await drive(`${CONFIG.files}?fields=id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({ name: CONFIG.folder, mimeType: FOLDER, appProperties: { lumo: 'copias' } }),
    })).json();
    return made.id;
  }

  async function saveCopy(name, blob) {
    const parent = await copyFolder();
    return upload('POST', `${CONFIG.upload}?${uploadParams}`, { name, mimeType: 'application/pdf', parents: [parent] }, blob);
  }

  // ---------- Abrir ----------

  const node = (tag, props = {}, ...children) => {
    const element = document.createElement(tag);
    Object.assign(element, props);
    element.append(...children);
    return element;
  };

  let box = null;

  function paint({ text, button, error, busy }) {
    box.text.textContent = text ?? box.text.textContent;
    box.error.textContent = error || '';
    box.error.hidden = !error;
    box.button.hidden = !button;
    if (button) box.button.textContent = button;
    box.root.classList.toggle('busy', Boolean(busy));
  }

  const INTRO = 'Lumo solo puede ver los archivos que abrís con él, no el resto de tu Drive. El PDF va directo de Google a este navegador.';

  async function open() {
    // El botón queda a mano por si la ventana de Google se perdió detrás de otra.
    paint({ text: 'Esperando tu permiso en la ventana de Google…', button: 'Probar de nuevo', busy: true });
    try {
      await authorize();
      paint({ text: 'Buscando tu PDF en Google Drive…', busy: true });
      let file = { id: target.id, key: target.key };
      let data = await info(file);
      if (data.mimeType === SHORTCUT && validId(data.shortcutDetails?.targetId)) {
        file = { id: data.shortcutDetails.targetId, key: data.shortcutDetails.targetResourceKey || '' };
        data = await info(file);
      }
      if (data.mimeType !== 'application/pdf' && !/\.pdf$/i.test(data.name || '')) throw failure('Ese archivo no es un PDF. Lumo solo abre archivos PDF.');
      if (data.trashed) throw failure('Ese archivo está en la papelera de Drive. Restauralo y probá de nuevo.');
      if (data.capabilities && data.capabilities.canDownload === false) throw failure(NO_DOWNLOAD);
      const blob = await download(file, Number(data.size) || 0, (percent) => paint({ text: `Trayendo tu PDF de Google Drive: ${percent} %`, busy: true }));
      paint({ text: 'Abriendo tu PDF…', busy: true });
      await window.LumoReady;
      const pdf = new File([blob], data.name || 'documento.pdf', { type: 'application/pdf' });
      // openFile (app.js) deja este dato en state.drive cuando el PDF abrió bien.
      pdf.drive = { ...file, name: pdf.name, canEdit: data.capabilities?.canEdit !== false, revision: data.headRevisionId || '' };
      await openFile(pdf);
      paint({ text: INTRO, button: 'Abrir mi PDF de Drive' });
      if (target.several && state.drive) say('Lumo abre de a un PDF. Se abrió el primero que elegiste.');
    } catch (error) {
      if (!error.silent) paint({ text: INTRO, button: 'Probar de nuevo', error: error.message });
    }
  }

  function start() {
    const pitch = document.querySelector('.pitch');
    const text = node('p', { textContent: INTRO });
    const error = node('p', { className: 'drive-error', hidden: true });
    error.setAttribute('role', 'alert');
    const button = node('button', { type: 'button', className: 'primary big', textContent: 'Abrir mi PDF de Drive', onclick: open });
    const root = node('div', { className: 'drive-box' }, node('h2', { textContent: 'Tu PDF de Google Drive' }), text, error, button);
    root.setAttribute('aria-live', 'polite');
    box = { root, text, error, button };
    document.body.classList.add('from-drive');
    pitch.querySelector('p').after(root);
    if (target.bad) return paint({ text: 'Google no nos dijo qué archivo abrir. Volvé a Drive y probá de nuevo con clic derecho, Abrir con, Brilo Lumo.' });
    // Se carga ya, para que el clic pueda abrir la ventana de Google sin esperar.
    prepare().catch((problem) => paint(problem.off ? { text: problem.message } : { button: 'Probar de nuevo', error: problem.message }));
  }

  if (target) start();

  // ---------- Guardar ----------

  // Un permiso de descarga ya descontado para esta versión del PDF. Si la subida se
  // corta, volver a intentar no gasta otra.
  let paid = null;

  function copyName(name) {
    const word = { es: 'editado', en: 'edited', pt: 'editado' }[window.LumoI18n ? LumoI18n.lang : 'es'];
    return name.replace(/\.pdf$/i, '') + ` (${word}).pdf`;
  }

  function saveDialog() {
    const file = state.drive;
    if (!file) return;
    if (!Pro.canDownload()) return proDialog('limit');
    commitEdit();
    let mode = file.canEdit ? 'replace' : 'copy';
    const option = (value, title, detail) => {
      const input = el('input', { type: 'radio', name: 'driveMode', value, checked: value === mode, onchange: () => (mode = value) });
      return el('label', { class: 'drive-option' }, input, el('span', {}, el('b', {}, title), el('small', {}, detail)));
    };
    const choices = file.canEdit
      ? [option('replace', 'Reemplazar el original', 'Drive conserva la versión anterior por un tiempo.'), option('copy', 'Guardar una copia', 'Queda en la carpeta Brilo Lumo de tu Drive.')]
      : [el('p', {}, 'Este archivo lo podés ver pero no cambiar, así que se guarda una copia en la carpeta Brilo Lumo de tu Drive.')];
    // Lumo abre el PDF sin su contraseña: si no se avisa, quedaría desprotegido en Drive.
    const password = el('input', { type: 'password', placeholder: 'Sin contraseña', autocomplete: 'new-password' });
    const repeat = el('input', { type: 'password', placeholder: 'Escribila de nuevo', autocomplete: 'new-password' });
    const locked = file.wasEncrypted
      ? [el('p', { class: 'warning' }, 'Este PDF tenía contraseña. Si la dejás vacía, se guarda sin protección.'), field('Contraseña para abrirlo', password), field('Repetir la contraseña', repeat)]
      : [];
    const problem = el('p', { class: 'drive-error', role: 'alert', hidden: true });
    const dialog = $('dialog');
    const run = async (event) => {
      const button = event.currentTarget;
      if (button.disabled) return;
      if (password.value !== repeat.value) return say('Las dos contraseñas no coinciden. Escribilas de nuevo.', true);
      const allowed = authorize(); // primero: tiene que salir directo del clic
      const label = button.textContent;
      const others = [...dialog.querySelectorAll('button, input')].filter((item) => item !== button);
      const hold = (cancel) => cancel.preventDefault(); // Escape no corta una subida por la mitad
      const lock = (on) => {
        button.disabled = on;
        button.textContent = on ? 'Guardando…' : label;
        others.forEach((item) => (item.disabled = on));
        dialog[on ? 'addEventListener' : 'removeEventListener']('cancel', hold);
      };
      problem.hidden = true;
      button.disabled = true;
      button.textContent = 'Esperando a Google…';
      try {
        // Mientras se espera a Google se puede cancelar; recién después se bloquea el diálogo.
        await allowed;
        if (!dialog.open || !button.isConnected) return;
        lock(true);
        await queue; // el último texto escrito puede estar aplicándose todavía
        const version = state.version;
        if (mode === 'replace') {
          const now = await info(file);
          if (now.trashed) throw failure('Ese archivo está en la papelera de Drive. Restauralo o guardá una copia.');
          if (now.capabilities?.canEdit === false) throw failure('No tenés permiso para cambiar este archivo. Podés guardar una copia.');
          if (file.revision && now.headRevisionId && now.headRevisionId !== file.revision
            && !confirm('Este archivo cambió en Drive después de que lo abriste. ¿Reemplazarlo igual con tu versión?')) return;
        }
        // El PDF se arma antes de pedir permiso, así un error del documento no gasta una descarga gratis.
        const blob = await (await postJson('/api/download', { pages: '', password: password.value })).blob();
        const same = paid && paid.file === file && paid.version === version;
        if (!same) {
          const answer = await Pro.permitDownload();
          if (!answer.ok) {
            if (answer.reason !== 'limit') throw failure(answer.message);
            lock(false);
            dialog.close();
            return proDialog('limit');
          }
          paid = { file, version };
        }
        const saved = mode === 'replace' ? await replace(file, blob) : await saveCopy(copyName(file.name), blob);
        paid = null;
        if (mode === 'replace') file.revision = saved.headRevisionId || '';
        Pro.metric(Pro.isPro() ? 'descarga_pro' : 'descarga_gratis');
        if (state.version === version) {
          state.dirty = false;
          $('saved').textContent = 'Guardado en Drive';
        }
        lock(false);
        dialog.close();
        say(mode === 'replace' ? 'Guardado en Google Drive.' : 'Copia guardada en la carpeta Brilo Lumo de tu Drive.');
      } catch (error) {
        Pro.metric('descarga_error');
        problem.textContent = error.message;
        problem.hidden = Boolean(error.silent);
      } finally {
        lock(false);
      }
    };
    openDialog('Guardar en Google Drive', [...choices, ...locked, problem], [el('button', { class: 'primary', onclick: run }, 'Guardar')]);
  }

  // app.js avisa cada vez que abre un PDF: el botón principal y los textos dependen de dónde vino.
  const downloadButton = document.getElementById('downloadOpen');
  function opened(file, wasEncrypted) {
    paid = null;
    state.drive = file.drive ? { ...file.drive, wasEncrypted } : null;
    document.body.classList.toggle('drive-file', Boolean(state.drive));
    const label = state.drive ? 'Guardar' : 'Descargar';
    downloadButton.lastChild.data = label;
    downloadButton.title = shortcutLabel(state.drive ? 'Guardar en Google Drive (⌘S)' : 'Descargar (⌘S)');
    // Con otro PDF abierto, recargar no tiene que volver al de Drive.
    if (!state.drive && location.hash.startsWith('#drive=')) history.replaceState(null, '', location.pathname + location.search);
  }

  // Le saca a Lumo el permiso que la persona le dio en Google.
  function disconnect() {
    const value = fresh();
    if (!value || !window.google?.accounts?.oauth2) return void window.open('https://myaccount.google.com/connections', '_blank', 'noopener');
    window.google.accounts.oauth2.revoke(value, (answer) => {
      if (answer && answer.successful === false) return say('Google no pudo desconectar Lumo. Probá de nuevo.', true);
      token = null;
      say('Lumo ya no tiene permiso en tu Google Drive. Para guardar estos cambios, descargá el PDF.');
      opened({}, false);
      showSaved();
      renderPanel(true);
    });
  }

  return { active: () => Boolean(state.drive), saveDialog, opened, disconnect };
})();
