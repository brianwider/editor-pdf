#!/usr/bin/env python3
"""Arma las páginas de privacidad, términos y ayuda en español, inglés y portugués.

Usa el estilo y las partes comunes de generar-paginas.py. Lo que dicen tiene que
coincidir con lo que hace el código: si cambia qué datos salen del navegador
(editor/pro.js, editor/drive.js), actualizar acá.
Correr desde la raíz del repo:  python3 scripts/legales.py
"""
import importlib.util
import json
from pathlib import Path

spec = importlib.util.spec_from_file_location("generar", Path(__file__).with_name("generar-paginas.py"))
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)

# Mail público de contacto. Vacío: solo se muestra el formulario de GitHub.
MAIL = ""
ISSUES = "https://github.com/brianwider/editor-pdf/issues"
FECHA = {"es": "28 de diciembre de 2026", "en": "December 28, 2026", "pt": "28 de dezembro de 2026"}

RUTAS = g.LEGALES
CONTACTO = {
    "es": (f'Escribinos a <a href="mailto:{MAIL}">{MAIL}</a> o abrí' if MAIL else "Abrí") + f' una consulta en <a href="{ISSUES}">GitHub</a>. Las consultas de GitHub son públicas: no pongas datos personales ni archivos.',
    "en": (f'Write to <a href="mailto:{MAIL}">{MAIL}</a> or open' if MAIL else "Open") + f' an issue on <a href="{ISSUES}">GitHub</a>. GitHub issues are public, so don\'t include personal details or files.',
    "pt": (f'Escreva para <a href="mailto:{MAIL}">{MAIL}</a> ou abra' if MAIL else "Abra") + f' uma questão no <a href="{ISSUES}">GitHub</a>. As questões do GitHub são públicas: não inclua dados pessoais nem arquivos.',
}
POLITICA = "https://developers.google.com/terms/api-services-user-data-policy"
CONEXIONES = "https://myaccount.google.com/connections"

