#!/usr/bin/env python3
"""Genera las páginas por búsqueda (editar-texto-pdf/, firmar-pdf/, ...) y sitemap.xml.

Cada página apunta a una búsqueda concreta de Google con su título, descripción,
pasos y preguntas propias, y manda al editor. Usa el mismo estilo que index.html.
Correr desde la raíz del repo:  python3 scripts/generar-paginas.py
"""
import html, json, re
from pathlib import Path

BASE = "https://lumo.briloapps.com/"
ROOT = Path(__file__).resolve().parent.parent
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
CSS = re.search(r"<style>(.*?)</style>", INDEX, re.S).group(1).replace("url('editor/fonts/", "url('../editor/fonts/")

EXTRA_CSS = """
  .hero.slim .wrap { grid-template-columns: 1fr; max-width: 820px; }
  .hero.slim h1 { font-size: clamp(34px, 5vw, 54px); }
  .why { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .why div { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 24px; }
  .why h3 { margin: 0 0 6px; font-size: 18px; }
  .why p { margin: 0; color: var(--muted); }
  .faq details { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 16px 20px; margin-bottom: 10px; }
  .faq summary { font-weight: 600; cursor: pointer; }
  .faq p { color: var(--muted); margin: 10px 0 0; }
  .tools-list { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 18px; }
  .tools-list a { padding: 8px 14px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); text-decoration: none; color: var(--ink); font-size: 14px; }
  @media (max-width: 800px) { .why, .steps { grid-template-columns: 1fr; } .links a:not(.btn) { display: none; } }
"""

PRIVADO = ("Tu archivo no se sube", "El PDF se abre y se edita dentro de tu navegador. No pasa por ningún servidor, ni el nuestro ni el de nadie.")
GRATIS = ("Gratis y sin cuenta", "Abrís el editor y empezás, sin registrarte ni dejar un mail. La versión gratis descarga hasta 3 PDF por día.")
ESPANOL = ("En español", "Todo el editor está en español, con atajos de teclado y deshacer.")

