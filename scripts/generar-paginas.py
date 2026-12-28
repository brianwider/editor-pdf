#!/usr/bin/env python3
"""Genera las páginas por búsqueda en español, inglés y portugués, y sitemap.xml.

Cada página apunta a una búsqueda concreta de Google con su título, descripción,
pasos y preguntas propias, y manda al editor. Usa el mismo estilo que index.html.
  español:   /editar-texto-pdf/            (y las otras cuatro)
  inglés:    /en/edit-pdf-text/
  portugués: /pt/editar-texto-pdf/
Las tres versiones de cada página se enlazan entre sí con hreflang, para que
Google muestre a cada persona la de su idioma.
Correr desde la raíz del repo:  python3 scripts/generar-paginas.py
(después de scripts/landing-idiomas.py, que arma en/ y pt/)
"""
import html, json, re
from pathlib import Path

BASE = "https://lumo.briloapps.com/"
ROOT = Path(__file__).resolve().parent.parent
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
CSS_ES = re.search(r"<style>(.*?)</style>", INDEX, re.S).group(1)
LANGS = ("es", "en", "pt")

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

# Textos fijos de la página, por idioma.
UI = {
    "es": dict(html_lang="es", og_locale="es_419", nav="Principal", features="Funciones", pricing="Precios",
               open="Abrir el editor", open_free="Abrir el editor gratis", all="Ver todo lo que hace",
               eyebrow="Cómo se hace", steps="Listo en tres pasos", why="Por qué usar este editor",
               faq="Preguntas frecuentes", more="Otras cosas que podés hacer", made="Hecho en Uruguay",
               foot="Pie", editor="Editor", source="Código fuente (AGPL-3.0)", contact="Contacto",
               lang="Idioma"),
    "en": dict(html_lang="en", og_locale="en_US", nav="Main", features="Features", pricing="Pricing",
               open="Open the editor", open_free="Open the editor for free", all="See everything it does",
               eyebrow="How it works", steps="Done in three steps", why="Why use this editor",
               faq="Frequently asked questions", more="Other things you can do", made="Made in Uruguay",
               foot="Footer", editor="Editor", source="Source code (AGPL-3.0)", contact="Contact",
               lang="Language"),
    "pt": dict(html_lang="pt-BR", og_locale="pt_BR", nav="Principal", features="Recursos", pricing="Preços",
               open="Abrir o editor", open_free="Abrir o editor grátis", all="Ver tudo o que ele faz",
               eyebrow="Como fazer", steps="Pronto em três passos", why="Por que usar este editor",
               faq="Perguntas frequentes", more="Outras coisas que você pode fazer", made="Feito no Uruguai",
               foot="Rodapé", editor="Editor", source="Código-fonte (AGPL-3.0)", contact="Contato",
               lang="Idioma"),
}

# Motivos que se repiten en varias páginas.
PRIVADO = {
    "es": ("Tu archivo no se sube", "El PDF se abre y se edita dentro de tu navegador. No pasa por ningún servidor, ni el nuestro ni el de nadie."),
    "en": ("Your file is never uploaded", "The PDF opens and is edited inside your browser. It never goes through a server, ours or anyone else's."),
    "pt": ("Seu arquivo não é enviado", "O PDF abre e é editado dentro do seu navegador. Não passa por nenhum servidor, nem o nosso nem o de ninguém."),
}
GRATIS = {
    "es": ("Gratis y sin cuenta", "Abrís el editor y empezás, sin registrarte ni dejar un mail. La versión gratis descarga hasta 3 PDF por día."),
    "en": ("Free, no account needed", "Open the editor and start, without signing up or giving an email. The free version downloads up to 3 PDFs a day."),
    "pt": ("Grátis e sem conta", "Você abre o editor e começa, sem se cadastrar nem deixar e-mail. A versão grátis baixa até 3 PDFs por dia."),
}
IDIOMA = {
    "es": ("En tu idioma", "Todo el editor está en español, inglés y portugués, con atajos de teclado y deshacer."),
    "en": ("In your language", "The whole editor works in English, Spanish and Portuguese, with keyboard shortcuts and undo."),
    "pt": ("No seu idioma", "Todo o editor está em português, inglês e espanhol, com atalhos de teclado e desfazer."),
}

