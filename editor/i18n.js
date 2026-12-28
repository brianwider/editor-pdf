// Idiomas del editor: español (el texto original del código), inglés y portugués.
//
// El editor está escrito en español. Este archivo mira la página y cambia cada
// texto que encuentra en el diccionario por el del idioma elegido, también los
// que aparecen después (diálogos, avisos, errores del motor). Los textos del PDF
// (todo lo que está dentro de #pages), lo que escribe la persona y el nombre del
// archivo no se tocan nunca.
//
// El idioma sale de ?lang=, después de lo que eligió antes la persona
// (localStorage 'lumo.lang') y si no del idioma del navegador. Si el navegador
// no está en ninguno de los tres, se usa inglés.
(function () {
  const LANGS = ['es', 'en', 'pt'];
  const KEY = 'lumo.lang';

  // [español, inglés, portugués]
  const WORDS = [
    // Bienvenida
    ['Cambiá cualquier PDF escribiendo encima.', 'Change any PDF by typing right on it.', 'Mude qualquer PDF escrevendo por cima.'],
    ['Hacé clic en un texto y editalo. La letra, el tamaño y la posición se mantienen. Tu archivo no sale de tu equipo.', 'Click any text and edit it. The font, size and position stay the same. Your file never leaves your device.', 'Clique em um texto e edite. A fonte, o tamanho e a posição continuam iguais. Seu arquivo não sai do seu aparelho.'],
    ['Elegir PDF', 'Choose a PDF', 'Escolher PDF'],
    ['O soltalo en cualquier parte de esta ventana.', 'Or drop it anywhere in this window.', 'Ou solte em qualquer lugar desta janela.'],
    ['Presupuesto de obra', 'Renovation quote', 'Orçamento de obra'],
    ['Cliente: Acme SA', 'Client: Acme Inc.', 'Cliente: Acme Ltda.'],
    ['$ 1.500', '$1,500', '$ 1.500'],
    ['$ 2.750', '$2,750', '$ 2.750'],
    ['Idioma', 'Language', 'Idioma'],
    // Barra de arriba y buscador
    ['Deshacer', 'Undo', 'Desfazer'],
    ['Rehacer', 'Redo', 'Refazer'],
    ['Alejar', 'Zoom out', 'Diminuir zoom'],
    ['Acercar', 'Zoom in', 'Aumentar zoom'],
    ['Ajustar al ancho de la ventana', 'Fit to window width', 'Ajustar à largura da janela'],
    ['Buscar y reemplazar', 'Find and replace', 'Localizar e substituir'],
    ['Más opciones', 'More options', 'Mais opções'],
    ['Abrir otro PDF', 'Open another PDF', 'Abrir outro PDF'],
    ['Abrir', 'Open', 'Abrir'],
    ['Descargar', 'Download', 'Baixar'],
    ['Buscar en el documento', 'Search the document', 'Buscar no documento'],
    ['Buscar', 'Find', 'Buscar'],
    ['Anterior', 'Previous', 'Anterior'],
    ['Siguiente', 'Next', 'Próximo'],
    ['Mayúsculas exactas', 'Match case', 'Diferenciar maiúsculas'],
    ['Reemplazar por', 'Replace with', 'Substituir por'],
    ['Reemplazar todo', 'Replace all', 'Substituir tudo'],
    ['Cerrar búsqueda', 'Close search', 'Fechar busca'],
    ['Sin resultados', 'No results', 'Nenhum resultado'],
    ['Se reemplazó 1 coincidencia.', 'Replaced 1 match.', '1 ocorrência substituída.'],
    // Herramientas
    ['Herramientas', 'Tools', 'Ferramentas'],
    ['Editar y mover', 'Edit and move', 'Editar e mover'],
    ['Editar', 'Edit', 'Editar'],
    ['Agregar texto', 'Add text', 'Adicionar texto'],
    ['Texto', 'Text', 'Texto'],
    ['Colocar firma', 'Place a signature', 'Inserir assinatura'],
    ['Firma', 'Signature', 'Assinatura'],
    ['Agregar imagen', 'Add an image', 'Adicionar imagem'],
    ['Imagen', 'Image', 'Imagem'],
    ['Resaltar', 'Highlight', 'Destacar'],
    ['Dibujar', 'Draw', 'Desenhar'],
    ['Formas', 'Shapes', 'Formas'],
    ['Páginas', 'Pages', 'Páginas'],
    ['Propiedades', 'Properties', 'Propriedades'],
    // Páginas
    ['Arrastrá para cambiar el orden', 'Drag to reorder', 'Arraste para mudar a ordem'],
    ['Girar', 'Rotate', 'Girar'],
    ['Duplicar', 'Duplicate', 'Duplicar'],
    ['Eliminar', 'Delete', 'Excluir'],
    ['Página nueva', 'New page', 'Nova página'],
    ['Girar a la derecha', 'Rotate right', 'Girar para a direita'],
    ['Girar a la izquierda', 'Rotate left', 'Girar para a esquerda'],
    ['Agregar página en blanco después', 'Add a blank page after it', 'Adicionar uma página em branco depois'],
    ['Documento', 'Document', 'Documento'],
    ['Agregar otro PDF después de esta página', 'Add another PDF after this page', 'Adicionar outro PDF depois desta página'],
    ['Numerar páginas', 'Number the pages', 'Numerar páginas'],
    ['Agregar marca de agua', 'Add a watermark', "Adicionar marca d'água"],
    ['Título, autor y otros datos', 'Title, author and other details', 'Título, autor e outros dados'],
    ['Código abierto', 'Open source', 'Código aberto'],
    ['Código fuente (licencia AGPL)', 'Source code (AGPL license)', 'Código-fonte (licença AGPL)'],
    ['Abajo', 'Bottom', 'Embaixo'],
    ['Arriba', 'Top', 'Em cima'],
    ['Formato', 'Format', 'Formato'],
    ['Posición', 'Position', 'Posição'],
    ['Numerar', 'Add numbers', 'Numerar'],
    ['Agregar', 'Add', 'Adicionar'],
    ['Datos del documento', 'Document details', 'Dados do documento'],
    ['Título', 'Title', 'Título'],
    ['Autor', 'Author', 'Autor'],
    ['Asunto', 'Subject', 'Assunto'],
    ['Palabras clave', 'Keywords', 'Palavras-chave'],
    ['Datos guardados.', 'Details saved.', 'Dados salvos.'],
    // Elementos y panel
    ['Seleccionar elemento', 'Select item', 'Selecionar elemento'],
    ['Campo del formulario', 'Form field', 'Campo do formulário'],
    ['Cambiar tamaño de letra', 'Change font size', 'Mudar o tamanho da letra'],
    ['Cambiar tamaño', 'Resize', 'Redimensionar'],
    ['Negrita', 'Bold', 'Negrito'],
    ['Cursiva', 'Italic', 'Itálico'],
    ['Subrayado', 'Underline', 'Sublinhado'],
    ['Tachado', 'Strikethrough', 'Tachado'],
    ['Letra más chica', 'Smaller text', 'Letra menor'],
    ['Letra más grande', 'Larger text', 'Letra maior'],
    ['Borrar', 'Delete', 'Apagar'],
    ['Acciones rápidas', 'Quick actions', 'Ações rápidas'],
    ['Elegir otro color', 'Pick another color', 'Escolher outra cor'],
    ['Sin color', 'No color', 'Sem cor'],
    ['Empezá por acá', 'Start here', 'Comece por aqui'],
    ['Cambiar un texto', 'Change some text', 'Alterar um texto'],
    ['Hacé clic en cualquier texto y escribí encima.', 'Click any text and type over it.', 'Clique em qualquer texto e escreva por cima.'],
    ['Moverlo', 'Move it', 'Mover'],
    ['Arrastralo a donde quieras. Con los puntos cambiás su ancho o tamaño.', 'Drag it wherever you want. Use the dots to change its width or size.', 'Arraste para onde quiser. Com os pontos você muda a largura ou o tamanho.'],
    ['Firmar', 'Sign', 'Assinar'],
    ['Elegí Firma en la barra de la izquierda y hacé clic en la página.', 'Choose Signature in the left bar and click the page.', 'Escolha Assinatura na barra da esquerda e clique na página.'],
    ['Guardar', 'Save', 'Salvar'],
    ['Tocá Descargar. Tu archivo original no cambia.', 'Tap Download. Your original file stays as it was.', 'Toque em Baixar. Seu arquivo original não muda.'],
    ['Atajos de teclado', 'Keyboard shortcuts', 'Atalhos de teclado'],
    ['Salto de línea', 'Line break', 'Quebra de linha'],
    ['Mover de a poco', 'Nudge', 'Mover aos poucos'],
    ['Flechas', 'Arrow keys', 'Setas'],
    ['Supr', 'Delete', 'Delete'],
    ['Hacé clic en la página donde quieras escribir.', 'Click where you want to type on the page.', 'Clique na página onde quer escrever.'],
    ['Arrastrá sobre lo que quieras resaltar. Podés hacerlo varias veces.', 'Drag over what you want to highlight. You can do it as many times as you like.', 'Arraste sobre o que quiser destacar. Dá para fazer várias vezes.'],
    ['Dibujá con el mouse o el trackpad.', 'Draw with your mouse or trackpad.', 'Desenhe com o mouse ou o trackpad.'],
    ['Arrastrá sobre la página para dibujar.', 'Drag on the page to draw.', 'Arraste na página para desenhar.'],
    ['Rectángulo', 'Rectangle', 'Retângulo'],
    ['Elipse', 'Ellipse', 'Elipse'],
    ['Línea', 'Line', 'Linha'],
    ['Tipo de forma', 'Shape type', 'Tipo de forma'],
    ['Color', 'Color', 'Cor'],
    ['Relleno', 'Fill', 'Preenchimento'],
    ['Grosor', 'Thickness', 'Espessura'],
    ['Terminar', 'Done', 'Concluir'],
    ['Buscar en Google', 'Search Google Fonts', 'Buscar no Google Fonts'],
    ['Cargar archivo', 'Upload a file', 'Carregar arquivo'],
    ['Contenido', 'Content', 'Conteúdo'],
    ['Fuentes de este PDF', 'Fonts in this PDF', 'Fontes deste PDF'],
    ['Instaladas en tu compu', 'Installed on your computer', 'Instaladas no seu computador'],
    ['Cargadas por vos', 'Uploaded by you', 'Carregadas por você'],
    ['Fuente', 'Font', 'Fonte'],
    ['Tamaño', 'Size', 'Tamanho'],
    ['Estilo', 'Style', 'Estilo'],
    ['Alineación', 'Alignment', 'Alinhamento'],
    ['Izquierda', 'Left', 'Esquerda'],
    ['Centro', 'Center', 'Centro'],
    ['Derecha', 'Right', 'Direita'],
    ['Justif.', 'Justify', 'Justif.'],
    ['Fondo y opacidad', 'Background and opacity', 'Fundo e opacidade'],
    ['Color de fondo', 'Background color', 'Cor de fundo'],
    ['Sin fondo', 'No background', 'Sem fundo'],
    ['Opacidad', 'Opacity', 'Opacidade'],
    ['Posición y tamaño', 'Position and size', 'Posição e tamanho'],
    ['Horizontal', 'Horizontal', 'Horizontal'],
    ['Vertical', 'Vertical', 'Vertical'],
    ['Ancho', 'Width', 'Largura'],
    ['Alto', 'Height', 'Altura'],
    ['Giro', 'Rotation', 'Rotação'],
    ['Pasar a otra línea al llegar al ancho', 'Wrap text at this width', 'Quebrar a linha ao chegar na largura'],
    ['Espaciado y mayúsculas', 'Spacing and case', 'Espaçamento e maiúsculas'],
    ['Entre letras', 'Letter spacing', 'Entre letras'],
    ['Entre líneas', 'Line spacing', 'Entre linhas'],
    ['MAYÚSCULAS', 'UPPERCASE', 'MAIÚSCULAS'],
    ['minúsculas', 'lowercase', 'minúsculas'],
    ['Forma', 'Shape', 'Forma'],
    ['Dibujo', 'Drawing', 'Desenho'],
    ['Elemento', 'Item', 'Elemento'],
    ['Sin borde', 'No border', 'Sem borda'],
    ['Sin relleno', 'No fill', 'Sem preenchimento'],
    ['Traer al frente', 'Bring to front', 'Trazer para frente'],
    ['Enviar al fondo', 'Send to back', 'Enviar para trás'],
    ['Esa imagen no se pudo leer. Probá con PNG o JPG.', "That image couldn't be read. Try a PNG or JPG.", 'Não foi possível ler essa imagem. Tente com PNG ou JPG.'],
    // Firmas
    ['Todavía no cargaste ninguna firma.', "You haven't added a signature yet.", 'Você ainda não adicionou nenhuma assinatura.'],
    ['Eliminar esta firma', 'Delete this signature', 'Excluir esta assinatura'],
    ['Elegir esta firma', 'Use this signature', 'Usar esta assinatura'],
    ['Cargar firma', 'Upload a signature', 'Carregar assinatura'],
    ['Dibujar firma', 'Draw a signature', 'Desenhar assinatura'],
    ['Elegí una firma y hacé clic en la página donde va.', 'Pick a signature and click where it goes on the page.', 'Escolha uma assinatura e clique na página onde ela vai.'],
    ['Las firmas quedan guardadas solo en este navegador. Si la computadora es compartida, borralas al terminar.', 'Signatures are saved only in this browser. On a shared computer, delete them when you finish.', 'As assinaturas ficam salvas só neste navegador. Se o computador for compartilhado, apague-as ao terminar.'],
    ['Quitar el fondo de la imagen', 'Remove the image background', 'Remover o fundo da imagem'],
    ['Espacio para dibujar la firma', 'Area to draw your signature', 'Área para desenhar a assinatura'],
    ['Borrar y empezar de nuevo', 'Clear and start over', 'Apagar e começar de novo'],
    ['Dibujá tu firma', 'Draw your signature', 'Desenhe sua assinatura'],
    ['Firmá adentro del recuadro con el mouse, el trackpad o el dedo.', 'Sign inside the box with your mouse, trackpad or finger.', 'Assine dentro do quadro com o mouse, o trackpad ou o dedo.'],
    ['Primero dibujá tu firma en el recuadro.', 'Draw your signature in the box first.', 'Primeiro desenhe sua assinatura no quadro.'],
    ['Firma guardada. Hacé clic en la página donde va.', 'Signature saved. Click where it goes on the page.', 'Assinatura salva. Clique na página onde ela vai.'],
    ['Guardar firma', 'Save signature', 'Salvar assinatura'],
    ['Escribir firma', 'Type a signature', 'Digitar assinatura'],
    ['Escribí tu firma', 'Type your signature', 'Digite sua assinatura'],
    ['Tu nombre y apellido', 'Your full name', 'Seu nome e sobrenome'],
    ['Nombre', 'Name', 'Nome'],
    ['Estilo de la firma', 'Signature style', 'Estilo da assinatura'],
    ['Tu firma', 'Your signature', 'Sua assinatura'],
    ['Manuscrita', 'Handwritten', 'Manuscrita'],
    ['Suelta', 'Casual', 'Solta'],
    ['Clásica', 'Classic', 'Clássica'],
    ['Escribí tu nombre para armar la firma.', 'Type your name to create the signature.', 'Digite seu nome para criar a assinatura.'],
    ['¿Eliminar esta firma guardada? Las ya colocadas no cambian.', "Delete this saved signature? The ones you've already placed won't change.", 'Excluir esta assinatura salva? As que você já inseriu não mudam.'],
    ['Primero cargá una imagen de tu firma.', 'Upload an image of your signature first.', 'Primeiro carregue uma imagem da sua assinatura.'],
    ['Por ejemplo 2-4, 7', 'For example 2-4, 7', 'Por exemplo 2-4, 7'],
    ['Se colocó en 1 página más.', 'Added to 1 more page.', 'Inserido em mais 1 página.'],
    ['Colocar en otras páginas', 'Place on other pages', 'Inserir em outras páginas'],
    ['Todas', 'All', 'Todas'],
    ['Colocar', 'Place', 'Inserir'],
    // Abrir y descargar
    ['No se pudo completar la acción.', "That couldn't be done. Try again.", 'Não foi possível concluir a ação.'],
    ['Cambios sin descargar', 'Changes not downloaded yet', 'Alterações ainda não baixadas'],
    ['Vas a perder los cambios sin descargar. ¿Abrir otro PDF igual?', "You'll lose the changes you haven't downloaded. Open another PDF anyway?", 'Você vai perder as alterações que não baixou. Abrir outro PDF mesmo assim?'],
    ['El PDF se abrió sin contraseña. Podés ponerle una al descargarlo.', 'The PDF opened without its password. You can add one when you download it.', 'O PDF foi aberto sem a senha. Você pode colocar uma ao baixar.'],
    ['PDF con contraseña', 'Password-protected PDF', 'PDF com senha'],
    ['Este PDF parece escaneado (es una imagen), así que su texto no se puede editar. Podés taparlo con una forma y escribir encima con Texto.', "This PDF looks scanned (it's an image), so its text can't be edited. You can cover it with a shape and type on top with Text.", 'Este PDF parece digitalizado (é uma imagem), então o texto não pode ser editado. Você pode cobri-lo com uma forma e escrever por cima com Texto.'],
    ['Cancelar', 'Cancel', 'Cancelar'],
    ['Cerrar', 'Close', 'Fechar'],
    ['Todas, o por ejemplo 1-3, 5', 'All, or for example 1-3, 5', 'Todas, ou por exemplo 1-3, 5'],
    ['Sin contraseña', 'No password', 'Sem senha'],
    ['Escribila de nuevo', 'Type it again', 'Digite de novo'],
    ['Repetir la contraseña', 'Repeat the password', 'Repetir a senha'],
    ['Descargar PDF', 'Download PDF', 'Baixar PDF'],
    ['Contraseña para abrirlo', 'Password to open it', 'Senha para abrir'],
    ['Las dos contraseñas no coinciden. Escribilas de nuevo.', "The passwords don't match. Type them again.", 'As senhas não coincidem. Digite de novo.'],
    ['Guardado', 'Saved', 'Salvo'],
    ['Descargado', 'Downloaded', 'Baixado'],
    // Instalar como app y descargas en el iPhone o en el navegador de otra app
    ['Instalar Lumo como app', 'Install Lumo as an app', 'Instalar o Lumo como app'],
    ['No mostrar más', "Don't show again", 'Não mostrar mais'],
    ['Estás en el navegador de otra app (Instagram, Facebook o similar) y ahí la descarga puede fallar. Para ir a lo seguro, abrí Lumo en Safari o Chrome desde el menú ⋯ de arriba.', "You're in another app's browser (Instagram, Facebook or similar), and downloads may fail there. To be safe, open Lumo in Safari or Chrome from the ⋯ menu at the top.", 'Você está no navegador de outro app (Instagram, Facebook ou parecido) e ali o download pode falhar. Para garantir, abra o Lumo no Safari ou no Chrome pelo menu ⋯ lá em cima.'],
    ['Tu PDF está listo', 'Your PDF is ready', 'Seu PDF está pronto'],
    ['Tocá Guardar y elegí dónde: «Guardar en Archivos», WhatsApp, Mail o la app que quieras.', 'Tap Save and choose where: “Save to Files”, WhatsApp, Mail or any app you like.', 'Toque em Salvar e escolha onde: “Salvar em Arquivos”, WhatsApp, Mail ou o app que quiser.'],
    ['PDF listo.', 'PDF ready.', 'PDF pronto.'],
    ['PDF guardado.', 'PDF saved.', 'PDF salvo.'],
    ['PDF descargado.', 'PDF downloaded.', 'PDF baixado.'],
    // Google Drive (drive.js)
    ['Tu PDF de Google Drive', 'Your PDF from Google Drive', 'Seu PDF do Google Drive'],
    ['Lumo solo puede ver los archivos que abrís con él, no el resto de tu Drive. El PDF va directo de Google a este navegador.', 'Lumo can only see the files you open with it, not the rest of your Drive. The PDF goes straight from Google to this browser.', 'O Lumo só vê os arquivos que você abre com ele, não o resto do seu Drive. O PDF vai direto do Google para este navegador.'],
    ['Abrir mi PDF de Drive', 'Open my PDF from Drive', 'Abrir meu PDF do Drive'],
    ['Probar de nuevo', 'Try again', 'Tentar de novo'],
    ['Esperando tu permiso en la ventana de Google…', 'Waiting for your permission in the Google window…', 'Esperando sua permissão na janela do Google…'],
    ['Buscando tu PDF en Google Drive…', 'Finding your PDF in Google Drive…', 'Buscando seu PDF no Google Drive…'],
    ['Abriendo tu PDF…', 'Opening your PDF…', 'Abrindo seu PDF…'],
    ['Google no nos dijo qué archivo abrir. Volvé a Drive y probá de nuevo con clic derecho, Abrir con, Brilo Lumo.', 'Google didn\'t tell us which file to open. Go back to Drive and try again: right-click, Open with, Brilo Lumo.', 'O Google não informou qual arquivo abrir. Volte ao Drive e tente de novo: clique direito, Abrir com, Brilo Lumo.'],
    ['Lumo todavía no está conectado con Google Drive. Podés descargar el PDF y abrirlo acá.', 'Lumo isn\'t connected to Google Drive yet. You can download the PDF and open it here.', 'O Lumo ainda não está conectado ao Google Drive. Você pode baixar o PDF e abri-lo aqui.'],
    ['Lumo todavía no está conectado con Google Drive. Probá más tarde.', 'Lumo isn\'t connected to Google Drive yet. Try again later.', 'O Lumo ainda não está conectado ao Google Drive. Tente mais tarde.'],
    ['Lumo abre de a un PDF. Se abrió el primero que elegiste.', 'Lumo opens one PDF at a time. It opened the first one you picked.', 'O Lumo abre um PDF por vez. Abrimos o primeiro que você escolheu.'],
    ['Se cortó la conexión con Google Drive. Fijate tu internet y probá de nuevo.', 'The connection to Google Drive dropped. Check your internet and try again.', 'A conexão com o Google Drive caiu. Confira sua internet e tente de novo.'],
    ['Lumo no tiene permiso para ver ese archivo. Volvé a Drive y abrilo con clic derecho, Abrir con, Brilo Lumo. Si tenés varias cuentas de Google, fijate de elegir la misma.', 'Lumo doesn\'t have permission to see that file. Go back to Drive and open it with right-click, Open with, Brilo Lumo. If you have several Google accounts, make sure to pick the same one.', 'O Lumo não tem permissão para ver esse arquivo. Volte ao Drive e abra com clique direito, Abrir com, Brilo Lumo. Se você tem várias contas do Google, escolha a mesma.'],
    ['Quien compartió este archivo no permite descargarlo, así que Lumo no lo puede abrir.', 'The person who shared this file doesn\'t allow downloads, so Lumo can\'t open it.', 'Quem compartilhou este arquivo não permite baixá-lo, então o Lumo não consegue abrir.'],
    ['No se pudo cargar la página de permisos de Google. Fijate tu internet, o si tenés un bloqueador pausalo acá, y probá de nuevo.', 'Google\'s permission page couldn\'t load. Check your internet, or pause your blocker on this site if you use one, and try again.', 'A página de permissões do Google não carregou. Confira sua internet, ou pause seu bloqueador neste site se usar um, e tente de novo.'],
    ['Sin tu permiso, Lumo no puede abrir ni guardar el archivo. Tocá el botón de nuevo y elegí Permitir.', 'Without your permission, Lumo can\'t open or save the file. Tap the button again and choose Allow.', 'Sem sua permissão, o Lumo não consegue abrir nem salvar o arquivo. Toque no botão de novo e escolha Permitir.'],
    ['La persona que administra tu cuenta de Google no permite usar Lumo. Pedile que lo habilite, o descargá el PDF y abrilo acá.', 'Your Google account\'s administrator doesn\'t allow Lumo. Ask them to enable it, or download the PDF and open it here.', 'Quem administra sua conta do Google não permite o Lumo. Peça para liberar, ou baixe o PDF e abra aqui.'],
    ['Esa cuenta de Google no puede usar Lumo. Probá con otra.', 'That Google account can\'t use Lumo. Try another one.', 'Essa conta do Google não pode usar o Lumo. Tente com outra.'],
    ['Google no pudo darle permiso a Lumo. Probá de nuevo.', 'Google couldn\'t give Lumo permission. Try again.', 'O Google não conseguiu dar permissão ao Lumo. Tente de novo.'],
    ['Faltó marcar el permiso de Google Drive. Tocá el botón de nuevo y dejá la casilla marcada.', 'The Google Drive permission wasn\'t checked. Tap the button again and leave the box checked.', 'Faltou marcar a permissão do Google Drive. Toque no botão de novo e deixe a caixa marcada.'],
    ['Ya está. Tocá el botón de nuevo para seguir.', 'Ready. Tap the button again to continue.', 'Pronto. Toque no botão de novo para continuar.'],
    ['Tu navegador bloqueó la ventana de Google. Permití las ventanas emergentes para Lumo y probá de nuevo.', 'Your browser blocked the Google window. Allow pop-ups for Lumo and try again.', 'Seu navegador bloqueou a janela do Google. Permita pop-ups para o Lumo e tente de novo.'],
    ['Se cerró la ventana de Google antes de terminar. Tocá el botón de nuevo.', 'The Google window closed before finishing. Tap the button again.', 'A janela do Google fechou antes de terminar. Toque no botão de novo.'],
    ['El permiso de Google venció. Tocá el botón de nuevo para renovarlo.', 'Google\'s permission expired. Tap the button again to renew it.', 'A permissão do Google venceu. Toque no botão de novo para renovar.'],
    ['Tu Google Drive está lleno. Liberá espacio y probá de nuevo, o descargá el PDF.', 'Your Google Drive is full. Free up space and try again, or download the PDF.', 'Seu Google Drive está cheio. Libere espaço e tente de novo, ou baixe o PDF.'],
    ['Google Drive no respondió. Esperá un momento y probá de nuevo.', 'Google Drive didn\'t respond. Wait a moment and try again.', 'O Google Drive não respondeu. Espere um momento e tente de novo.'],
    ['Google Drive no pudo completar el pedido. Probá de nuevo.', 'Google Drive couldn\'t complete the request. Try again.', 'O Google Drive não conseguiu concluir o pedido. Tente de novo.'],
    ['No tenés permiso para cambiar este archivo. Podés guardar una copia.', 'You don\'t have permission to change this file. You can save a copy.', 'Você não tem permissão para alterar este arquivo. Pode salvar uma cópia.'],
    ['Ese archivo no es un PDF. Lumo solo abre archivos PDF.', 'That file isn\'t a PDF. Lumo only opens PDF files.', 'Esse arquivo não é um PDF. O Lumo só abre arquivos PDF.'],
    ['Ese archivo está en la papelera de Drive. Restauralo y probá de nuevo.', 'That file is in your Drive trash. Restore it and try again.', 'Esse arquivo está na lixeira do Drive. Restaure e tente de novo.'],
    ['Ese archivo está en la papelera de Drive. Restauralo o guardá una copia.', 'That file is in your Drive trash. Restore it or save a copy.', 'Esse arquivo está na lixeira do Drive. Restaure ou salve uma cópia.'],
    ['Guardar en Google Drive', 'Save to Google Drive', 'Salvar no Google Drive'],
    ['Reemplazar el original', 'Replace the original', 'Substituir o original'],
    ['Drive conserva la versión anterior por un tiempo.', 'Drive keeps the previous version for a while.', 'O Drive guarda a versão anterior por um tempo.'],
    ['Guardar una copia', 'Save a copy', 'Salvar uma cópia'],
    ['Queda en la carpeta Brilo Lumo de tu Drive.', 'It goes in the Brilo Lumo folder in your Drive.', 'Fica na pasta Brilo Lumo do seu Drive.'],
    ['Este archivo lo podés ver pero no cambiar, así que se guarda una copia en la carpeta Brilo Lumo de tu Drive.', 'You can view this file but not change it, so a copy is saved in the Brilo Lumo folder in your Drive.', 'Você pode ver este arquivo, mas não alterá-lo, então salvamos uma cópia na pasta Brilo Lumo do seu Drive.'],
    ['Este PDF tenía contraseña. Si la dejás vacía, se guarda sin protección.', 'This PDF had a password. If you leave it blank, it\'s saved without protection.', 'Este PDF tinha senha. Se você deixar em branco, ele é salvo sem proteção.'],
    ['Esperando a Google…', 'Waiting for Google…', 'Esperando o Google…'],
    ['Guardando…', 'Saving…', 'Salvando…'],
    ['Este archivo cambió en Drive después de que lo abriste. ¿Reemplazarlo igual con tu versión?', 'This file changed in Drive after you opened it. Replace it with your version anyway?', 'Este arquivo mudou no Drive depois que você o abriu. Substituir pela sua versão mesmo assim?'],
    ['Guardado en Drive', 'Saved to Drive', 'Salvo no Drive'],
    ['Guardado en Google Drive.', 'Saved to Google Drive.', 'Salvo no Google Drive.'],
    ['Copia guardada en la carpeta Brilo Lumo de tu Drive.', 'Copy saved in the Brilo Lumo folder in your Drive.', 'Cópia salva na pasta Brilo Lumo do seu Drive.'],
    ['Google no pudo desconectar Lumo. Probá de nuevo.', 'Google couldn\'t disconnect Lumo. Try again.', 'O Google não conseguiu desconectar o Lumo. Tente de novo.'],
    ['Lumo ya no tiene permiso en tu Google Drive. Para guardar estos cambios, descargá el PDF.', 'Lumo no longer has access to your Google Drive. To keep these changes, download the PDF.', 'O Lumo não tem mais permissão no seu Google Drive. Para manter estas alterações, baixe o PDF.'],
    ['Cambios sin guardar', 'Unsaved changes', 'Alterações não salvas'],
    ['Vas a perder los cambios sin guardar. ¿Abrir otro PDF igual?', 'You\'ll lose your unsaved changes. Open another PDF anyway?', 'Você vai perder as alterações não salvas. Abrir outro PDF mesmo assim?'],
    ['Tocá Guardar y elegí si reemplazás el original o dejás una copia en tu Drive.', 'Tap Save and choose whether to replace the original or keep a copy in your Drive.', 'Toque em Salvar e escolha se substitui o original ou deixa uma cópia no seu Drive.'],
    ['Descargar a este equipo', 'Download to this device', 'Baixar neste aparelho'],
    ['Desconectar Google Drive', 'Disconnect Google Drive', 'Desconectar o Google Drive'],
    // Pro y pagos
    ['Pegá acá tu clave de licencia', 'Paste your license key here', 'Cole aqui sua chave de licença'],
    ['Con Pro descargás todos los PDF que quieras, en hasta 3 equipos.', 'With Pro you can download as many PDFs as you want, on up to 3 devices.', 'Com o Pro você baixa quantos PDFs quiser, em até 3 aparelhos.'],
    ['Ver planes y precios', 'See plans and prices', 'Ver planos e preços'],
    ['¿Ya tenés una clave?', 'Already have a key?', 'Já tem uma chave?'],
    ['Revisando…', 'Checking…', 'Verificando…'],
    ['Listo, ya tenés Pro en este equipo.', 'Done. Pro is now active on this device.', 'Pronto, o Pro já está ativo neste aparelho.'],
    ['Activar', 'Activate', 'Ativar'],
    ['Tenés Pro', 'You have Pro', 'Você tem o Pro'],
    ['Versión gratis: te queda 1 descarga hoy', 'Free version: 1 download left today', 'Versão grátis: resta 1 download hoje'],
    ['Pasarme a Pro', 'Upgrade to Pro', 'Mudar para o Pro'],
    ['Pegá la clave que te llegó por mail.', 'Paste the key you got by email.', 'Cole a chave que chegou no seu e-mail.'],
    ['No pudimos conectarnos para revisar la clave. Fijate tu conexión y probá de nuevo.', "We couldn't connect to check the key. Check your connection and try again.", 'Não conseguimos conectar para verificar a chave. Confira sua conexão e tente de novo.'],
    ['Polar no respondió. Probá de nuevo en un rato.', "Polar didn't respond. Try again in a little while.", 'A Polar não respondeu. Tente de novo daqui a pouco.'],
    ['No encontramos esa clave, o la suscripción ya no está activa.', "We couldn't find that key, or the subscription is no longer active.", 'Não encontramos essa chave, ou a assinatura não está mais ativa.'],
    ['Esa clave ya está activada en el máximo de equipos. Podés liberar uno desde tu cuenta de Polar.', 'That key is already active on the maximum number of devices. You can free one up from your Polar account.', 'Essa chave já está ativa no número máximo de aparelhos. Você pode liberar um na sua conta da Polar.'],
    ['No pudimos revisar tus descargas gratis. Fijate tu conexión y probá de nuevo.', "We couldn't check your free downloads. Check your connection and try again.", 'Não conseguimos verificar seus downloads grátis. Confira sua conexão e tente de novo.'],
    ['No pudimos revisar tus descargas. Probá de nuevo en un rato.', "We couldn't check your downloads. Try again in a little while.", 'Não conseguimos verificar seus downloads. Tente de novo daqui a pouco.'],
    ['Pedido inválido.', 'Invalid request.', 'Pedido inválido.'],
    ['Recargá la página.', 'Reload the page.', 'Recarregue a página.'],
    // Arranque
    ['Este navegador no permite abrir el editor (pasa en algunas ventanas privadas). Probá en una ventana normal de Chrome, Edge, Safari o Firefox.', "This browser can't open the editor (it happens in some private windows). Try a regular Chrome, Edge, Safari or Firefox window.", 'Este navegador não consegue abrir o editor (acontece em algumas janelas anônimas). Tente uma janela normal do Chrome, Edge, Safari ou Firefox.'],
    ['Preparando el editor. La primera vez puede tardar un minuto.', 'Getting the editor ready. The first time can take a minute.', 'Preparando o editor. Na primeira vez pode levar um minuto.'],
    ['El editor dejó de responder. Recargá la página; los cambios sin descargar se pierden.', "The editor stopped responding. Reload the page; changes you haven't downloaded will be lost.", 'O editor parou de responder. Recarregue a página; as alterações não baixadas serão perdidas.'],
    ['El motor no pudo cargar.', "The engine couldn't load.", 'O motor não conseguiu carregar.'],
    ['El editor no pudo iniciar. Revisá tu conexión y recargá la página.', "The editor couldn't start. Check your connection and reload the page.", 'O editor não conseguiu iniciar. Confira sua conexão e recarregue a página.'],
    ['El service worker no tomó la página.', "The service worker didn't take over the page.", 'O service worker não assumiu a página.'],
    // Errores del motor (Python)
    ['Ese elemento ya no existe.', 'That item no longer exists.', 'Esse elemento não existe mais.'],
    ['No se pudo aplicar ese cambio. El documento quedó como estaba.', "That change couldn't be applied. The document is as it was.", 'Não foi possível aplicar essa alteração. O documento ficou como estava.'],
    ['Ese texto ya no está en la página. Hacé clic de nuevo sobre el texto actual.', 'That text is no longer on the page. Click the current text again.', 'Esse texto não está mais na página. Clique de novo no texto atual.'],
    ['Escribí las páginas así: 1-3, 5', 'Write the pages like this: 1-3, 5', 'Escreva as páginas assim: 1-3, 5'],
    ['Esa firma no existe.', "That signature doesn't exist.", 'Essa assinatura não existe.'],
    ['Un PDF necesita al menos una página.', 'A PDF needs at least one page.', 'Um PDF precisa de pelo menos uma página.'],
    ['Escribí el texto que querés buscar.', 'Type the text you want to find.', 'Digite o texto que quer buscar.'],
    ['Ese campo ya no existe.', 'That field no longer exists.', 'Esse campo não existe mais.'],
    ['La fuente tiene que ser un archivo .ttf u .otf.', 'The font has to be a .ttf or .otf file.', 'A fonte precisa ser um arquivo .ttf ou .otf.'],
    ['Ese archivo no es una fuente válida.', "That file isn't a valid font.", 'Esse arquivo não é uma fonte válida.'],
    ['Cambiar este texto borraría letras vecinas, así que no se aplicó.', "Changing this text would erase letters next to it, so it wasn't applied.", 'Alterar este texto apagaria letras vizinhas, então a alteração não foi aplicada.'],
    ['No encontré ningún trazo en esa imagen. Probá sin quitar el fondo.', "I couldn't find any strokes in that image. Try without removing the background.", 'Não encontrei nenhum traço nessa imagem. Tente sem remover o fundo.'],
    ['No hay ningún PDF abierto', 'No PDF is open', 'Nenhum PDF aberto'],
    ['Esa página no existe', "That page doesn't exist", 'Essa página não existe'],
    ['Ruta desconocida', 'Unknown route', 'Rota desconhecida'],
    ['El documento cambió. Probá de nuevo.', 'The document changed. Try again.', 'O documento mudou. Tente de novo.'],
    ['Acción desconocida', 'Unknown action', 'Ação desconhecida'],
    ['No hay nada para deshacer.', 'Nothing to undo.', 'Não há nada para desfazer.'],
    ['Ese archivo no se pudo leer como PDF.', "That file couldn't be read as a PDF.", 'Esse arquivo não pôde ser lido como PDF.'],
    ['Contraseña incorrecta.', 'Wrong password.', 'Senha incorreta.'],
    ['Este PDF tiene contraseña.', 'This PDF has a password.', 'Este PDF tem senha.'],
    ['Ese PDF no tiene ninguna página.', 'That PDF has no pages.', 'Esse PDF não tem nenhuma página.'],
    ['Ese PDF está dañado y no se pudo abrir. Probá abrirlo y guardarlo de nuevo con otro programa.', "That PDF is damaged and couldn't be opened. Try opening it and saving it again with another program.", 'Esse PDF está danificado e não pôde ser aberto. Tente abri-lo e salvá-lo de novo com outro programa.'],
    ['Quitale la contraseña a ese PDF antes de agregarlo.', "Remove that PDF's password before adding it.", 'Remova a senha desse PDF antes de adicioná-lo.'],
    // Valores que el editor pone en campos (se piden con t())
    ['{n} de {total}', '{n} of {total}', '{n} de {total}'],
    ['BORRADOR', 'DRAFT', 'RASCUNHO'],
  ];

  // Textos con partes que cambian. Cada función recibe las partes y tr(), para
  // traducir lo de adentro cuando también es un texto del editor.
  const PATTERNS = [
    [/^(\d+) páginas?$/, (m) => ({ en: `${m[1]} ${m[1] === '1' ? 'page' : 'pages'}`, pt: `${m[1]} ${m[1] === '1' ? 'página' : 'páginas'}` })],
    [/^Trayendo tu PDF de Google Drive: (\d+) %$/, (m) => ({ en: `Getting your PDF from Google Drive: ${m[1]}%`, pt: `Trazendo seu PDF do Google Drive: ${m[1]}%` })],
    [/^Página (\d+)$/, (m) => ({ en: `Page ${m[1]}`, pt: `Página ${m[1]}` })],
    [/^Ir a la página (\d+)$/, (m) => ({ en: `Go to page ${m[1]}`, pt: `Ir para a página ${m[1]}` })],
    [/^(.+), página (\d+)$/, (m) => ({ en: `${m[1]}, page ${m[2]}`, pt: `${m[1]}, página ${m[2]}` })],
    [/^Editar: ([\s\S]*)$/, (m) => ({ en: `Edit: ${m[1]}`, pt: `Editar: ${m[1]}` })],
    [/^Color (#?[0-9a-fA-F]{3,8}|rgb.*)$/, (m) => ({ en: `Color ${m[1]}`, pt: `Cor ${m[1]}` })],
    [/^Se usó (.+), la misma fuente instalada en tu compu\.$/, (m) => ({ en: `Used ${m[1]}, the same font installed on your computer.`, pt: `Usamos ${m[1]}, a mesma fonte instalada no seu computador.` })],
    [/^Se usó (.+), la misma fuente que cargaste\.$/, (m) => ({ en: `Used ${m[1]}, the same font you uploaded.`, pt: `Usamos ${m[1]}, a mesma fonte que você carregou.` })],
    [/^Este PDF no trae todas las letras\. Se usó (.+), una fuente casi idéntica\.$/, (m) => ({ en: `This PDF doesn't include every letter. Used ${m[1]}, an almost identical font.`, pt: `Este PDF não traz todas as letras. Usamos ${m[1]}, uma fonte quase idêntica.` })],
    [/^Este PDF no trae todas las letras de (.+)\. Las que faltan se ven en (.+)\. Para igualarlas, agregá la fuente\.$/, (m) => ({ en: `This PDF doesn't include every letter of ${m[1]}. The missing ones show in ${m[2]}. To match them, add the font.`, pt: `Este PDF não traz todas as letras de ${m[1]}. As que faltam aparecem em ${m[2]}. Para igualar, adicione a fonte.` })],
    [/^Se colocó en (\d+) páginas más\.$/, (m) => ({ en: `Added to ${m[1]} more pages.`, pt: `Inserido em mais ${m[1]} páginas.` })],
    [/^Buscando (.+) en Google Fonts…$/, (m) => ({ en: `Looking for ${m[1]} on Google Fonts…`, pt: `Buscando ${m[1]} no Google Fonts…` })],
    [/^Se agregó (.+)\. El texto ya la usa\.$/, (m) => ({ en: `Added ${m[1]}. The text is using it now.`, pt: `${m[1]} adicionada. O texto já está usando.` })],
    [/^Se cargó (.+)\.$/, (m) => ({ en: `Uploaded ${m[1]}.`, pt: `${m[1]} carregada.` })],
    [/^Se agregó (.+)\.$/, (m) => ({ en: `Added ${m[1]}.`, pt: `${m[1]} adicionado.` })],
    [/^(\d+) de (\d+)$/, (m) => ({ en: `${m[1]} of ${m[2]}`, pt: `${m[1]} de ${m[2]}` })],
    [/^Se reemplazaron (\d+) coincidencias\.$/, (m) => ({ en: `Replaced ${m[1]} matches.`, pt: `${m[1]} ocorrências substituídas.` })],
    [/^Ya descargaste (\d+) PDF hoy, que es el máximo de la versión gratis\. Mañana se renueva, o podés pasarte a Pro y descargar sin límite\.$/, (m) => ({ en: `You've downloaded ${m[1]} PDFs today, the most the free version allows. It resets tomorrow, or you can upgrade to Pro and download with no limit.`, pt: `Você já baixou ${m[1]} PDFs hoje, que é o máximo da versão grátis. Amanhã renova, ou você pode mudar para o Pro e baixar sem limite.` })],
    [/^Versión gratis: te quedan (\d+) descargas hoy$/, (m) => ({ en: `Free version: ${m[1]} downloads left today`, pt: `Versão grátis: restam ${m[1]} downloads hoje` })],
    [/^Poné primero el número más chico: (.+)$/, (m) => ({ en: `Put the smaller number first: ${m[1]}`, pt: `Coloque o número menor primeiro: ${m[1]}` })],
    [/^Este PDF tiene páginas de la 1 a la (\d+)\.$/, (m) => ({ en: `This PDF has pages 1 to ${m[1]}.`, pt: `Este PDF tem páginas de 1 a ${m[1]}.` })],
    [/^No encontré "([\s\S]*)"\.$/, (m) => ({ en: `I couldn't find "${m[1]}".`, pt: `Não encontrei "${m[1]}".` })],
    [/^Google Fonts no tiene "(.+)" o no hay conexión\. Podés cargar el archivo de la fuente\.$/, (m) => ({ en: `Google Fonts doesn't have "${m[1]}", or there's no connection. You can upload the font file.`, pt: `O Google Fonts não tem "${m[1]}" ou não há conexão. Você pode carregar o arquivo da fonte.` })],
    [/^Google Fonts no devolvió archivos para "(.+)"\.$/, (m) => ({ en: `Google Fonts returned no files for "${m[1]}".`, pt: `O Google Fonts não devolveu arquivos para "${m[1]}".` })],
    [/^Ninguna fuente disponible puede escribir "(.+)"\.$/, (m) => ({ en: `None of the available fonts can write "${m[1]}".`, pt: `Nenhuma fonte disponível consegue escrever "${m[1]}".` })],
    [/^([\s\S]+) Escribila para abrirlo:$/, (m, tr) => ({ en: `${tr(m[1])} Type it to open the file:`, pt: `${tr(m[1])} Digite a senha para abrir:` })],
    // Atajos: "Deshacer (Ctrl+Z)" y "Ctrl+Mayús+Z"
    [/^(.+) \(([^()]+)\)$/, (m, tr) => {
      const label = tr(m[1]);
      if (label === m[1]) return null;
      const keys = m[2].replace(/Mayús/g, 'Shift');
      return { en: `${label} (${keys})`, pt: `${label} (${keys})` };
    }],
    [/^((?:Ctrl\+)?)Mayús\+\s?(\S+)$/, (m) => ({ en: `${m[1]}Shift+${m[2]}`, pt: `${m[1]}Shift+${m[2]}` })],
  ];

  const index = { en: new Map(), pt: new Map() };
  for (const [es, en, pt] of WORDS) {
    index.en.set(es, en);
    index.pt.set(es, pt);
  }
  // Texto ya traducido que el código guardó y volvió a poner (por ejemplo boot.js
  // guarda el aviso de la portada): se lo lleva de vuelta al español antes de traducir.
  const back = new Map();
  for (const [es, en, pt] of WORDS) {
    for (const out of [en, pt]) if (out !== es && !index.en.has(out)) back.set(out, es);
  }
  function toSpanish(text) {
    const core = text.trim();
    const es = back.get(core);
    return es === undefined ? text : text.replace(core, es);
  }

  function pick() {
    try {
      const asked = new URLSearchParams(location.search).get('lang');
      if (LANGS.includes(asked)) {
        localStorage.setItem(KEY, asked);
        return asked;
      }
      const saved = localStorage.getItem(KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (error) {
      // Sin localStorage (algunas ventanas privadas) se usa el navegador.
    }
    for (const tag of navigator.languages || [navigator.language || '']) {
      const base = String(tag).toLowerCase().slice(0, 2);
      if (LANGS.includes(base)) return base;
    }
    return 'en';
  }

  let lang = pick();

  function tr(text) {
    if (lang === 'es' || !text) return text;
    const lead = text.match(/^\s*/)[0];
    const tail = text.match(/\s*$/)[0];
    const core = text.trim();
    if (!core) return text;
    const exact = index[lang].get(core);
    if (exact !== undefined) return lead + exact + tail;
    for (const [regex, make] of PATTERNS) {
      const match = core.match(regex);
      if (!match) continue;
      const result = make(match, tr);
      if (result && result[lang] !== undefined) return lead + result[lang] + tail;
    }
    return text;
  }

  // Lo que se tradujo: el texto original en español y lo que se puso en su lugar.
  const texts = new WeakMap();
  const attrs = new WeakMap();
  const ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'label'];
  const SKIP_TEXT = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'TITLE', 'CODE']);

  function isUserText(node) {
    const parent = node.parentElement;
    if (!parent || SKIP_TEXT.has(parent.tagName)) return true;
    if (parent.isContentEditable) return true;
    // [data-no-i18n]: algo que ya llega traducido (los pasos de instalar de ../install.js) o el nombre que escribió la persona.
    return !!parent.closest('#pages, #name, .lang-pick, [data-no-i18n]');
  }

  function doText(node) {
    if (isUserText(node)) return;
    const now = node.data;
    const seen = texts.get(node);
    const source = seen && now === seen.out ? seen.src : toSpanish(now);
    const out = tr(source);
    texts.set(node, { src: source, out });
    if (out !== now) node.data = out;
  }

  function doAttrs(element) {
    if (element.closest('.lang-pick, [data-no-i18n]')) return;
    let seen = attrs.get(element);
    for (const name of ATTRS) {
      if (!element.hasAttribute(name)) continue;
      const now = element.getAttribute(name);
      const before = seen && seen[name];
      const source = before && now === before.out ? before.src : toSpanish(now);
      const out = tr(source);
      if (!seen) attrs.set(element, (seen = {}));
      seen[name] = { src: source, out };
      if (out !== now) element.setAttribute(name, out);
    }
  }

  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const inPages = root.id === 'pages' || !!(root.closest && root.closest('#pages'));
    const walker = document.createTreeWalker(root, inPages ? NodeFilter.SHOW_ELEMENT : NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) doText(node);
      else doAttrs(node);
    }
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') mutation.addedNodes.forEach(walk);
      else if (mutation.type === 'characterData') doText(mutation.target);
      else if (mutation.type === 'attributes') doAttrs(mutation.target);
    }
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  const nativeConfirm = window.confirm.bind(window);
  window.confirm = (message) => nativeConfirm(tr(String(message)));

  function picker() {
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Idioma / Language');
    for (const [code, name] of [['es', 'Español'], ['en', 'English'], ['pt', 'Português']]) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = name;
      option.selected = code === lang;
      select.append(option);
    }
    select.addEventListener('change', () => set(select.value));
    const wrap = document.createElement('label');
    wrap.className = 'lang-pick';
    wrap.append(select);
    return wrap;
  }

  function set(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, next); } catch (error) { /* sin localStorage */ }
    document.documentElement.lang = next === 'pt' ? 'pt-BR' : next;
    document.querySelectorAll('.lang-pick select').forEach((select) => (select.value = next));
    walk(document.body);
    if (window.Pro && window.Pro.metric) window.Pro.metric('idioma_' + next);
  }

  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;

  window.LumoI18n = {
    get lang() { return lang; },
    t: tr,
    set,
    picker,
    pricesUrl: () => (lang === 'es' ? '../' : `../${lang}/`) + '#precios',
  };

  // Este archivo se carga al final del body, así que la página ya está armada.
  const start = () => {
    walk(document.body);
    const hint = document.querySelector('.pitch small');
    if (hint) hint.after(picker());
  };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