PAGINAS = [
    {
        "slug": "editar-texto-pdf",
        "title": "Editar el texto de un PDF online gratis, sin cambiar la letra",
        "desc": "Cambiá cualquier texto de un PDF haciendo clic encima: se mantiene la letra, el tamaño y el lugar. Gratis, en español y sin subir tu archivo.",
        "h1": "Editá el texto de un PDF sin que se note el cambio",
        "lead": "Hacé clic en una palabra, un precio o una fecha y escribí encima. El editor respeta la tipografía, el tamaño y la posición del texto original.",
        "pasos": [("Abrí tu PDF", "Arrastralo al editor o elegilo desde tu compu o tu celular."),
                  ("Hacé clic en el texto", "Elegí la herramienta Editar y tocá el texto que querés cambiar."),
                  ("Descargá", "Bajá el PDF corregido, listo para mandar o imprimir.")],
        "why": [("Cambia el texto de verdad", "No pone un parche blanco con texto arriba: reemplaza el texto del documento, así se puede copiar y buscar."), PRIVADO, GRATIS],
        "faq": [("¿Puedo editar un PDF escaneado?", "Si el PDF es una foto o un escaneo, no tiene texto para editar. En ese caso podés tapar una parte con una forma y escribir encima con la herramienta Texto."),
                ("¿Se mantiene la misma letra?", "Sí, el editor usa la tipografía que trae el PDF. Si una letra no está incluida en el archivo, usa la más parecida."),
                ("¿Funciona en el celular?", "Sí, funciona en el navegador del celular, aunque en la compu es más cómodo.")],
    },
    {
        "slug": "buscar-y-reemplazar-pdf",
        "title": "Buscar y reemplazar texto en un PDF online gratis",
        "desc": "Cambiá una palabra, un nombre o una fecha en todo el PDF de una vez, como en Word. Gratis, en español y sin subir tu archivo a ningún lado.",
        "h1": "Buscá y reemplazá texto en todo un PDF, como en Word",
        "lead": "¿Cambió el nombre del cliente, el año o un precio? Escribí lo que buscás y por qué lo cambiás, y el editor lo reemplaza en todas las páginas.",
        "pasos": [("Abrí tu PDF", "Arrastralo al editor, se abre en tu navegador."),
                  ("Buscá y reemplazá", "Abrí Buscar y reemplazar (Ctrl+F o ⌘F), escribí el texto viejo y el nuevo."),
                  ("Revisá y descargá", "Mirá cada cambio en la página y bajá el PDF listo.")],
        "why": [("Todas las páginas de una vez", "Ideal para contratos, presupuestos o plantillas que reusás con otros datos."), PRIVADO, ESPANOL],
        "faq": [("¿Respeta el formato?", "Sí, el texto nuevo usa la misma letra, tamaño y lugar que el que reemplaza."),
                ("¿Puedo deshacer un reemplazo?", "Sí, con Deshacer (Ctrl+Z o ⌘Z) volvés atrás paso a paso."),
                ("¿Sirve para PDF escaneados?", "No, porque un escaneo es una imagen y no tiene texto para buscar.")],
    },
    {
        "slug": "firmar-pdf",
        "title": "Firmar un PDF online gratis desde el navegador",
        "desc": "Cargá una foto de tu firma y ponela en cualquier PDF en segundos. Sin imprimir el documento y sin subirlo a ningún servidor. Gratis y en español.",
        "h1": "Firmá un PDF en segundos, sin imprimir ni escanear",
        "lead": "Sacale una foto a tu firma en un papel blanco y cargala una vez: el fondo se quita solo. Ponela donde va y descargá el PDF firmado. Tu documento nunca sale de tu equipo.",
        "pasos": [("Abrí el PDF", "Arrastralo al editor."),
                  ("Cargá tu firma", "Elegí Firma y cargá una foto o imagen de tu firma. Queda guardada en tu navegador para la próxima."),
                  ("Ubicala y descargá", "Hacé clic donde va, ajustá el tamaño y bajá el PDF firmado.")],
        "why": [("Tu firma queda en tu equipo", "La firma se guarda en tu navegador, no en una nube."), PRIVADO, GRATIS],
        "faq": [("¿Es una firma digital con certificado?", "No. Es la imagen de tu firma (firma electrónica simple), la que se usa para presupuestos, recibos, formularios y la mayoría de los trámites del día a día. Para trámites que piden firma digital con certificado, se necesita el certificado del organismo correspondiente."),
                ("¿Puedo agregar la fecha y mi nombre?", "Sí, con la herramienta Texto escribís lo que quieras en cualquier lugar."),
                ("¿Puedo firmar varias páginas?", "Sí. Con «Colocar en otras páginas» la repetís en las páginas que elijas.")],
    },
    {
        "slug": "unir-y-ordenar-pdf",
        "title": "Unir PDF y ordenar páginas online gratis",
        "desc": "Uní varios PDF en uno, ordená, girá, duplicá o borrá páginas y numeralas. Gratis, en español y sin subir tus archivos a ningún servidor.",
        "h1": "Uní PDF y ordená sus páginas en un solo lugar",
        "lead": "Sumá otro PDF al que tenés abierto, ordená las páginas, girá las que están de costado, borrá las que sobran y numeralas.",
        "pasos": [("Abrí el primer PDF", "Arrastralo al editor."),
                  ("Sumá y ordená", "Desde Más opciones sumá otro PDF. Arrastrá las miniaturas para ordenar, y girá, duplicá o borrá páginas."),
                  ("Descargá", "Bajá un solo PDF con todo en orden.")],
        "why": [("Además lo podés editar", "Después de unirlo, corregí textos, firmá o resaltá en el mismo lugar."), PRIVADO, GRATIS],
        "faq": [("¿Hay un límite de páginas?", "No ponemos límite. Con archivos muy grandes, depende de la memoria de tu equipo."),
                ("¿Puedo numerar las páginas?", "Sí, el editor agrega números de página automáticamente."),
                ("¿Se pierde calidad?", "No, las páginas se copian tal cual, sin volver a comprimir.")],
    },
    {
        "slug": "editar-pdf-sin-subir",
        "title": "Editor de PDF que no sube tus archivos: privado y gratis",
        "desc": "Editá, firmá y uní PDF sin subirlos a ningún servidor: todo pasa en tu navegador. Ideal para contratos, recibos y documentos con datos personales.",
        "h1": "Editá tus PDF sin subirlos a ningún lado",
        "lead": "La mayoría de los editores online suben tu archivo a sus servidores. Este no: el PDF se abre y se edita dentro de tu navegador, y podés comprobarlo porque el código es abierto.",
        "pasos": [("Abrí el editor", "La primera vez descarga el motor de edición a tu navegador."),
                  ("Editá en tu equipo", "Tu PDF se abre y se procesa en tu compu o tu celular, no en un servidor."),
                  ("Descargá", "El archivo final se genera en tu compu.")],
        "why": [("Código abierto", "Cualquiera puede revisar el código en GitHub (licencia AGPL-3.0) y ver que el PDF no se envía."),
                ("Para documentos sensibles", "Contratos, recibos de sueldo, documentos de identidad o historias clínicas no pasan por servidores ajenos."), ESPANOL],
        "faq": [("¿Cómo sé que no se sube?", "El editor corre con Pyodide y PyMuPDF dentro del navegador, y el código es abierto: cualquiera puede revisar que el PDF no se envía."),
                ("¿Qué datos salen a internet?", "La descarga del editor la primera vez que lo abrís y, si tenés Pro, la verificación de tu clave con Polar. Ninguna de las dos incluye tu PDF."),
                ("¿Dónde queda guardada mi firma?", "En el almacenamiento de tu navegador, en tu equipo. Si borrás los datos del sitio, se borra.")],
    },
]

