#!/usr/bin/env python3
"""Valida os CSVs da pasta dados/ antes de o site ir ao ar.
Roda sozinho no GitHub Actions (ver .github/workflows/validar-csv.yml),
mas você também pode rodar local: python3 scripts/validar-csv.py
"""
import csv
import sys
from pathlib import Path

PASTA = Path(__file__).resolve().parent.parent / "dados"

# arquivo -> número de colunas esperado
ESQUEMAS = {
    "noticias.csv": 5,   # kicker;titulo;resumo;url;tema
    "sobre.csv": 7,      # tema;titulo;descricao;etiquetas;acoes;imagem;alt
    "projetos.csv": 6,   # tema;titulo;descricao;etiquetas;acoes;imagem
    "ensino.csv": 5,     # curso;disciplina;aula;descricao;materiais
    "links.csv": 4,      # rede;usuario;url;logo
    "fotos.csv": 2,      # arquivo;legenda
}

erros = 0
for nome, colunas in ESQUEMAS.items():
    caminho = PASTA / nome
    if not caminho.exists():
        print(f"ERRO: {nome} não encontrado")
        erros += 1
        continue
    with caminho.open(encoding="utf-8") as f:
        for i, linha in enumerate(csv.reader(f, delimiter=";"), start=1):
            if not any(c.strip() for c in linha):
                continue
            if len(linha) != colunas:
                print(f"ERRO: {nome} linha {i}: {len(linha)} colunas (esperava {colunas})")
                erros += 1
            # links com rótulo: texto|url (materiais) ou texto|url|estilo (ações)
            for campo in linha:
                for acao in campo.split(","):
                    acao = acao.strip()
                    if ("|" in acao) and acao.count("|") not in (1, 2):
                        print(f"ERRO: {nome} linha {i}: '{acao}' deve ser texto|url ou texto|url|estilo")
                        erros += 1
    print(f"ok: {nome}")

if erros:
    print(f"\n{erros} erro(s) encontrado(s). Corrija antes de publicar.")
    sys.exit(1)
print("\nTudo certo — os CSVs estão válidos.")