PAGINAS = [
    {
        "slug": {"es": "editar-texto-pdf", "en": "edit-pdf-text", "pt": "editar-texto-pdf"},
        "es": {
            "short": "Editar texto de un PDF",
            "title": "Editar el texto de un PDF online gratis, sin cambiar la letra",
            "desc": "Cambiá cualquier texto de un PDF haciendo clic encima: se mantiene la letra, el tamaño y el lugar. Gratis, en tu navegador y sin subir tu archivo.",
            "h1": "Editá el texto de un PDF sin que se note el cambio",
            "lead": "Hacé clic en una palabra, un precio o una fecha y escribí encima. El editor respeta la tipografía, el tamaño y la posición del texto original.",
            "pasos": [("Abrí tu PDF", "Arrastralo al editor o elegilo desde tu compu o tu celular."),
                      ("Hacé clic en el texto", "Elegí la herramienta Editar y tocá el texto que querés cambiar."),
                      ("Descargá", "Bajá el PDF corregido, listo para mandar o imprimir.")],
            "why": [("Cambia el texto de verdad", "No pone un parche blanco con texto arriba: reemplaza el texto del documento, así se puede copiar y buscar."), "PRIVADO", "GRATIS"],
            "faq": [("¿Puedo editar un PDF escaneado?", "Si el PDF es una foto o un escaneo, no tiene texto para editar. En ese caso podés tapar una parte con una forma y escribir encima con la herramienta Texto."),
                    ("¿Se mantiene la misma letra?", "Sí, el editor usa la tipografía que trae el PDF. Si una letra no está incluida en el archivo, usa la más parecida."),
                    ("¿Funciona en el celular?", "Sí, funciona en el navegador del celular, aunque en la compu es más cómodo.")],
        },
        "en": {
            "short": "Edit PDF text",
            "title": "Edit PDF text online for free, keeping the same font",
            "desc": "Change any text in a PDF by clicking on it: the font, size and position stay the same. Free, in your browser and without uploading your file.",
            "h1": "Edit the text in a PDF and keep it looking the same",
            "lead": "Click a word, a price or a date and type over it. The editor keeps the typeface, size and position of the original text.",
            "pasos": [("Open your PDF", "Drag it into the editor or pick it from your computer or phone."),
                      ("Click the text", "Choose the Edit tool and tap the text you want to change."),
                      ("Download", "Save the corrected PDF, ready to send or print.")],
            "why": [("It really changes the text", "It doesn't cover the old text with a white box: it replaces the text in the document, so it can still be copied and searched."), "PRIVADO", "GRATIS"],
            "faq": [("Can I edit a scanned PDF?", "A scan or a photo saved as a PDF has no text to edit. In that case you can cover part of the page with a shape and type over it with the Text tool."),
                    ("Does it keep the same font?", "Yes, the editor uses the font embedded in the PDF. If a letter is missing from the file, it uses the closest match."),
                    ("Does it work on my phone?", "Yes, it works in your phone's browser, although a computer is more comfortable.")],
        },
        "pt": {
            "short": "Editar texto de PDF",
            "title": "Editar texto de PDF online grátis, sem mudar a fonte",
            "desc": "Mude qualquer texto de um PDF clicando em cima: a fonte, o tamanho e a posição continuam iguais. Grátis, no navegador e sem enviar seu arquivo.",
            "h1": "Edite o texto de um PDF sem que a mudança apareça",
            "lead": "Clique em uma palavra, um preço ou uma data e escreva por cima. O editor mantém a fonte, o tamanho e a posição do texto original.",
            "pasos": [("Abra seu PDF", "Arraste para o editor ou escolha no computador ou no celular."),
                      ("Clique no texto", "Escolha a ferramenta Editar e toque no texto que quer mudar."),
                      ("Baixe", "Baixe o PDF corrigido, pronto para enviar ou imprimir.")],
            "why": [("Muda o texto de verdade", "Não coloca um remendo branco com texto por cima: substitui o texto do documento, então dá para copiar e pesquisar."), "PRIVADO", "GRATIS"],
            "faq": [("Posso editar um PDF escaneado?", "Um escaneamento ou uma foto salva como PDF não tem texto para editar. Nesse caso, você pode cobrir uma parte da página com uma forma e escrever por cima com a ferramenta Texto."),
                    ("A fonte continua a mesma?", "Sim, o editor usa a fonte que vem no PDF. Se faltar alguma letra no arquivo, ele usa a mais parecida."),
                    ("Funciona no celular?", "Sim, funciona no navegador do celular, embora no computador seja mais confortável.")],
        },
    },
    {
        "slug": {"es": "buscar-y-reemplazar-pdf", "en": "find-and-replace-pdf", "pt": "localizar-e-substituir-pdf"},
        "es": {
            "short": "Buscar y reemplazar en PDF",
            "title": "Buscar y reemplazar texto en un PDF online gratis",
            "desc": "Cambiá una palabra, un nombre o una fecha en todo el PDF de una vez, como en Word. Gratis, en tu navegador y sin subir tu archivo a ningún lado.",
            "h1": "Buscá y reemplazá texto en todo un PDF, como en Word",
            "lead": "¿Cambió el nombre del cliente, el año o un precio? Escribí lo que buscás y por qué lo cambiás, y el editor lo reemplaza en todas las páginas.",
            "pasos": [("Abrí tu PDF", "Arrastralo al editor, se abre en tu navegador."),
                      ("Buscá y reemplazá", "Abrí Buscar y reemplazar (Ctrl+F o ⌘F), escribí el texto viejo y el nuevo."),
                      ("Revisá y descargá", "Mirá cada cambio en la página y bajá el PDF listo.")],
            "why": [("Todas las páginas de una vez", "Ideal para contratos, presupuestos o plantillas que reusás con otros datos."), "PRIVADO", "IDIOMA"],
            "faq": [("¿Respeta el formato?", "Sí, el texto nuevo usa la misma letra, tamaño y lugar que el que reemplaza."),
                    ("¿Puedo deshacer un reemplazo?", "Sí, con Deshacer (Ctrl+Z o ⌘Z) volvés atrás paso a paso."),
                    ("¿Sirve para PDF escaneados?", "No, porque un escaneo es una imagen y no tiene texto para buscar.")],
        },
        "en": {
            "short": "Find and replace in a PDF",
            "title": "Find and replace text in a PDF online for free",
            "desc": "Change a word, a name or a date across the whole PDF at once, just like in Word. Free, in your browser and without uploading your file anywhere.",
            "h1": "Find and replace text across a whole PDF, like in Word",
            "lead": "Did the client's name, the year or a price change? Type what you're looking for and what replaces it, and the editor updates every page.",
            "pasos": [("Open your PDF", "Drag it into the editor and it opens in your browser."),
                      ("Find and replace", "Open Find and replace (Ctrl+F or ⌘F) and type the old text and the new one."),
                      ("Check and download", "Look over each change on the page and save the finished PDF.")],
            "why": [("Every page at once", "Great for contracts, quotes or templates you reuse with different details."), "PRIVADO", "IDIOMA"],
            "faq": [("Does it keep the formatting?", "Yes, the new text uses the same font, size and position as the text it replaces."),
                    ("Can I undo a replacement?", "Yes, Undo (Ctrl+Z or ⌘Z) takes you back one step at a time."),
                    ("Does it work on scanned PDFs?", "No, because a scan is an image and has no text to search.")],
        },
        "pt": {
            "short": "Localizar e substituir em PDF",
            "title": "Localizar e substituir texto em PDF online grátis",
            "desc": "Troque uma palavra, um nome ou uma data no PDF inteiro de uma vez, como no Word. Grátis, no navegador e sem enviar seu arquivo para lugar nenhum.",
            "h1": "Localize e substitua texto em todo o PDF, como no Word",
            "lead": "Mudou o nome do cliente, o ano ou um preço? Escreva o que procura e pelo que vai trocar, e o editor substitui em todas as páginas.",
            "pasos": [("Abra seu PDF", "Arraste para o editor, ele abre no seu navegador."),
                      ("Localize e substitua", "Abra Localizar e substituir (Ctrl+F ou ⌘F) e escreva o texto antigo e o novo."),
                      ("Confira e baixe", "Veja cada mudança na página e baixe o PDF pronto.")],
            "why": [("Todas as páginas de uma vez", "Ideal para contratos, orçamentos ou modelos que você reutiliza com outros dados."), "PRIVADO", "IDIOMA"],
            "faq": [("Mantém a formatação?", "Sim, o texto novo usa a mesma fonte, o mesmo tamanho e a mesma posição do texto que substitui."),
                    ("Posso desfazer uma substituição?", "Sim, com Desfazer (Ctrl+Z ou ⌘Z) você volta passo a passo."),
                    ("Funciona com PDF escaneado?", "Não, porque um escaneamento é uma imagem e não tem texto para procurar.")],
        },
    },
    {
        "slug": {"es": "firmar-pdf", "en": "sign-pdf", "pt": "assinar-pdf"},
        "es": {
            "short": "Firmar PDF",
            "title": "Firmar un PDF online gratis desde el navegador",
            "desc": "Cargá una foto de tu firma y ponela en cualquier PDF en segundos. Sin imprimir el documento y sin subirlo a ningún servidor. Gratis y en tu navegador.",
            "h1": "Firmá un PDF en segundos, sin imprimir ni escanear",
            "lead": "Sacale una foto a tu firma en un papel blanco y cargala una vez: el fondo se quita solo. Ponela donde va y descargá el PDF firmado. Tu documento nunca sale de tu equipo.",
            "pasos": [("Abrí el PDF", "Arrastralo al editor."),
                      ("Cargá tu firma", "Elegí Firma y cargá una foto o imagen de tu firma. Queda guardada en tu navegador para la próxima."),
                      ("Ubicala y descargá", "Hacé clic donde va, ajustá el tamaño y bajá el PDF firmado.")],
            "why": [("Tu firma queda en tu equipo", "La firma se guarda en tu navegador, no en una nube."), "PRIVADO", "GRATIS"],
            "faq": [("¿Es una firma digital con certificado?", "No. Es la imagen de tu firma (firma electrónica simple), la que se usa para presupuestos, recibos, formularios y la mayoría de los trámites del día a día. Para trámites que piden firma digital con certificado, se necesita el certificado del organismo correspondiente."),
                    ("¿Puedo agregar la fecha y mi nombre?", "Sí, con la herramienta Texto escribís lo que quieras en cualquier lugar."),
                    ("¿Puedo firmar varias páginas?", "Sí. Con «Colocar en otras páginas» la repetís en las páginas que elijas.")],
        },
        "en": {
            "short": "Sign a PDF",
            "title": "Sign a PDF online for free, right in your browser",
            "desc": "Upload a photo of your signature and place it on any PDF in seconds. No printing, and the document never goes to a server. Free and in your browser.",
            "h1": "Sign a PDF in seconds, without printing or scanning",
            "lead": "Take a photo of your signature on white paper and load it once: the background is removed for you. Place it where it goes and download the signed PDF. Your document never leaves your device.",
            "pasos": [("Open the PDF", "Drag it into the editor."),
                      ("Add your signature", "Choose Signature and load a photo or image of your signature. It stays saved in your browser for next time."),
                      ("Place it and download", "Click where it goes, adjust the size and save the signed PDF.")],
            "why": [("Your signature stays on your device", "The signature is saved in your browser, not in a cloud."), "PRIVADO", "GRATIS"],
            "faq": [("Is this a certified digital signature?", "No. It's an image of your signature (a simple electronic signature), the kind used for quotes, receipts, forms and most everyday paperwork. When a process requires a certified digital signature, you need a certificate from the issuing authority."),
                    ("Can I add the date and my name?", "Yes, with the Text tool you can type anything anywhere on the page."),
                    ("Can I sign several pages?", "Yes. With “Place on other pages” you repeat it on the pages you choose.")],
        },
        "pt": {
            "short": "Assinar PDF",
            "title": "Assinar PDF online grátis direto no navegador",
            "desc": "Carregue uma foto da sua assinatura e coloque em qualquer PDF em segundos. Sem imprimir o documento e sem enviá-lo a nenhum servidor. Grátis e no navegador.",
            "h1": "Assine um PDF em segundos, sem imprimir nem escanear",
            "lead": "Tire uma foto da sua assinatura em um papel branco e carregue uma vez: o fundo sai sozinho. Coloque onde precisa e baixe o PDF assinado. Seu documento nunca sai do seu aparelho.",
            "pasos": [("Abra o PDF", "Arraste para o editor."),
                      ("Carregue sua assinatura", "Escolha Assinatura e carregue uma foto ou imagem da sua assinatura. Ela fica salva no navegador para a próxima vez."),
                      ("Posicione e baixe", "Clique onde ela vai, ajuste o tamanho e baixe o PDF assinado.")],
            "why": [("Sua assinatura fica no seu aparelho", "A assinatura é salva no seu navegador, não em uma nuvem."), "PRIVADO", "GRATIS"],
            "faq": [("É uma assinatura digital com certificado?", "Não. É a imagem da sua assinatura (assinatura eletrônica simples), a que se usa em orçamentos, recibos, formulários e na maioria dos trâmites do dia a dia. Quando um processo pede assinatura digital com certificado, é preciso o certificado emitido pelo órgão responsável."),
                    ("Posso adicionar a data e meu nome?", "Sim, com a ferramenta Texto você escreve o que quiser em qualquer lugar."),
                    ("Posso assinar várias páginas?", "Sim. Com “Inserir em outras páginas” você repete a assinatura nas páginas que escolher.")],
        },
    },
    {
        "slug": {"es": "unir-y-ordenar-pdf", "en": "merge-and-reorder-pdf", "pt": "juntar-e-organizar-pdf"},
        "es": {
            "short": "Unir y ordenar PDF",
            "title": "Unir PDF y ordenar páginas online gratis",
            "desc": "Uní varios PDF en uno, ordená, girá, duplicá o borrá páginas y numeralas. Gratis, en tu navegador y sin subir tus archivos a ningún servidor.",
            "h1": "Uní PDF y ordená sus páginas en un solo lugar",
            "lead": "Sumá otro PDF al que tenés abierto, ordená las páginas, girá las que están de costado, borrá las que sobran y numeralas.",
            "pasos": [("Abrí el primer PDF", "Arrastralo al editor."),
                      ("Sumá y ordená", "Desde Más opciones sumá otro PDF. Arrastrá las miniaturas para ordenar, y girá, duplicá o borrá páginas."),
                      ("Descargá", "Bajá un solo PDF con todo en orden.")],
            "why": [("Además lo podés editar", "Después de unirlo, corregí textos, firmá o resaltá en el mismo lugar."), "PRIVADO", "GRATIS"],
            "faq": [("¿Hay un límite de páginas?", "No ponemos límite. Con archivos muy grandes, depende de la memoria de tu equipo."),
                    ("¿Puedo numerar las páginas?", "Sí, el editor agrega números de página automáticamente."),
                    ("¿Se pierde calidad?", "No, las páginas se copian tal cual, sin volver a comprimir.")],
        },
        "en": {
            "short": "Merge and reorder PDFs",
            "title": "Merge PDF files and reorder pages online for free",
            "desc": "Combine several PDFs into one, then reorder, rotate, duplicate or delete pages and number them. Free, in your browser and without uploading your files.",
            "h1": "Merge PDFs and reorder their pages in one place",
            "lead": "Add another PDF to the one you have open, put the pages in order, rotate the sideways ones, delete the ones you don't need and number them.",
            "pasos": [("Open the first PDF", "Drag it into the editor."),
                      ("Add and reorder", "From More options, add another PDF. Drag the thumbnails to reorder, and rotate, duplicate or delete pages."),
                      ("Download", "Save a single PDF with everything in order.")],
            "why": [("You can edit it too", "Once it's merged, fix text, sign or highlight in the same place."), "PRIVADO", "GRATIS"],
            "faq": [("Is there a page limit?", "We don't set one. With very large files, it depends on your device's memory."),
                    ("Can I number the pages?", "Yes, the editor adds page numbers automatically."),
                    ("Will the quality drop?", "No, pages are copied as they are, without compressing them again.")],
        },
        "pt": {
            "short": "Juntar e organizar PDF",
            "title": "Juntar PDF e organizar páginas online grátis",
            "desc": "Junte vários PDFs em um só, organize, gire, duplique ou apague páginas e numere. Grátis, no navegador e sem enviar seus arquivos para nenhum servidor.",
            "h1": "Junte PDFs e organize as páginas em um só lugar",
            "lead": "Adicione outro PDF ao que está aberto, coloque as páginas em ordem, gire as que estão de lado, apague as que sobram e numere.",
            "pasos": [("Abra o primeiro PDF", "Arraste para o editor."),
                      ("Adicione e organize", "Em Mais opções, adicione outro PDF. Arraste as miniaturas para organizar e gire, duplique ou apague páginas."),
                      ("Baixe", "Baixe um único PDF com tudo em ordem.")],
            "why": [("Dá para editar também", "Depois de juntar, corrija textos, assine ou destaque no mesmo lugar."), "PRIVADO", "GRATIS"],
            "faq": [("Existe limite de páginas?", "Não colocamos limite. Com arquivos muito grandes, depende da memória do seu aparelho."),
                    ("Posso numerar as páginas?", "Sim, o editor adiciona os números de página automaticamente."),
                    ("A qualidade diminui?", "Não, as páginas são copiadas como estão, sem comprimir de novo.")],
        },
    },
    {
        "slug": {"es": "editar-pdf-sin-subir", "en": "edit-pdf-without-uploading", "pt": "editar-pdf-sem-enviar"},
        "es": {
            "short": "Editar PDF sin subirlo",
            "title": "Editor de PDF que no sube tus archivos: privado y gratis",
            "desc": "Editá, firmá y uní PDF sin subirlos a ningún servidor: todo pasa en tu navegador. Ideal para contratos, recibos y documentos con datos personales.",
            "h1": "Editá tus PDF sin subirlos a ningún lado",
            "lead": "La mayoría de los editores online suben tu archivo a sus servidores. Este no: el PDF se abre y se edita dentro de tu navegador, y podés comprobarlo porque el código es abierto.",
            "pasos": [("Abrí el editor", "La primera vez descarga el motor de edición a tu navegador."),
                      ("Editá en tu equipo", "Tu PDF se abre y se procesa en tu compu o tu celular, no en un servidor."),
                      ("Descargá", "El archivo final se genera en tu compu.")],
            "why": [("Código abierto", "Cualquiera puede revisar el código en GitHub (licencia AGPL-3.0) y ver que el PDF no se envía."),
                    ("Para documentos sensibles", "Contratos, recibos de sueldo, documentos de identidad o historias clínicas no pasan por servidores ajenos."), "IDIOMA"],
            "faq": [("¿Cómo sé que no se sube?", "El editor corre con Pyodide y PyMuPDF dentro del navegador, y el código es abierto: cualquiera puede revisar que el PDF no se envía."),
                    ("¿Qué datos salen a internet?", "La descarga del editor la primera vez que lo abrís, un número al azar de tu equipo para contar las descargas gratis, contadores de uso sin tu nombre ni tu PDF (tu conexión y tu navegador se guardan como un código que se borra a los 14 días) y, si tenés Pro, la verificación de tu clave. Nada de eso incluye tu PDF."),
                    ("¿Dónde queda guardada mi firma?", "En el almacenamiento de tu navegador, en tu equipo. Si borrás los datos del sitio, se borra.")],
        },
        "en": {
            "short": "Edit a PDF without uploading it",
            "title": "A PDF editor that never uploads your files: private and free",
            "desc": "Edit, sign and merge PDFs without uploading them to any server: everything happens in your browser. Ideal for contracts, receipts and personal documents.",
            "h1": "Edit your PDFs without uploading them anywhere",
            "lead": "Most online editors upload your file to their servers. This one doesn't: the PDF opens and is edited inside your browser, and you can check it yourself because the code is open source.",
            "pasos": [("Open the editor", "The first time, it downloads the editing engine into your browser."),
                      ("Edit on your device", "Your PDF opens and is processed on your computer or phone, not on a server."),
                      ("Download", "The final file is created on your device.")],
            "why": [("Open source", "Anyone can review the code on GitHub (AGPL-3.0 license) and see that the PDF is never sent."),
                    ("For sensitive documents", "Contracts, payslips, ID documents or medical records never pass through someone else's servers."), "IDIOMA"],
            "faq": [("How do I know it isn't uploaded?", "The editor runs with Pyodide and PyMuPDF inside your browser, and the code is open: anyone can check that the PDF is never sent."),
                    ("What data goes online?", "The editor download the first time you open it, a random number for your device to count free downloads, usage counters without your name or your PDF (your connection and browser are stored as a code that is deleted after 14 days) and, if you have Pro, the check of your key. None of it includes your PDF."),
                    ("Where is my signature saved?", "In your browser's storage, on your device. If you clear the site's data, it's deleted.")],
        },
        "pt": {
            "short": "Editar PDF sem enviar",
            "title": "Editor de PDF que não envia seus arquivos: privado e grátis",
            "desc": "Edite, assine e junte PDFs sem enviá-los a nenhum servidor: tudo acontece no seu navegador. Ideal para contratos, recibos e documentos pessoais.",
            "h1": "Edite seus PDFs sem enviá-los para lugar nenhum",
            "lead": "A maioria dos editores online envia seu arquivo para os servidores deles. Este não: o PDF abre e é editado dentro do seu navegador, e você pode conferir porque o código é aberto.",
            "pasos": [("Abra o editor", "Na primeira vez, ele baixa o motor de edição para o seu navegador."),
                      ("Edite no seu aparelho", "Seu PDF abre e é processado no seu computador ou celular, não em um servidor."),
                      ("Baixe", "O arquivo final é gerado no seu aparelho.")],
            "why": [("Código aberto", "Qualquer pessoa pode revisar o código no GitHub (licença AGPL-3.0) e ver que o PDF não é enviado."),
                    ("Para documentos sensíveis", "Contratos, holerites, documentos de identidade ou prontuários médicos não passam por servidores de terceiros."), "IDIOMA"],
            "faq": [("Como sei que não é enviado?", "O editor roda com Pyodide e PyMuPDF dentro do navegador, e o código é aberto: qualquer pessoa pode conferir que o PDF não é enviado."),
                    ("Que dados vão para a internet?", "O download do editor na primeira vez que você abre, um número aleatório do seu aparelho para contar os downloads grátis, contadores de uso sem seu nome nem seu PDF (sua conexão e seu navegador são guardados como um código que é apagado em 14 dias) e, se você tem Pro, a verificação da sua chave. Nada disso inclui seu PDF."),
                    ("Onde fica salva minha assinatura?", "No armazenamento do seu navegador, no seu aparelho. Se você apagar os dados do site, ela é apagada.")],
        },
    },
]

