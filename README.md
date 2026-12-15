# Brilo Lumo

Editor de PDF en español, gratis y sin subir tu archivo. Antes se llamaba "Editor de PDF".

**Probalo gratis:** https://brianwider.github.io/editor-pdf/ · sin cuenta, en español y sin subir tu archivo.

![Brilo Lumo](og.jpg)

Cambiá cualquier PDF escribiendo encima. Hacé clic en un texto y editalo: la letra, el tamaño y la posición se mantienen. También firma, agrega texto e imágenes, resalta, dibuja y ordena páginas.

Todo corre dentro del navegador con [Pyodide](https://pyodide.org) y [PyMuPDF](https://pymupdf.readthedocs.io). El PDF nunca se sube a ningún servidor.

- `index.html`: página de inicio.
- `editor/`: el editor.
- `editar-texto-pdf/`, `firmar-pdf/`, etc.: páginas por búsqueda, generadas con `python3 scripts/generar-paginas.py` (también arma `sitemap.xml`). Si cambia el estilo de `index.html`, volver a correrlo.

## Licencia

Este proyecto es software libre bajo la licencia [GNU AGPL-3.0](LICENSE), la misma de PyMuPDF.
