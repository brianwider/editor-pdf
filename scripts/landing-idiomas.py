#!/usr/bin/env python3
"""Genera la página de inicio en inglés (en/) y portugués (pt/) a partir de index.html.

index.html (español) es la original. Este script copia esa página, cambia cada
texto por su traducción y ajusta las rutas para que funcionen desde una carpeta.
Si un texto de la lista ya no está en index.html (porque cambió), el script
avisa y no escribe nada: hay que actualizar la traducción.
Correr desde la raíz del repo:  python3 scripts/landing-idiomas.py
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ES = (ROOT / "index.html").read_text(encoding="utf-8")

# Ajustes de rutas y datos de la página (no son textos que se lean).
def tecnico(lang):
    loc = {"en": "en_US", "pt": "pt_BR"}[lang]
    html_lang = {"en": "en", "pt": "pt-BR"}[lang]
    return [
        ('<html lang="es">', f'<html lang="{html_lang}">'),
        ('<link rel="canonical" href="https://lumo.briloapps.com/">', f'<link rel="canonical" href="https://lumo.briloapps.com/{lang}/">'),
        ('<meta property="og:url" content="https://lumo.briloapps.com/">', f'<meta property="og:url" content="https://lumo.briloapps.com/{lang}/">'),
        ('<meta property="og:locale" content="es_419">\n<meta property="og:locale:alternate" content="en_US">\n<meta property="og:locale:alternate" content="pt_BR">',
         f'<meta property="og:locale" content="{loc}">\n' + "".join(f'<meta property="og:locale:alternate" content="{o}">\n' for o in ("es_419", "en_US", "pt_BR") if o != loc).rstrip("\n")),
        ('"url": "https://lumo.briloapps.com/"', f'"url": "https://lumo.briloapps.com/{lang}/"'),
        ('"inLanguage": "es"', f'"inLanguage": "{html_lang}"'),
        ("url('editor/fonts/", "url('../editor/fonts/"),
        ('href="editor/"', f'href="../editor/?lang={lang}"'),
        ('<script src="ventas.js"></script>', '<script src="../ventas.js"></script>'),
        ('<script src="install.js"></script>', '<script src="../install.js"></script>'),
        ('<option value="es" selected>ES</option>', '<option value="es">ES</option>'),
        (f'<option value="{lang}">{lang.upper()}</option>', f'<option value="{lang}" selected>{lang.upper()}</option>'),
    ]

# [español, inglés, portugués]. Los más largos van primero.
TEXTOS = [
    ('<title>Editar PDF online gratis, escribiendo encima | Brilo Lumo</title>',
     '<title>Edit PDF online free, by typing right on it | Brilo Lumo</title>',
     '<title>Editar PDF online grátis, escrevendo por cima | Brilo Lumo</title>'),
    ('content="Editá el texto de cualquier PDF, firmalo y descargalo, desde el navegador y sin subir tu archivo a ningún lado. Gratis y sin cuenta."',
     'content="Edit the text of any PDF, sign it and download it, right in your browser and without uploading your file anywhere. Free, no account needed."',
     'content="Edite o texto de qualquer PDF, assine e baixe, direto no navegador e sem enviar seu arquivo para lugar nenhum. Grátis e sem conta."'),
    ('content="Brilo Lumo: un presupuesto con el total corregido escribiendo encima"',
     'content="Brilo Lumo: a quote with its total fixed by typing over it"',
     'content="Brilo Lumo: um orçamento com o total corrigido escrevendo por cima"'),
    ('"description": "Brilo Lumo es un editor de PDF en el navegador: editá el texto original, firmá, agregá texto e imágenes, resaltá y ordená páginas sin subir tu archivo."',
     '"description": "Brilo Lumo is a PDF editor that runs in your browser: edit the original text, sign, add text and images, highlight and reorder pages without uploading your file."',
     '"description": "Brilo Lumo é um editor de PDF no navegador: edite o texto original, assine, adicione textos e imagens, destaque e organize páginas sem enviar seu arquivo."'),
    ('<meta property="og:title" content="Brilo Lumo: cambiá cualquier PDF escribiendo encima">',
     '<meta property="og:title" content="Brilo Lumo: edit any PDF by typing right on it">',
     '<meta property="og:title" content="Brilo Lumo: mude qualquer PDF escrevendo por cima">'),
    ('<meta property="og:description" content="Editá, firmá y descargá PDFs sin subir tu archivo a ningún lado.">',
     '<meta property="og:description" content="Edit, sign and download PDFs without uploading your file anywhere.">',
     '<meta property="og:description" content="Edite, assine e baixe PDFs sem enviar seu arquivo para lugar nenhum.">'),
    ('aria-label="Principal"', 'aria-label="Main"', 'aria-label="Principal"'),
    ('<a href="#como">Cómo funciona</a>', '<a href="#como">How it works</a>', '<a href="#como">Como funciona</a>'),
    ('<a href="#funciones">Funciones</a>', '<a href="#funciones">Features</a>', '<a href="#funciones">Recursos</a>'),
    ('<a href="#precios">Precios</a>', '<a href="#precios">Pricing</a>', '<a href="#precios">Preços</a>'),
    ('<a href="#preguntas">Preguntas</a>', '<a href="#preguntas">FAQ</a>', '<a href="#preguntas">Perguntas</a>'),
    ('aria-label="Idioma" data-lang-pick', 'aria-label="Language" data-lang-pick', 'aria-label="Idioma" data-lang-pick'),
    ('>Abrir el editor</a>', '>Open the editor</a>', '>Abrir o editor</a>'),
    ('<b>Nuevo</b> Editá el texto original de tus PDF', '<b>New</b> Edit the original text of your PDFs', '<b>Novo</b> Edite o texto original dos seus PDFs'),
    ('<h1>Cambiá cualquier PDF <mark>escribiendo encima</mark>.</h1>',
     '<h1>Change any PDF <mark>by typing right on it</mark>.</h1>',
     '<h1>Mude qualquer PDF <mark>escrevendo por cima</mark>.</h1>'),
    ('Hacé clic en un texto y editalo: la letra, el tamaño y la posición se mantienen. Firmá, completá y descargá en segundos, sin que tu archivo salga de tu equipo.',
     'Click any text and edit it: the font, size and position stay the same. Sign, fill in and download in seconds, and your file never leaves your device.',
     'Clique em um texto e edite: a fonte, o tamanho e a posição continuam iguais. Assine, preencha e baixe em segundos, sem que seu arquivo saia do seu aparelho.'),
    ('>Editar un PDF gratis', '>Edit a PDF for free', '>Editar um PDF grátis'),
    ('>Ver precios</a>', '>See pricing</a>', '>Ver preços</a>'),
    ('Tu PDF no se sube a ningún lado</li>', 'Your PDF is never uploaded</li>', 'Seu PDF não é enviado a lugar nenhum</li>'),
    ('En español, inglés y portugués</li>', 'In English, Spanish and Portuguese</li>', 'Em português, inglês e espanhol</li>'),
    ('<em>presupuesto.pdf</em>', '<em>quote.pdf</em>', '<em>orcamento.pdf</em>'),
    ('<b class="on">Editar texto</b><b>Firmar</b><b>Texto</b><b>Imagen</b><b>Resaltar</b>',
     '<b class="on">Edit text</b><b>Sign</b><b>Text</b><b>Image</b><b>Highlight</b>',
     '<b class="on">Editar texto</b><b>Assinar</b><b>Texto</b><b>Imagem</b><b>Destacar</b>'),
    ('<strong>Presupuesto de obra</strong><br><small>N.º 0142</small></div><small>Hoja 1 de 1</small>',
     '<strong>Renovation quote</strong><br><small>No. 0142</small></div><small>Page 1 of 1</small>',
     '<strong>Orçamento de obra</strong><br><small>Nº 0142</small></div><small>Folha 1 de 1</small>'),
    ('<span>Materiales</span><span>$ 820</span>', '<span>Materials</span><span>$820</span>', '<span>Materiais</span><span>$ 820</span>'),
    ('<span>Mano de obra</span><span>$ 600</span>', '<span>Labor</span><span>$600</span>', '<span>Mão de obra</span><span>$ 600</span>'),
    ('<span>Traslado</span><span>$ 80</span>', '<span>Travel</span><span>$80</span>', '<span>Deslocamento</span><span>$ 80</span>'),
    ('<span class="was">$ 1.350</span><span class="edit">$ 1.500</span>', '<span class="was">$1,350</span><span class="edit">$1,500</span>', '<span class="was">$ 1.350</span><span class="edit">$ 1.500</span>'),
    ('<strong>Privado</strong>Se procesa en tu equipo', '<strong>Private</strong>Processed on your device', '<strong>Privado</strong>Processado no seu aparelho'),
    ('<strong>Rápido</strong>Abrís, editás y descargás', '<strong>Fast</strong>Open, edit, download', '<strong>Rápido</strong>Abra, edite e baixe'),
    ('<strong>Código abierto</strong>Publicado bajo AGPL-3.0', '<strong>Open source</strong>Released under AGPL-3.0', '<strong>Código aberto</strong>Publicado sob a AGPL-3.0'),
    ('<strong>Sin instalar nada</strong>Funciona en el navegador', '<strong>Nothing to install</strong>Works in your browser', '<strong>Sem instalar nada</strong>Funciona no navegador'),
    ('<p class="eyebrow">Cómo funciona</p>', '<p class="eyebrow">How it works</p>', '<p class="eyebrow">Como funciona</p>'),
    ('<h2>Listo en tres pasos</h2>', '<h2>Done in three steps</h2>', '<h2>Pronto em três passos</h2>'),
    ('Nada de convertir a Word, rehacer el documento o pedirle a alguien que lo cambie.',
     'No converting to Word, redoing the document or asking someone else to change it.',
     'Nada de converter para Word, refazer o documento ou pedir para alguém mudar.'),
    ('<h3>Abrí tu PDF</h3><p>Arrastralo al editor. Se abre en tu navegador, sin subirlo a ningún servidor.</p>',
     '<h3>Open your PDF</h3><p>Drag it into the editor. It opens in your browser, without being uploaded to any server.</p>',
     '<h3>Abra seu PDF</h3><p>Arraste para o editor. Ele abre no seu navegador, sem ser enviado a nenhum servidor.</p>'),
    ('<h3>Hacé clic y cambiá</h3><p>Tocá cualquier texto y escribí. Se mantiene la misma letra, tamaño y lugar.</p>',
     '<h3>Click and change</h3><p>Tap any text and type. The font, size and spot stay the same.</p>',
     '<h3>Clique e mude</h3><p>Toque em qualquer texto e escreva. A fonte, o tamanho e o lugar continuam os mesmos.</p>'),
    ('<h3>Descargá</h3><p>Bajá tu PDF listo para mandar, imprimir o firmar.</p>',
     '<h3>Download</h3><p>Get your PDF ready to send, print or sign.</p>',
     '<h3>Baixe</h3><p>Baixe seu PDF pronto para enviar, imprimir ou assinar.</p>'),
    ('<p class="eyebrow">Funciones</p>', '<p class="eyebrow">Features</p>', '<p class="eyebrow">Recursos</p>'),
    ('<h2>Todo lo que le hacés a un PDF, en un solo lugar</h2>', '<h2>Everything you do to a PDF, in one place</h2>', '<h2>Tudo o que você faz com um PDF, em um só lugar</h2>'),
    ('Las herramientas que usás todos los días, pensadas para que no tengas que aprender nada.',
     "The tools you use every day, designed so there's nothing to learn.",
     'As ferramentas que você usa todo dia, pensadas para você não precisar aprender nada.'),
    ('<h3>Editá el texto original</h3><p>Corregí un precio, una fecha o un nombre directamente en el PDF, sin rehacer el documento. El editor respeta la tipografía y el lugar del texto que cambiás.</p>',
     '<h3>Edit the original text</h3><p>Fix a price, a date or a name right in the PDF, without redoing the document. The editor keeps the typeface and position of the text you change.</p>',
     '<h3>Edite o texto original</h3><p>Corrija um preço, uma data ou um nome direto no PDF, sem refazer o documento. O editor mantém a fonte e o lugar do texto que você muda.</p>'),
    ('<h3>Firmá</h3><p>Cargá una foto de tu firma una vez, el fondo se quita solo, y usala en todos tus documentos.</p>',
     '<h3>Sign</h3><p>Upload a photo of your signature once, the background is removed for you, and use it on all your documents.</p>',
     '<h3>Assine</h3><p>Carregue uma foto da sua assinatura uma vez, o fundo sai sozinho, e use em todos os seus documentos.</p>'),
    ('<h3>Agregá texto e imágenes</h3><p>Completá formularios, sumá un logo o una foto donde quieras.</p>',
     '<h3>Add text and images</h3><p>Fill in forms, add a logo or a photo wherever you want.</p>',
     '<h3>Adicione textos e imagens</h3><p>Preencha formulários, coloque um logo ou uma foto onde quiser.</p>'),
    ('<h3>Resaltá y dibujá</h3><p>Marcador, lápiz y formas para revisar y anotar.</p>',
     '<h3>Highlight and draw</h3><p>Highlighter, pen and shapes to review and take notes.</p>',
     '<h3>Destaque e desenhe</h3><p>Marca-texto, caneta e formas para revisar e anotar.</p>'),
    ('<h3>Ordená las páginas</h3><p>Girá, duplicá, borrá, uní otro PDF y numerá las páginas.</p>',
     '<h3>Organize pages</h3><p>Rotate, duplicate, delete, merge another PDF and number the pages.</p>',
     '<h3>Organize as páginas</h3><p>Gire, duplique, apague, junte outro PDF e numere as páginas.</p>'),
    # Instalar como app
    ('<a href="#instalar" data-install-hide>Instalar</a>', '<a href="#instalar" data-install-hide>Install</a>', '<a href="#instalar" data-install-hide>Instalar</a>'),
    ('</svg>Instalalo como app en tu celular o tu compu</a>',
     '</svg>Install it as an app on your phone or computer</a>',
     '</svg>Instale como app no celular ou no computador</a>'),
    ('<h2>Tenelo como una app, en el celular o la compu</h2>',
     '<h2>Get it as an app, on your phone or computer</h2>',
     '<h2>Tenha o Lumo como um app, no celular ou no computador</h2>'),
    ('Instalá Lumo gratis y sin pasar por ninguna tienda de apps. Anda en iPhone, iPad, Android, Windows, Mac y Linux.',
     'Install Lumo for free, no app store needed. It works on iPhone, iPad, Android, Windows, Mac and Linux.',
     'Instale o Lumo grátis, sem passar por nenhuma loja de apps. Funciona no iPhone, iPad, Android, Windows, Mac e Linux.'),
    ('Queda con su ícono, junto a tus otras apps</li>', 'It gets its own icon, next to your other apps</li>', 'Fica com seu ícone, junto dos seus outros apps</li>'),
    ('Se abre en su propia ventana, sin pestañas ni barra de direcciones</li>',
     'It opens in its own window, with no tabs or address bar</li>',
     'Abre em uma janela própria, sem abas nem barra de endereços</li>'),
    ('Es el mismo Lumo: tu PDF sigue sin salir de tu equipo</li>',
     "It's the same Lumo: your PDF still never leaves your device</li>",
     'É o mesmo Lumo: seu PDF continua sem sair do seu aparelho</li>'),
    ('<noscript><p>En iPhone y iPad: en Safari, tocá Compartir y elegí «Agregar a inicio». En Android, Windows, Mac y Linux: en Chrome o Edge, usá el menú y elegí «Instalar». En Mac con Safari: Archivo &gt; «Agregar al Dock».</p></noscript>',
     '<noscript><p>On iPhone and iPad: in Safari, tap Share and choose “Add to Home Screen”. On Android, Windows, Mac and Linux: in Chrome or Edge, open the menu and choose “Install”. On a Mac with Safari: File &gt; “Add to Dock”.</p></noscript>',
     '<noscript><p>No iPhone e no iPad: no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”. No Android, Windows, Mac e Linux: no Chrome ou no Edge, abra o menu e escolha “Instalar”. No Mac com Safari: Arquivo &gt; “Adicionar ao Dock”.</p></noscript>'),
    ('<summary>¿Anda en el celular? ¿Se puede instalar?</summary><p>Sí. Lumo anda en el navegador de iPhone, iPad, Android, Windows, Mac y Linux, y lo podés instalar como una app, con su ícono. <a href="#instalar">Mirá cómo se instala en tu equipo</a>.</p>',
     '<summary>Does it work on my phone? Can I install it?</summary><p>Yes. Lumo works in the browser on iPhone, iPad, Android, Windows, Mac and Linux, and you can install it as an app, with its own icon. <a href="#instalar">See how to install it on your device</a>.</p>',
     '<summary>Funciona no celular? Dá para instalar?</summary><p>Sim. O Lumo funciona no navegador do iPhone, iPad, Android, Windows, Mac e Linux, e você pode instalar como um app, com ícone próprio. <a href="#instalar">Veja como instalar no seu aparelho</a>.</p>'),
    ('<p class="eyebrow">Precios</p>', '<p class="eyebrow">Pricing</p>', '<p class="eyebrow">Preços</p>'),
    ('<h2>Empezá gratis. Pasate a Pro cuando lo necesites.</h2>', '<h2>Start for free. Go Pro when you need it.</h2>', '<h2>Comece grátis. Mude para o Pro quando precisar.</h2>'),
    ('Todas las herramientas están en la versión gratis. La diferencia está en las descargas: gratis bajás hasta 3 PDF por día y con Pro, todos los que quieras.',
     'Every tool is in the free version. The difference is downloads: free gets you up to 3 PDFs a day, and Pro as many as you want.',
     'Todas as ferramentas estão na versão grátis. A diferença está nos downloads: no grátis você baixa até 3 PDFs por dia e no Pro, quantos quiser.'),
    ('<h3>Gratis</h3>', '<h3>Free</h3>', '<h3>Grátis</h3>'),
    ('<p class="for">Para un PDF de vez en cuando</p>', '<p class="for">For a PDF every now and then</p>', '<p class="for">Para um PDF de vez em quando</p>'),
    ('<p class="alt">Para siempre</p>', '<p class="alt">Forever</p>', '<p class="alt">Para sempre</p>'),
    ('Todas las herramientas</li>', 'Every tool</li>', 'Todas as ferramentas</li>'),
    ('<span data-gratis>Hasta 3 descargas por día</span>', '<span data-gratis>Up to 3 downloads a day</span>', '<span data-gratis>Até 3 downloads por dia</span>'),
    ('Sin registrarte</li>', 'No sign-up</li>', 'Sem cadastro</li>'),
    ('<span class="tag">Conviene más</span>', '<span class="tag">Best value</span>', '<span class="tag">Melhor custo</span>'),
    ('<h3>Pro anual</h3>', '<h3>Pro yearly</h3>', '<h3>Pro anual</h3>'),
    ('<p class="for">Para quien trabaja con PDF todos los días</p>', '<p class="for">For people who work with PDFs every day</p>', '<p class="for">Para quem trabalha com PDF todo dia</p>'),
    ('<small>USD por año</small>', '<small>USD per year</small>', '<small>USD por ano</small>'),
    ('<p class="alt">Sale 2,08 USD por mes, un 30% menos que pagar mes a mes</p>',
     '<p class="alt">Works out to 2.08 USD a month, 30% less than paying monthly</p>',
     '<p class="alt">Sai 2,08 USD por mês, 30% a menos que pagar mês a mês</p>'),
    ('Descargas sin límite</li>', 'Unlimited downloads</li>', 'Downloads sem limite</li>'),
    ('Hasta 3 equipos con la misma clave</li>', 'Up to 3 devices with the same key</li>', 'Até 3 aparelhos com a mesma chave</li>'),
    ('Cancelás cuando quieras</li>', 'Cancel anytime</li>', 'Cancele quando quiser</li>'),
    ('data-checkout="anual">Comprar</a>', 'data-checkout="anual">Buy</a>', 'data-checkout="anual">Comprar</a>'),
    ('¿Preferís pagar por mes?', 'Rather pay monthly?', 'Prefere pagar por mês?'),
    ('data-keep-text>2,99 USD por mes</a>', 'data-keep-text>2.99 USD a month</a>', 'data-keep-text>2,99 USD por mês</a>'),
    ('Pago seguro con Polar</span>', 'Secure payment with Polar</span>', 'Pagamento seguro com a Polar</span>'),
    ('Tarjeta de crédito o débito</span>', 'Credit or debit card</span>', 'Cartão de crédito ou débito</span>'),
    ('La clave te llega por mail</span>', 'Your key arrives by email</span>', 'A chave chega por e-mail</span>'),
    ('Precios en dólares, impuestos incluidos donde corresponda. El cobro lo procesa Polar. Después de pagar te llega por mail una clave: la pegás en el editor, en el menú, y listo.',
     "Prices in US dollars, taxes included where applicable. Payments are processed by Polar. After you pay, you'll get a key by email: paste it into the editor's menu and you're all set.",
     'Preços em dólares, impostos incluídos quando aplicável. A cobrança é processada pela Polar. Depois de pagar, você recebe uma chave por e-mail: é só colar no menu do editor e pronto.'),
    ('<p class="eyebrow">Preguntas frecuentes</p>', '<p class="eyebrow">FAQ</p>', '<p class="eyebrow">Perguntas frequentes</p>'),
    ('<h2>Lo que más nos preguntan</h2>', '<h2>What people ask us most</h2>', '<h2>O que mais nos perguntam</h2>'),
    ('Si te queda alguna duda, escribinos desde Contacto, al pie de la página.',
     'If you still have a question, write to us through Contact, at the bottom of the page.',
     'Se ficar alguma dúvida, fale com a gente pelo Contato, no rodapé da página.'),
    ('<summary>¿Mi archivo se sube a algún lado?</summary><p>No. El editor corre dentro de tu navegador y tu PDF nunca pasa por nuestros servidores. Lo que se conecta a internet es la descarga del editor la primera vez que lo abrís, un número al azar de tu equipo para contar las descargas gratis, contadores de uso sin tu nombre ni tu PDF (tu conexión y tu navegador se guardan como un código que se borra a los 14 días) y, si tenés Pro, la verificación de tu clave con Polar. Nada de eso incluye tu PDF.</p>',
     "<summary>Does my file get uploaded anywhere?</summary><p>No. The editor runs inside your browser and your PDF never goes through our servers. What goes online is the editor download the first time you open it, a random number for your device to count free downloads, usage counters without your name or your PDF (your connection and browser are stored as a code that is deleted after 14 days) and, if you have Pro, the check of your key with Polar. None of it includes your PDF.</p>",
     '<summary>Meu arquivo é enviado para algum lugar?</summary><p>Não. O editor roda dentro do seu navegador e seu PDF nunca passa pelos nossos servidores. O que se conecta à internet é o download do editor na primeira vez que você abre, um número aleatório do seu aparelho para contar os downloads grátis, contadores de uso sem seu nome nem seu PDF (sua conexão e seu navegador são guardados como um código que é apagado em 14 dias) e, se você tem o Pro, a verificação da sua chave com a Polar. Nada disso inclui seu PDF.</p>'),
    ('<summary>¿Y si abro un PDF de Google Drive?</summary><p>El PDF va directo de Google a tu navegador, y vuelve directo a tu Drive cuando lo guardás. No pasa por nuestros servidores. Lumo solo puede ver los archivos que abrís con él, no el resto de tu Drive. <a href="privacidad/">Más sobre privacidad</a>.</p>',
     '<summary>What if I open a PDF from Google Drive?</summary><p>The PDF goes straight from Google to your browser, and straight back to your Drive when you save it. It never goes through our servers. Lumo can only see the files you open with it, not the rest of your Drive. <a href="privacy/">More about privacy</a>.</p>',
     '<summary>E se eu abrir um PDF do Google Drive?</summary><p>O PDF vai direto do Google para o seu navegador, e volta direto para o seu Drive quando você salva. Não passa pelos nossos servidores. O Lumo só vê os arquivos que você abre com ele, não o resto do seu Drive. <a href="privacidade/">Mais sobre privacidade</a>.</p>'),
    ('<a href="privacidad/">Privacidad</a>', '<a href="privacy/">Privacy</a>', '<a href="privacidade/">Privacidade</a>'),
    ('<a href="terminos/">Términos</a>', '<a href="terms/">Terms</a>', '<a href="termos/">Termos</a>'),
    ('<a href="ayuda/">Ayuda</a>', '<a href="help/">Help</a>', '<a href="ajuda/">Ajuda</a>'),
    ('<summary>¿Qué diferencia hay entre gratis y Pro?</summary><p>Las herramientas son las mismas. Con la versión gratis descargás hasta 3 PDF por día, y al otro día se renueva. Con Pro descargás todos los que quieras, en hasta 3 equipos con la misma clave.</p>',
     "<summary>What's the difference between free and Pro?</summary><p>The tools are the same. With the free version you can download up to 3 PDFs a day, and it resets the next day. With Pro you download as many as you want, on up to 3 devices with the same key.</p>",
     '<summary>Qual é a diferença entre o grátis e o Pro?</summary><p>As ferramentas são as mesmas. Na versão grátis você baixa até 3 PDFs por dia, e no dia seguinte renova. No Pro você baixa quantos quiser, em até 3 aparelhos com a mesma chave.</p>'),
    ('<summary>¿Necesito crear una cuenta?</summary><p>Para la versión gratis, no. Si comprás Pro, tu compra queda en tu cuenta de Polar, desde donde ves tu clave, cambiás de plan o cancelás.</p>',
     '<summary>Do I need to create an account?</summary><p>Not for the free version. If you buy Pro, your purchase is saved in your Polar account, where you can see your key, switch plans or cancel.</p>',
     '<summary>Preciso criar uma conta?</summary><p>Para a versão grátis, não. Se você comprar o Pro, a compra fica na sua conta da Polar, onde você vê sua chave, muda de plano ou cancela.</p>'),
    ('<summary>¿Cómo activo Pro después de pagar?</summary><p>Te llega por mail una clave. La pegás en el editor, desde el menú, y queda activado en ese equipo.</p>',
     "<summary>How do I turn on Pro after paying?</summary><p>You'll get a key by email. Paste it into the editor from the menu, and Pro is active on that device.</p>",
     '<summary>Como ativo o Pro depois de pagar?</summary><p>Você recebe uma chave por e-mail. É só colar no editor, pelo menu, e ele fica ativado nesse aparelho.</p>'),
    ('<summary>¿En cuántas computadoras puedo usar Pro?</summary><p>Hasta 3. Si cambiás de equipo, liberás uno desde tu cuenta de Polar.</p>',
     '<summary>How many computers can I use Pro on?</summary><p>Up to 3. If you switch devices, you can free one up from your Polar account.</p>',
     '<summary>Em quantos computadores posso usar o Pro?</summary><p>Até 3. Se trocar de aparelho, você libera um na sua conta da Polar.</p>'),
    ('<summary>¿Puedo cancelar?</summary><p>Sí, cuando quieras, desde tu cuenta. Seguís con Pro hasta el final del período que pagaste.</p>',
     '<summary>Can I cancel?</summary><p>Yes, anytime, from your account. You keep Pro until the end of the period you paid for.</p>',
     '<summary>Posso cancelar?</summary><p>Sim, quando quiser, pela sua conta. Você continua com o Pro até o fim do período que pagou.</p>'),
    ('<summary>¿Cómo recibo las actualizaciones?</summary><p>No tenés que hacer nada. Lumo funciona en el navegador, así que cada mejora te llega sola la próxima vez que abrís el editor, tengas Pro o no. Si tenés Pro, tu clave sigue andando con todas las versiones nuevas.</p>',
     "<summary>How do I get updates?</summary><p>You don't have to do anything. Lumo runs in your browser, so every improvement reaches you on its own the next time you open the editor, whether you have Pro or not. If you have Pro, your key keeps working with every new version.</p>",
     '<summary>Como recebo as atualizações?</summary><p>Você não precisa fazer nada. O Lumo funciona no navegador, então cada melhoria chega sozinha na próxima vez que você abre o editor, com ou sem Pro. Se você tem o Pro, sua chave continua funcionando em todas as versões novas.</p>'),
    ('<summary>¿Es de código abierto?</summary><p>Sí. El código está publicado bajo la licencia AGPL-3.0 en',
     '<summary>Is it open source?</summary><p>Yes. The code is published under the AGPL-3.0 license on',
     '<summary>É de código aberto?</summary><p>Sim. O código está publicado sob a licença AGPL-3.0 no'),
    ('<h2>Tu próximo PDF, corregido en un minuto</h2>', '<h2>Your next PDF, fixed in a minute</h2>', '<h2>Seu próximo PDF, corrigido em um minuto</h2>'),
    ('<p>Abrilo, cambiá lo que necesites y descargalo. Gratis y sin registrarte.</p>',
     '<p>Open it, change what you need and download it. Free, no sign-up.</p>',
     '<p>Abra, mude o que precisar e baixe. Grátis e sem cadastro.</p>'),
    ('<span>Brilo Lumo · Hecho en Uruguay</span>', '<span>Brilo Lumo · Made in Uruguay</span>', '<span>Brilo Lumo · Feito no Uruguai</span>'),
    ('aria-label="Pie"', 'aria-label="Footer"', 'aria-label="Rodapé"'),
    ('>Código fuente (AGPL-3.0)</a>', '>Source code (AGPL-3.0)</a>', '>Código-fonte (AGPL-3.0)</a>'),
    ('/issues">Contacto</a>', '/issues">Contact</a>', '/issues">Contato</a>'),
    # Textos que pone el JavaScript de la página
    ("a.textContent = 'Muy pronto';", "a.textContent = 'Coming soon';", "a.textContent = 'Em breve';"),
    ("textContent = 'Descargas sin límite por ahora';", "textContent = 'Unlimited downloads for now';", "textContent = 'Downloads sem limite por enquanto';"),
    ("textContent = 'Precios en dólares. Pro llega muy pronto. Mientras tanto, la versión gratis no tiene límite de descargas.';",
     "textContent = 'Prices in US dollars. Pro is coming soon. Until then, the free version has no download limit.';",
     "textContent = 'Preços em dólares. O Pro chega em breve. Enquanto isso, a versão grátis não tem limite de downloads.';"),
]

# La raíz en español elige el idioma sola; en/ y pt/ no (quien llega desde Google
# en inglés o portugués se queda en su idioma).
QUITAR = [
    re.compile(r'\n<script data-auto-lang>.*?</script>', re.S),
]

# Pie con las páginas por búsqueda: cada idioma enlaza las suyas (scripts/generar-paginas.py).
HERRAMIENTAS = [
    ('<a href="editar-texto-pdf/">Editar texto de un PDF</a>', '<a href="edit-pdf-text/">Edit PDF text</a>', '<a href="editar-texto-pdf/">Editar texto de PDF</a>'),
    ('<a href="buscar-y-reemplazar-pdf/">Buscar y reemplazar en PDF</a>', '<a href="find-and-replace-pdf/">Find and replace in a PDF</a>', '<a href="localizar-e-substituir-pdf/">Localizar e substituir em PDF</a>'),
    ('<a href="firmar-pdf/">Firmar PDF</a>', '<a href="sign-pdf/">Sign a PDF</a>', '<a href="assinar-pdf/">Assinar PDF</a>'),
    ('<a href="unir-y-ordenar-pdf/">Unir y ordenar PDF</a>', '<a href="merge-and-reorder-pdf/">Merge and reorder PDFs</a>', '<a href="juntar-e-organizar-pdf/">Juntar e organizar PDF</a>'),
    ('<a href="editar-pdf-sin-subir/">Editar PDF sin subirlo</a>', '<a href="edit-pdf-without-uploading/">Edit a PDF without uploading it</a>', '<a href="editar-pdf-sem-enviar/">Editar PDF sem enviar</a>'),
    ('aria-label="Herramientas" class="tools-foot"', 'aria-label="Tools" class="tools-foot"', 'aria-label="Ferramentas" class="tools-foot"'),
]


def generar(lang):
    col = {"en": 1, "pt": 2}[lang]
    page = ES
    faltan = []
    for regex in QUITAR:
        page, n = regex.subn("", page)
        if n != 1:
            faltan.append(f"bloque a quitar: {regex.pattern[:60]}")
    for es, *trad in TEXTOS + HERRAMIENTAS:
        if es not in page:
            faltan.append(es[:90])
            continue
        page = page.replace(es, trad[col - 1])
    for es, otro in tecnico(lang):
        if es not in page:
            faltan.append(es[:90])
            continue
        page = page.replace(es, otro)
    return page, faltan


def faq_ld(page):
    """Arma el JSON-LD de preguntas frecuentes a partir de las preguntas de la página,
    así siempre coincide con lo que se ve, en cada idioma."""
    lang = re.search(r'<html lang="([^"]+)"', page).group(1)
    bloque = re.search(r'<section id="preguntas">(.*?)</section>', page, re.S).group(1)
    limpio = lambda t: html.unescape(re.sub(r"<[^>]+>", "", t)).strip()
    preguntas = [{"@type": "Question", "name": limpio(q), "acceptedAnswer": {"@type": "Answer", "text": limpio(a)}}
                 for q, a in re.findall(r"<summary>(.*?)</summary><p>(.*?)</p>", bloque, re.S)]
    ld = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang, "mainEntity": preguntas}
    tag = '<script type="application/ld+json" data-faq>' + json.dumps(ld, ensure_ascii=False) + "</script>"
    page = re.sub(r'\n<script type="application/ld\+json" data-faq>.*?</script>', "", page, flags=re.S)
    return page.replace("\n</head>", "\n" + tag + "\n</head>", 1)


def main():
    salidas = {}
    for lang in ("en", "pt"):
        page, faltan = generar(lang)
        if faltan:
            print(f"[{lang}] Estos textos no están en index.html (actualizá la traducción):")
            print("\n".join("  - " + f for f in faltan))
            sys.exit(1)
        salidas[lang] = faq_ld(page)
    for lang, page in salidas.items():
        carpeta = ROOT / lang
        carpeta.mkdir(exist_ok=True)
        (carpeta / "index.html").write_text(page, encoding="utf-8")
    (ROOT / "index.html").write_text(faq_ld(ES), encoding="utf-8")
    print("en/index.html y pt/index.html listos (y preguntas en JSON-LD en los tres)")


if __name__ == "__main__":
    main()