COMUNES = {"PRIVADO": PRIVADO, "GRATIS": GRATIS, "IDIOMA": IDIOMA}
STEP_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 15h6"/></svg>'
e = html.escape

# Páginas de privacidad, términos y ayuda (las arma scripts/legales.py).
LEGALES = {
    "privacidad": {"es": "/privacidad/", "en": "/en/privacy/", "pt": "/pt/privacidade/"},
    "terminos": {"es": "/terminos/", "en": "/en/terms/", "pt": "/pt/termos/"},
    "ayuda": {"es": "/ayuda/", "en": "/en/help/", "pt": "/pt/ajuda/"},
}
LEGALES_PIE = {
    "es": {"privacidad": "Privacidad", "terminos": "Términos", "ayuda": "Ayuda"},
    "en": {"privacidad": "Privacy", "terminos": "Terms", "ayuda": "Help"},
    "pt": {"privacidad": "Privacidade", "terminos": "Termos", "ayuda": "Ajuda"},
}


def pie_legal(lang, sub):
    return "\n".join(f'      <a href="{sub}{LEGALES[k][lang].lstrip("/")}">{LEGALES_PIE[lang][k]}</a>' for k in LEGALES)


def ruta(p, lang):
    """Ruta desde la raíz del sitio, como /firmar-pdf/ o /en/sign-pdf/."""
    return ("/" if lang == "es" else f"/{lang}/") + p["slug"][lang] + "/"