STEP_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 15h6"/></svg>'
e = html.escape


def herramientas(actual):
    links = "".join(f'<a href="../{p["slug"]}/">{e(p["h1"].split(",")[0])}</a>' for p in PAGINAS if p["slug"] != actual)
    return f'<div class="tools-list">{links}</div>'


def pagina(p):
    url = f'{BASE}{p["slug"]}/'
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]}
    howto_ld = {"@context": "https://schema.org", "@type": "HowTo", "name": p["h1"], "inLanguage": "es",
                "step": [{"@type": "HowToStep", "name": t, "text": d} for t, d in p["pasos"]]}
    pasos = "".join(f'<div class="step"><h3>{e(t)}</h3><p>{e(d)}</p></div>' for t, d in p["pasos"])
    why = "".join(f'<div><h3>{e(t)}</h3><p>{e(d)}</p></div>' for t, d in p["why"])
    faq = "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in p["faq"])
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<script>if(location.hostname==='brianwider.github.io')document.write('<script src="/editor-pdf/mudanza.js"></'+'script>')</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p["title"])}</title>
<meta name="description" content="{e(p["desc"])}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#2b4fe0">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Lumo">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_419">
<meta property="og:site_name" content="Brilo Lumo">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(p["title"])}">
<meta property="og:description" content="{e(p["desc"])}">
<meta property="og:image" content="{BASE}og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<style>{CSS}{EXTRA_CSS}</style>
<script type="application/ld+json">{json.dumps(howto_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="brand" href="../"><i>{STEP_ICON}</i>Brilo Lumo</a>
    <nav class="links" aria-label="Principal">
      <a href="../#funciones">Funciones</a>
      <a href="../#precios">Precios</a>
      <a class="btn primary small" href="../editor/">Abrir el editor</a>
    </nav>
  </div>
</header>
<main>
  <div class="hero slim"><div class="wrap"><div>
    <h1>{e(p["h1"])}</h1>
    <p class="lead">{e(p["lead"])}</p>
    <div class="cta"><a class="btn primary big" href="../editor/">Abrir el editor gratis</a><a class="btn big" href="../">Ver todo lo que hace</a></div>
  </div></div></div>
  <section><div class="wrap">
    <p class="eyebrow">Cómo se hace</p>
    <h2>Listo en tres pasos</h2>
    <div class="steps">{pasos}</div>
  </div></section>
  <section style="padding-top:0"><div class="wrap">
    <h2>Por qué usar este editor</h2>
    <div class="why">{why}</div>
  </div></section>
  <section class="faq" style="padding-top:0"><div class="wrap" style="max-width:820px">
    <h2>Preguntas frecuentes</h2>
    {faq}
  </div></section>
  <section class="center" style="padding-top:0"><div class="wrap">
    <h2>Otras cosas que podés hacer</h2>
    {herramientas(p["slug"])}
    <p style="margin-top:36px"><a class="btn primary big" href="../editor/">Abrir el editor gratis</a></p>
  </div></section>
</main>
<footer>
  <div class="wrap">
    <span>Brilo Lumo · Hecho en Uruguay</span>
    <nav aria-label="Pie">
      <a href="../editor/">Editor</a>
      <a href="../#precios">Precios</a>
      <a href="https://github.com/brianwider/editor-pdf">Código fuente (AGPL-3.0)</a>
      <a href="https://github.com/brianwider/editor-pdf/issues">Contacto</a>
    </nav>
  </div>
</footer>
<script src="../install.js"></script>
</body>
</html>
"""


def main():
    for p in PAGINAS:
        d = ROOT / p["slug"]
        d.mkdir(exist_ok=True)
        (d / "index.html").write_text(pagina(p), encoding="utf-8")
    urls = [BASE, f"{BASE}en/", f"{BASE}pt/"] + [f'{BASE}{p["slug"]}/' for p in PAGINAS]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm += "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n"
    (ROOT / "sitemap.xml").write_text(sm, encoding="utf-8")
    print(f"{len(PAGINAS)} páginas + sitemap.xml")


if __name__ == "__main__":
    main()