TEXTOS = {
    "privacidad": {
        "es": ("Privacidad", "Qué datos usa Brilo Lumo y qué no: tu PDF se edita en tu navegador y nunca pasa por nuestros servidores.", f"""
<p class="lead">Tu PDF se edita en tu navegador y nunca pasa por nuestros servidores. Acá te contamos qué datos sí se usan y para qué.</p>
<h2>Tu PDF</h2>
<p>Si elegís un PDF de tu equipo, se abre y se edita ahí mismo. No recibimos el archivo, su nombre ni su contenido.</p>
<p>Las firmas y las letras que cargás quedan guardadas en tu navegador. Si borrás los datos del sitio, se borran.</p>
<h2>Google Drive</h2>
<p>Esto vale solo si abrís un PDF desde Google Drive con Lumo.</p>
<ul>
<li><b>Qué puede ver Lumo:</b> solo los archivos que abrís con Lumo y las copias que guarda. No ve el resto de tu Drive.</li>
<li><b>Para qué lo usa:</b> para abrir el PDF que elegiste, mostrarte su nombre y guardar tus cambios cuando tocás Guardar.</li>
<li><b>Por dónde va:</b> el PDF viaja directo entre Google y tu navegador. No pasa por nuestros servidores y no lo guardamos.</li>
<li><b>El permiso de Google:</b> queda en la memoria de la pestaña, dura cerca de una hora y se pierde al cerrarla. No lo guardamos.</li>
<li><b>La dirección que abre Google:</b> incluye un identificador del archivo y otro de tu cuenta. Llega a Cloudflare, que muestra la página, como cualquier dirección web. No se la pasamos a GitHub ni la usamos para nada más, y no trae el contenido ni el nombre del archivo.</li>
</ul>
<p>No vendemos los datos de Google, no los usamos para publicidad ni para entrenar inteligencia artificial, y nadie de Lumo los lee. No se los pasamos a nadie.</p>
<p>El uso que hace Brilo Lumo de la información recibida de las API de Google cumple la <a href="{POLITICA}">Política de Datos de Usuario de los Servicios de API de Google</a>, incluidos los requisitos de Uso Limitado.</p>
<p>Podés sacarle el permiso cuando quieras desde el menú de Lumo, en Desconectar Google Drive, o en <a href="{CONEXIONES}">tu cuenta de Google</a>.</p>
<h2>Qué datos llegan a nuestro servidor</h2>
<ul>
<li><b>Para contar las descargas gratis:</b> un número al azar de tu navegador y tu dirección de internet, que se mezcla para que no quede guardada tal cual.</li>
<li><b>Para saber cómo se usa Lumo:</b> cuántas veces se abre el editor o se usa cada herramienta, junto a ese número y a datos generales de tu equipo mezclados en un código (navegador, idioma, zona horaria y tamaño de pantalla). También sirve para ver si alguien saltea el límite.</li>
<li><b>Si tenés Pro:</b> tu clave, para revisar que siga activa.</li>
</ul>
<h2>Otros servicios</h2>
<ul>
<li><b>Cloudflare y GitHub:</b> alojan la página y, como cualquier sitio, ven tu dirección de internet y qué página pediste.</li>
<li><b>jsDelivr:</b> de ahí baja tu navegador el motor que edita los PDF.</li>
<li><b>Polar:</b> cobra Pro y maneja tu compra. No vemos los datos de tu tarjeta.</li>
<li><b>Google:</b> solo si usás Google Drive.</li>
</ul>
<h2>Tus derechos</h2>
<p>Podés pedirnos que borremos los datos ligados a tu navegador o a tu clave. {CONTACTO["es"]}</p>
<p>Si cambiamos algo de esta página, lo publicamos acá con la fecha nueva.</p>
"""),
        "en": ("Privacy", "What data Brilo Lumo uses and what it doesn't: your PDF is edited in your browser and never goes through our servers.", f"""
<p class="lead">Your PDF is edited in your browser and never goes through our servers. Here's what data we do use, and why.</p>
<h2>Your PDF</h2>
<p>If you choose a PDF from your device, it opens and is edited right there. We don't receive the file, its name or its contents.</p>
<p>Signatures and fonts you add are stored in your browser. If you clear the site's data, they're deleted.</p>
<h2>Google Drive</h2>
<p>This applies only if you open a PDF from Google Drive with Lumo.</p>
<ul>
<li><b>What Lumo can see:</b> only the files you open with Lumo and the copies it saves. It can't see the rest of your Drive.</li>
<li><b>What it's used for:</b> to open the PDF you chose, show you its name, and save your changes when you tap Save.</li>
<li><b>How it travels:</b> the PDF goes straight between Google and your browser. It doesn't go through our servers and we don't store it.</li>
<li><b>Google's permission:</b> it stays in the tab's memory, lasts about an hour and is gone when you close the tab. We don't store it.</li>
<li><b>The address Google opens:</b> it includes an identifier for the file and one for your account. It reaches Cloudflare, which shows the page, like any web address. We don't pass it on to GitHub or use it for anything else, and it doesn't carry the file's contents or name.</li>
</ul>
<p>We don't sell Google user data, use it for advertising or use it to train artificial intelligence, and nobody at Lumo reads it. We don't share it with anyone.</p>
<p>Brilo Lumo's use of information received from Google APIs adheres to the <a href="{POLITICA}">Google API Services User Data Policy</a>, including the Limited Use requirements.</p>
<p>You can remove the permission anytime from Lumo's menu, under Disconnect Google Drive, or in <a href="{CONEXIONES}">your Google Account</a>.</p>
<h2>What data reaches our server</h2>
<ul>
<li><b>To count free downloads:</b> a random number from your browser and your internet address, which is scrambled so it isn't stored as is.</li>
<li><b>To know how Lumo is used:</b> how many times the editor is opened or each tool is used, along with that number and general details of your device scrambled into a code (browser, language, time zone and screen size). It also helps us see if someone is getting around the limit.</li>
<li><b>If you have Pro:</b> your key, to check it's still active.</li>
</ul>
<h2>Other services</h2>
<ul>
<li><b>Cloudflare and GitHub:</b> they host the page and, like any site, see your internet address and which page you asked for.</li>
<li><b>jsDelivr:</b> your browser downloads the engine that edits PDFs from there.</li>
<li><b>Polar:</b> it charges for Pro and handles your purchase. We don't see your card details.</li>
<li><b>Google:</b> only if you use Google Drive.</li>
</ul>
<h2>Your rights</h2>
<p>You can ask us to delete the data linked to your browser or your key. {CONTACTO["en"]}</p>
<p>If anything on this page changes, we'll publish it here with the new date.</p>
"""),
        "pt": ("Privacidade", "Quais dados o Brilo Lumo usa e quais não: seu PDF é editado no seu navegador e nunca passa pelos nossos servidores.", f"""
<p class="lead">Seu PDF é editado no seu navegador e nunca passa pelos nossos servidores. Aqui contamos quais dados usamos e para quê.</p>
<h2>Seu PDF</h2>
<p>Se você escolhe um PDF do seu aparelho, ele abre e é editado ali mesmo. Não recebemos o arquivo, o nome nem o conteúdo.</p>
<p>As assinaturas e as fontes que você carrega ficam salvas no seu navegador. Se você apagar os dados do site, elas são apagadas.</p>
<h2>Google Drive</h2>
<p>Isto vale só se você abrir um PDF do Google Drive com o Lumo.</p>
<ul>
<li><b>O que o Lumo pode ver:</b> só os arquivos que você abre com o Lumo e as cópias que ele salva. Não vê o resto do seu Drive.</li>
<li><b>Para que usa:</b> para abrir o PDF que você escolheu, mostrar o nome e salvar suas alterações quando você toca em Salvar.</li>
<li><b>Por onde passa:</b> o PDF vai direto entre o Google e o seu navegador. Não passa pelos nossos servidores e não o guardamos.</li>
<li><b>A permissão do Google:</b> fica na memória da aba, dura cerca de uma hora e se perde ao fechá-la. Não a guardamos.</li>
<li><b>O endereço que o Google abre:</b> inclui um identificador do arquivo e outro da sua conta. Ele chega à Cloudflare, que mostra a página, como qualquer endereço web. Não o passamos ao GitHub nem o usamos para mais nada, e ele não traz o conteúdo nem o nome do arquivo.</li>
</ul>
<p>Não vendemos os dados do Google, não os usamos para publicidade nem para treinar inteligência artificial, e ninguém do Lumo os lê. Não os passamos a ninguém.</p>
<p>O uso que o Brilo Lumo faz das informações recebidas das APIs do Google obedece à <a href="{POLITICA}">Política de Dados do Usuário dos Serviços de API do Google</a>, incluindo os requisitos de Uso Limitado.</p>
<p>Você pode tirar a permissão quando quiser no menu do Lumo, em Desconectar o Google Drive, ou na <a href="{CONEXIONES}">sua conta do Google</a>.</p>
<h2>Quais dados chegam ao nosso servidor</h2>
<ul>
<li><b>Para contar os downloads grátis:</b> um número aleatório do seu navegador e seu endereço de internet, que é embaralhado para não ficar salvo como é.</li>
<li><b>Para saber como o Lumo é usado:</b> quantas vezes o editor é aberto ou cada ferramenta é usada, junto com esse número e dados gerais do seu aparelho embaralhados em um código (navegador, idioma, fuso horário e tamanho da tela). Também serve para ver se alguém burla o limite.</li>
<li><b>Se você tem o Pro:</b> sua chave, para conferir se continua ativa.</li>
</ul>
<h2>Outros serviços</h2>
<ul>
<li><b>Cloudflare e GitHub:</b> hospedam a página e, como qualquer site, veem seu endereço de internet e qual página você pediu.</li>
<li><b>jsDelivr:</b> de lá seu navegador baixa o motor que edita os PDFs.</li>
<li><b>Polar:</b> cobra o Pro e cuida da sua compra. Não vemos os dados do seu cartão.</li>
<li><b>Google:</b> só se você usar o Google Drive.</li>
</ul>
<h2>Seus direitos</h2>
<p>Você pode pedir que apaguemos os dados ligados ao seu navegador ou à sua chave. {CONTACTO["pt"]}</p>
<p>Se algo mudar nesta página, publicamos aqui com a nova data.</p>
"""),
    },
    "terminos": {
        "es": ("Términos de uso", "Las condiciones para usar Brilo Lumo, gratis y Pro, explicadas en simple.", f"""
<p class="lead">Estas son las condiciones para usar Brilo Lumo, un editor de PDF hecho en Uruguay por Brilo. Al usarlo, las aceptás.</p>
<h2>Qué podés hacer</h2>
<p>Podés usar Lumo para uso personal o de trabajo, con archivos que tengas derecho a cambiar. No lo uses para falsificar documentos ni para nada ilegal.</p>
<h2>Gratis y Pro</h2>
<p>La versión gratis tiene todas las herramientas y un tope de PDF por día. Guardar en Google Drive cuenta igual que descargar. Pro no tiene ese tope.</p>
<p>Los precios están en <a href="{{home}}#precios">la página de inicio</a>. Pro se renueva solo hasta que lo canceles, y lo podés cancelar cuando quieras desde tu cuenta de Polar, que es quien cobra. Seguís con Pro hasta el final del período que pagaste.</p>
<h2>Tus archivos son tuyos</h2>
<p>No recibimos tus PDF. Revisá siempre el resultado y guardá una copia del original si es importante.</p>
<h2>Sin garantía</h2>
<p>Lumo se ofrece como está. Hacemos lo posible para que ande bien, pero no podemos asegurar que no tenga errores ni que esté siempre disponible. Hasta donde la ley lo permita, no respondemos por pérdidas causadas por usarlo. Tus derechos como consumidor siguen valiendo.</p>
<h2>Código abierto y marcas</h2>
<p>El código está publicado bajo la licencia <a href="https://github.com/brianwider/editor-pdf">AGPL-3.0</a>. Google Drive es una marca de Google LLC. Brilo Lumo no pertenece a Google ni está respaldado por Google.</p>
<h2>Cambios y contacto</h2>
<p>Si cambiamos estas condiciones, lo publicamos acá con la fecha nueva. {CONTACTO["es"]}</p>
"""),
        "en": ("Terms of use", "The terms for using Brilo Lumo, free and Pro, in plain words.", f"""
<p class="lead">These are the terms for using Brilo Lumo, a PDF editor made in Uruguay by Brilo. By using it, you accept them.</p>
<h2>What you can do</h2>
<p>You can use Lumo for personal or work purposes, with files you have the right to change. Don't use it to forge documents or for anything illegal.</p>
<h2>Free and Pro</h2>
<p>The free version has every tool and a daily limit of PDFs. Saving to Google Drive counts the same as downloading. Pro doesn't have that limit.</p>
<p>Prices are on <a href="{{home}}#precios">the home page</a>. Pro renews on its own until you cancel it, and you can cancel anytime from your account with Polar, which handles payments. You keep Pro until the end of the period you paid for.</p>
<h2>Your files are yours</h2>
<p>We don't receive your PDFs. Always check the result, and keep a copy of the original if it matters.</p>
<h2>No warranty</h2>
<p>Lumo is provided as is. We do our best to keep it working well, but we can't promise it's free of errors or always available. As far as the law allows, we aren't responsible for losses caused by using it. Your rights as a consumer still apply.</p>
<h2>Open source and trademarks</h2>
<p>The code is published under the <a href="https://github.com/brianwider/editor-pdf">AGPL-3.0</a> license. Google Drive is a trademark of Google LLC. Brilo Lumo isn't owned or endorsed by Google.</p>
<h2>Changes and contact</h2>
<p>If these terms change, we'll publish it here with the new date. {CONTACTO["en"]}</p>
"""),
        "pt": ("Termos de uso", "As condições para usar o Brilo Lumo, grátis e Pro, explicadas de forma simples.", f"""
<p class="lead">Estas são as condições para usar o Brilo Lumo, um editor de PDF feito no Uruguai pela Brilo. Ao usá-lo, você as aceita.</p>
<h2>O que você pode fazer</h2>
<p>Você pode usar o Lumo para fins pessoais ou de trabalho, com arquivos que tem direito de alterar. Não o use para falsificar documentos nem para nada ilegal.</p>
<h2>Grátis e Pro</h2>
<p>A versão grátis tem todas as ferramentas e um limite de PDFs por dia. Salvar no Google Drive conta igual a baixar. O Pro não tem esse limite.</p>
<p>Os preços estão na <a href="{{home}}#precios">página inicial</a>. O Pro se renova sozinho até você cancelar, e você pode cancelar quando quiser na sua conta da Polar, que é quem cobra. Você continua com o Pro até o fim do período que pagou.</p>
<h2>Seus arquivos são seus</h2>
<p>Não recebemos seus PDFs. Confira sempre o resultado e guarde uma cópia do original se for importante.</p>
<h2>Sem garantia</h2>
<p>O Lumo é oferecido como está. Fazemos o possível para que funcione bem, mas não podemos garantir que não tenha erros nem que esteja sempre disponível. Até onde a lei permitir, não respondemos por perdas causadas pelo uso. Seus direitos como consumidor continuam valendo.</p>
<h2>Código aberto e marcas</h2>
<p>O código está publicado sob a licença <a href="https://github.com/brianwider/editor-pdf">AGPL-3.0</a>. Google Drive é uma marca do Google LLC. O Brilo Lumo não pertence ao Google nem é endossado por ele.</p>
<h2>Mudanças e contato</h2>
<p>Se estas condições mudarem, publicamos aqui com a nova data. {CONTACTO["pt"]}</p>
"""),
    },
    "ayuda": {
        "es": ("Ayuda", "Cómo abrir un PDF de Google Drive con Brilo Lumo, guardarlo y resolver los problemas más comunes.", f"""
<p class="lead">Cómo usar Lumo con Google Drive y qué hacer si algo no anda.</p>
<h2>Abrir un PDF de Google Drive</h2>
<ol>
<li>En Google Drive, en la compu, hacé clic derecho en el PDF.</li>
<li>Elegí <b>Abrir con</b> y después <b>Brilo Lumo</b>.</li>
<li>Tocá <b>Abrir mi PDF de Drive</b>. La primera vez, Google te pide permiso.</li>
</ol>
<h2>Guardar los cambios</h2>
<p>Tocá <b>Guardar</b>. Podés reemplazar el original o dejar una copia en la carpeta Brilo Lumo de tu Drive. En la versión gratis, cada guardado cuenta como una descarga del día.</p>
<h2>Volver a la versión anterior</h2>
<p>En Google Drive, hacé clic derecho en el archivo y buscá las versiones. Google las conserva por un tiempo.</p>
<h2>Si algo no anda</h2>
<ul>
<li><b>No se abre la ventana de Google:</b> permití las ventanas emergentes para Lumo y probá de nuevo.</li>
<li><b>Dice que no tiene permiso:</b> volvé a Drive y abrí el PDF con Abrir con, usando la misma cuenta de Google.</li>
<li><b>No aparece Brilo Lumo en Abrir con:</b> instalalo desde Google Workspace Marketplace. Si tu cuenta es del trabajo o la escuela, puede hacer falta que la habiliten.</li>
<li><b>El texto no se puede editar:</b> puede ser un PDF escaneado, que es una imagen. Podés taparlo con una forma y escribir encima.</li>
</ul>
<h2>Sacarle el permiso a Lumo</h2>
<p>En Lumo, abrí Más opciones y elegí <b>Desconectar Google Drive</b>. También podés hacerlo en <a href="{CONEXIONES}">tu cuenta de Google</a>.</p>
<h2>Contacto</h2>
<p>{CONTACTO["es"]}</p>
"""),
        "en": ("Help", "How to open a PDF from Google Drive with Brilo Lumo, save it and fix the most common problems.", f"""
<p class="lead">How to use Lumo with Google Drive, and what to do if something doesn't work.</p>
<h2>Open a PDF from Google Drive</h2>
<ol>
<li>In Google Drive on a computer, right-click the PDF.</li>
<li>Choose <b>Open with</b>, then <b>Brilo Lumo</b>.</li>
<li>Tap <b>Open my PDF from Drive</b>. The first time, Google asks for your permission.</li>
</ol>
<h2>Save your changes</h2>
<p>Tap <b>Save</b>. You can replace the original or keep a copy in the Brilo Lumo folder in your Drive. In the free version, each save counts as one of the day's downloads.</p>
<h2>Go back to the previous version</h2>
<p>In Google Drive, right-click the file and look for its versions. Google keeps them for a while.</p>
<h2>If something doesn't work</h2>
<ul>
<li><b>The Google window doesn't open:</b> allow pop-ups for Lumo and try again.</li>
<li><b>It says it doesn't have permission:</b> go back to Drive and open the PDF with Open with, using the same Google account.</li>
<li><b>Brilo Lumo isn't under Open with:</b> install it from Google Workspace Marketplace. If you use a work or school account, your administrator may need to allow it.</li>
<li><b>The text can't be edited:</b> it may be a scanned PDF, which is an image. You can cover it with a shape and type on top.</li>
</ul>
<h2>Remove Lumo's permission</h2>
<p>In Lumo, open More options and choose <b>Disconnect Google Drive</b>. You can also do it in <a href="{CONEXIONES}">your Google Account</a>.</p>
<h2>Contact</h2>
<p>{CONTACTO["en"]}</p>
"""),
        "pt": ("Ajuda", "Como abrir um PDF do Google Drive com o Brilo Lumo, salvar e resolver os problemas mais comuns.", f"""
<p class="lead">Como usar o Lumo com o Google Drive e o que fazer se algo não funcionar.</p>
<h2>Abrir um PDF do Google Drive</h2>
<ol>
<li>No Google Drive, no computador, clique com o botão direito no PDF.</li>
<li>Escolha <b>Abrir com</b> e depois <b>Brilo Lumo</b>.</li>
<li>Toque em <b>Abrir meu PDF do Drive</b>. Na primeira vez, o Google pede sua permissão.</li>
</ol>
<h2>Salvar as alterações</h2>
<p>Toque em <b>Salvar</b>. Você pode substituir o original ou deixar uma cópia na pasta Brilo Lumo do seu Drive. Na versão grátis, cada vez que você salva conta como um download do dia.</p>
<h2>Voltar à versão anterior</h2>
<p>No Google Drive, clique com o botão direito no arquivo e procure as versões. O Google as guarda por um tempo.</p>
<h2>Se algo não funcionar</h2>
<ul>
<li><b>A janela do Google não abre:</b> permita pop-ups para o Lumo e tente de novo.</li>
<li><b>Diz que não tem permissão:</b> volte ao Drive e abra o PDF com Abrir com, usando a mesma conta do Google.</li>
<li><b>O Brilo Lumo não aparece em Abrir com:</b> instale pelo Google Workspace Marketplace. Se a conta for do trabalho ou da escola, pode ser preciso que liberem.</li>
<li><b>O texto não pode ser editado:</b> pode ser um PDF digitalizado, que é uma imagem. Você pode cobri-lo com uma forma e escrever por cima.</li>
</ul>
<h2>Tirar a permissão do Lumo</h2>
<p>No Lumo, abra Mais opções e escolha <b>Desconectar o Google Drive</b>. Também dá para fazer isso na <a href="{CONEXIONES}">sua conta do Google</a>.</p>
<h2>Contato</h2>
<p>{CONTACTO["pt"]}</p>
"""),
    },
}
AL_DIA = {"es": "Última actualización", "en": "Last updated", "pt": "Última atualização"}
CSS = """
  .legal { max-width: 720px; padding-top: 48px; padding-bottom: 72px; }
  .legal h1 { font-size: clamp(32px, 5vw, 46px); max-width: none; margin: 0 0 6px; }
  .legal .fecha { color: var(--muted); font-size: 14px; margin: 0 0 26px; }
  .legal .lead { font-size: 18px; max-width: none; }
  .legal h2 { font-size: 23px; margin: 38px 0 10px; }
  .legal p, .legal li { font-size: 16.5px; }
  .legal ul, .legal ol { padding-left: 22px; } .legal li { margin: 8px 0; }
"""