def inicio(lang):
    return "/" if lang == "es" else f"/{lang}/"


def url(path):
    return BASE + path.lstrip("/")


def alternativas(paths):
    """<link hreflang> para las tres versiones, con el español como predeterminado."""
    links = "".join(f'<link rel="alternate" hreflang="{l}" href="{url(paths[l])}">\n' for l in LANGS)
    return links + f'<link rel="alternate" hreflang="x-default" href="{url(paths["es"])}">\n'


def auto_idioma(paths, lang):
    """Abre la versión en el idioma de la persona. En la página en español usa lo que
    eligió antes o el idioma del navegador; en inglés y portugués, solo lo que eligió
    antes (si llegó desde Google en ese idioma, se queda). Los buscadores no se mueven."""
    alt = json.dumps(paths)
    return f"""<script>
  (function () {{
    try {{
      if (location.hostname !== 'lumo.briloapps.com') return;
      if (/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent)) return;
      var alt = {alt};
      var lang = localStorage.getItem('lumo.lang');
      if (!lang && '{lang}' === 'es') lang = (navigator.languages || [navigator.language || ''])
        .map(function (t) {{ return String(t).slice(0, 2).toLowerCase(); }})
        .filter(function (c) {{ return alt[c]; }})[0] || 'en';
      if (lang && lang !== '{lang}' && alt[lang]) location.replace(alt[lang] + location.hash);
    }} catch (error) {{ /* se queda en este idioma */ }}
  }})();
</script>
"""


