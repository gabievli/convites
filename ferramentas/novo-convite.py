#!/usr/bin/env python3
"""Cria a pasta pronta para publicar de um convite de cliente, FORA do portfólio.

Uso:  python3 ferramentas/novo-convite.py formatura nome-do-cliente
"""
import re
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CLIENTES = Path.home() / "convites-clientes"
MODELOS = ["formatura"]

if len(sys.argv) != 3 or sys.argv[1] not in MODELOS or not re.fullmatch(r"[a-z0-9-]+", sys.argv[2]):
    sys.exit(f"Uso: novo-convite.py {'|'.join(MODELOS)} nome-do-cliente (minúsculas, números e hífen)")

tipo, nome = sys.argv[1], sys.argv[2]
destino = CLIENTES / nome
if destino.exists():
    sys.exit(f"Já existe: {destino}. Nada foi alterado.")

(destino / "css").mkdir(parents=True)
(destino / "js").mkdir()
shutil.copy(RAIZ / "css/base.css", destino / "css")
shutil.copy(RAIZ / "js/convite.js", destino / "js")
shutil.copy(RAIZ / "favicon.svg", destino)
shutil.copy(RAIZ / f"modelos/{tipo}-dados.js", destino / "dados.js")

html = (RAIZ / f"convites/{tipo}.html").read_text(encoding="utf-8")
html = html.replace('href="../', 'href="').replace('src="../', 'src="')
html = re.sub(r"<title>.*?</title>",
              '<meta name="robots" content="noindex">\n<title>Você recebeu um convite</title>', html)
html = html.replace("<script>window.FESTA=", '<script src="dados.js"></script>\n<script>window.FESTA=', 1)
(destino / "index.html").write_text(html, encoding="utf-8")

print(f"Pronto: {destino}")
print("1. Preencha o dados.js")
print("2. Abra o index.html para conferir")
print("3. Envie a pasta para a hospedagem")