def pagina(clave, lang):
    t = g.UI[lang]
    paths = RUTAS[clave]
    titulo, desc, cuerpo = TEXTOS[clave][lang]
    sub = "../" if lang == "es" else "../../"
    editor = f"{sub}editor/" + ("" if lang == "es" else f"?lang={lang}")
    css = g.CSS_ES.replace("url('editor/fonts/", f"url('{sub}editor/fonts/")
    return f"""<!doctype html>
<html lang="{t["html_lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{g.e(titulo)} | Brilo Lumo</title>
<meta name="description" content="{g.e(desc)}">
<link rel="canonical" href="{g.url(paths[lang])}">
{g.alternativas(paths)}{g.auto_idioma(paths, lang)}<meta name="theme-color" content="#2b4fe0">
<link rel="icon" href="{sub}favicon.svg" type="image/svg+xml">
<style>{css}{CSS}</style>
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="brand" href="../"><i>{g.STEP_ICON}</i>Brilo Lumo</a>
    <nav class="links" aria-label="{t["nav"]}">
      {g.selector(paths, lang)}
      <a class="btn primary small" href="{editor}">{t["open"]}</a>
    </nav>
  </div>
</header>
<main class="wrap legal">
<h1>{g.e(titulo)}</h1>
<p class="fecha">{AL_DIA[lang]}: {FECHA[lang]}</p>{cuerpo.replace("{home}", "../")}</main>
<footer>
  <div class="wrap">
    <span>Brilo Lumo · {t["made"]}</span>
    <nav aria-label="{t["foot"]}">
      <a href="{editor}">{t["editor"]}</a>
{g.pie_legal(lang, sub)}
    </nav>
  </div>
</footer>
{g.SELECTOR_JS}
</body>
</html>
"""


def main():
    for clave, paths in RUTAS.items():
        for lang in g.LANGS:
            carpeta = g.ROOT / paths[lang].strip("/")
            carpeta.mkdir(parents=True, exist_ok=True)
            (carpeta / "index.html").write_text(pagina(clave, lang), encoding="utf-8")
    print(f"{len(RUTAS) * len(g.LANGS)} páginas de privacidad, términos y ayuda")


if __name__ == "__main__":
    main()