def selector(paths, lang):
    t = UI[lang]
    opts = "".join(f'<option value="{l}"{" selected" if l == lang else ""}>{l.upper()}</option>' for l in LANGS)
    return f'<select class="lang" aria-label="{t["lang"]}" data-lang-pick data-alt=\'{json.dumps(paths)}\'>{opts}</select>'


SELECTOR_JS = """<script>
  document.querySelectorAll('[data-lang-pick]').forEach(function (select) {
    select.addEventListener('change', function () {
      try { localStorage.setItem('lumo.lang', select.value); } catch (error) { /* nada */ }
      location.href = JSON.parse(select.dataset.alt)[select.value];
    });
  });
</script>"""


def herramientas(actual, lang, sub):
    links = "".join(f'<a href="{sub}{ruta(p, lang).lstrip("/")}">{e(p[lang]["short"])}</a>' for p in PAGINAS if p is not actual)
    return f'<div class="tools-list">{links}</div>'


def pagina(p, lang):
    t, c = UI[lang], p[lang]
    paths = {l: ruta(p, l) for l in LANGS}
    me = url(paths[lang])
    sub = "../" if lang == "es" else "../../"           # hasta la raíz del sitio
    editor = f"{sub}editor/" + ("" if lang == "es" else f"?lang={lang}")
    home = "../"                                          # inicio en este idioma
    why_items = [COMUNES[w][lang] if isinstance(w, str) else w for w in c["why"]]
    css = CSS_ES.replace("url('editor/fonts/", f"url('{sub}editor/fonts/")
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": t["html_lang"], "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in c["faq"]]}
    howto_ld = {"@context": "https://schema.org", "@type": "HowTo", "name": c["h1"], "inLanguage": t["html_lang"],
                "step": [{"@type": "HowToStep", "position": i + 1, "name": n, "text": d} for i, (n, d) in enumerate(c["pasos"])]}
    crumbs_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Brilo Lumo", "item": url(inicio(lang))},
        {"@type": "ListItem", "position": 2, "name": c["short"], "item": me}]}
    og_alt = "".join(f'<meta property="og:locale:alternate" content="{UI[l]["og_locale"]}">\n' for l in LANGS if l != lang)
    pasos = "".join(f'<div class="step"><h3>{e(n)}</h3><p>{e(d)}</p></div>' for n, d in c["pasos"])
    why = "".join(f'<div><h3>{e(n)}</h3><p>{e(d)}</p></div>' for n, d in why_items)
    faq = "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in c["faq"])
    return f"""<!doctype html>
<html lang="{t["html_lang"]}">
<head>
<meta charset="utf-8">
<script>if(location.hostname==='brianwider.github.io')document.write('<script src="/editor-pdf/mudanza.js"></'+'script>')</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(c["title"])}</title>
<meta name="description" content="{e(c["desc"])}">
<link rel="canonical" href="{me}">
{alternativas(paths)}{auto_idioma(paths, lang)}<meta name="theme-color" content="#2b4fe0">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Lumo">
<meta property="og:type" content="website">
<meta property="og:locale" content="{t["og_locale"]}">
{og_alt}<meta property="og:site_name" content="Brilo Lumo">
<meta property="og:url" content="{me}">
<meta property="og:title" content="{e(c["title"])}">
<meta property="og:description" content="{e(c["desc"])}">
<meta property="og:image" content="{BASE}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{sub}favicon.svg" type="image/svg+xml">
<style>{css}{EXTRA_CSS}</style>
<script type="application/ld+json">{json.dumps(howto_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(crumbs_ld, ensure_ascii=False)}</script>
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="brand" href="{home}"><i>{STEP_ICON}</i>Brilo Lumo</a>
    <nav class="links" aria-label="{t["nav"]}">
      <a href="{home}#funciones">{t["features"]}</a>
      <a href="{home}#precios">{t["pricing"]}</a>
      {selector(paths, lang)}
      <a class="btn primary small" href="{editor}">{t["open"]}</a>
    </nav>
  </div>
</header>
<main>
  <div class="hero slim"><div class="wrap"><div>
    <h1>{e(c["h1"])}</h1>
    <p class="lead">{e(c["lead"])}</p>
    <div class="cta"><a class="btn primary big" href="{editor}">{t["open_free"]}</a><a class="btn big" href="{home}">{t["all"]}</a></div>
  </div></div></div>
  <section><div class="wrap">
    <p class="eyebrow">{t["eyebrow"]}</p>
    <h2>{t["steps"]}</h2>
    <div class="steps">{pasos}</div>
  </div></section>
  <section style="padding-top:0"><div class="wrap">
    <h2>{t["why"]}</h2>
    <div class="why">{why}</div>
  </div></section>
  <section class="faq" style="padding-top:0"><div class="wrap" style="max-width:820px">
    <h2>{t["faq"]}</h2>
    {faq}
  </div></section>
  <section class="center" style="padding-top:0"><div class="wrap">
    <h2>{t["more"]}</h2>
    {herramientas(p, lang, sub)}
    <p style="margin-top:36px"><a class="btn primary big" href="{editor}">{t["open_free"]}</a></p>
  </div></section>
</main>
<footer>
  <div class="wrap">
    <span>Brilo Lumo · {t["made"]}</span>
    <nav aria-label="{t["foot"]}">
      <a href="{editor}">{t["editor"]}</a>
      <a href="{home}#precios">{t["pricing"]}</a>
{pie_legal(lang, sub)}
      <a href="https://github.com/brianwider/editor-pdf">{t["source"]}</a>
      <a href="https://github.com/brianwider/editor-pdf/issues">{t["contact"]}</a>
    </nav>
  </div>
</footer>
{SELECTOR_JS}
<script src="{sub}install.js"></script>
</body>
</html>
"""


def sitemap():
    grupos = [{l: inicio(l) for l in LANGS}] + [{l: ruta(p, l) for l in LANGS} for p in PAGINAS] + list(LEGALES.values())
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for g in grupos:
        alts = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{l}" href="{url(g[l])}"/>' for l in LANGS)
        alts += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{url(g["es"])}"/>'
        for l in LANGS:
            out.append(f"  <url>\n    <loc>{url(g[l])}</loc>{alts}\n  </url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def main():
    for p in PAGINAS:
        for lang in LANGS:
            d = ROOT / ruta(p, lang).strip("/")
            d.mkdir(parents=True, exist_ok=True)
            (d / "index.html").write_text(pagina(p, lang), encoding="utf-8")
    (ROOT / "sitemap.xml").write_text(sitemap(), encoding="utf-8")
    print(f"{len(PAGINAS) * len(LANGS)} páginas + sitemap.xml")


if __name__ == "__main__":
    main()
