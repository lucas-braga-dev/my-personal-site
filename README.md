# asher dev — site pessoal

Site estático em HTML, CSS e JavaScript puros — sem build, sem framework.
Pronto para publicar no **GitHub Pages**.

## Licença

Você pode baixar os materiais autorais para uso pessoal e não comercial.
Venda, monetização e redistribuição exigem autorização prévia por escrito.
Consulte a [licença completa](LICENSE.txt). As fontes têm licenças próprias
([Archivo](fontes/Archivo-OFL.txt) e [Space Mono](fontes/SpaceMono-OFL.txt)).

## Estrutura

```
index.html      → capa: um "jornal" que funciona como mapa do site
sobre.html      → quem sou eu
projetos.html   → coisas que eu fiz
ensino.html     → materiais & aulas
fotos.html      → galeria de fotos
links.html      → onde me achar
dados/          → TODO o conteúdo do site ✏️ (edite só estes CSVs!)
css/style.css   → aparência (cores, fontes, cartões, tema claro/escuro)
css/fontes.css  → declaração das fontes locais
fontes/         → Archivo e Space Mono em woff2 (sem Google Fonts!)
js/main.js      → motor que lê os CSVs e monta as páginas
fotos/          → coloque suas fotos aqui
scripts/validar-csv.py → conferidor de formato dos CSVs
```

## Desempenho

O site não faz **nenhuma** requisição externa: as fontes estão na pasta
`fontes/` e os dados nos CSVs locais. Cada página também declara no
`<head>` o pré-carregamento (`preload`) do próprio CSV, então o download
dos dados começa junto com o HTML. Na segunda visita em diante, o
navegador já tem tudo em cache.

## Como atualizar o site SEM mexer em código

Todo o conteúdo vive em arquivos CSV dentro de `dados/`. O fluxo é:

1. Edite o CSV da seção (pode ser no Bloco de Notas, Excel, LibreOffice...).
2. Faça commit e push para o GitHub.
3. Pronto — o GitHub Pages publica e o site já carrega os dados novos.

Não precisa rodar nada, não precisa de pipeline: o navegador lê os CSVs
direto. (Existe um pipeline opcional, ver "Validação automática" abaixo.)

### Formato dos arquivos

Os CSVs usam **ponto e vírgula (`;`) como separador** — assim você pode
usar vírgulas à vontade nos textos. Evite usar `;` dentro dos textos.
Salve sempre em **UTF-8** (no Excel: "CSV UTF-8 (delimitado por vírgulas)"
funciona, desde que o separador regional seja `;`).

A primeira linha de cada arquivo é o cabeçalho — mantenha-a.

**dados/sobre.csv**

```
tema;titulo;descricao;etiquetas;acoes;imagem;alt
```

A coluna `alt` descreve a foto para leitores de tela. As fotos de
[trabalho](https://www.pexels.com/photo/3184291/) e
[ensino](https://www.pexels.com/photo/261909/) seguem a
[licença do Pexels](https://www.pexels.com/license/).

**dados/projetos.csv**
```
tema;titulo;descricao;etiquetas;acoes;imagem
```
- `tema`: `claro` ou `escuro`
- `etiquetas`: separadas por vírgula (`java,web`)
- `acoes`: botões, separados por vírgula; cada botão é `texto|url|estilo`
  (`estilo` = `escuro` ou `claro`). Exemplo:
  `ver no GitHub|https://github.com/seu/repo|escuro,baixar|https://...|claro`
- `imagem` (opcional): caminho de uma imagem sua, ex. `imagens/logo-app.png`.
  Aparece na lateral do cartão, que passa a ocupar a linha inteira.
  Deixe vazio para não mostrar imagem.
- Para adicionar um cartão: **adicione uma linha**. Para remover: apague a linha.

**dados/ensino.csv** (curso → disciplina → aula → materiais)
```
curso;disciplina;aula;descricao;materiais
```
- Uma linha = uma aula. Cursos e disciplinas são agrupados automaticamente:
  basta repetir o nome exatamente igual nas linhas.
- Na página, o visitante filtra por **curso** e **disciplina** em caixas de
  seleção, busca por **nome da aula ou termo da descrição** e as aulas
  aparecem **ordenadas pelo número** ("Aula 01", "Aula 02"...).
- Cada aula vira um **card compacto** (só o título): clicar abre uma janela
  com a descrição completa e os materiais. Cada disciplina fica marcada
  por uma **linha-guia lateral** (como as guias de indentação de editores
  de código), que vai do título até a última aula do bloco.
- Enquanto os dados carregam, todas as páginas mostram uma animação
  (quadrado quicando) no lugar do conteúdo.
- `materiais`: separados por vírgula, cada um no formato `texto|url`.
  Abrem sempre em nova guia. Exemplo:
  `slides|https://drive.google.com/...,questionário|https://forms.gle/...`
- Exemplo de linha:
  `Jogos Digitais;Lógica de Programação;Aula 01 — Introdução;O que é lógica...;slides|https://...,questionário|https://...`

**dados/noticias.csv** (a capa)
```
kicker;titulo;resumo;url;tema
```
A **primeira linha de dados** vira a manchete (destaque grande).

**dados/links.csv**
```
rede;usuario;url;logo
```
- `logo`: ícone da plataforma, ex. `imagens/logos/github.svg`. Aparece à
  esquerda do cartão. As logos já incluídas ficam em `imagens/logos/` —
  para uma rede nova, salve o ícone nessa pasta e aponte aqui.

**dados/fotos.csv**
```
arquivo;legenda
```
Coloque o arquivo na pasta `fotos/` e referencie como `fotos/nome.jpg`.
Enquanto não houver nenhuma linha de dados, a página mostra um aviso e o
item "fotos" some do menu e da capa.

## Validação automática (pipeline)

O repositório já traz um GitHub Action (`.github/workflows/validar-csv.yml`)
que roda `scripts/validar-csv.py` a cada push. Se algum CSV estiver com
coluna faltando ou ação mal formatada, o push fica com um X vermelho na
aba **Actions**. A validação não bloqueia a publicação direta pela branch. Para conferir antes de enviar, rode localmente:

```bash
python3 scripts/validar-csv.py
```

## Tema claro/escuro

O botão de sol/lua no cabeçalho alterna o tema. A escolha fica salva
no navegador e, na primeira visita, o site segue a preferência do sistema.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (pode ser `seu-usuario.github.io` ou
   qualquer outro nome).
2. Envie todos os arquivos desta pasta para o repositório.
3. No repositório, vá em **Settings → Pages**.
4. Em **Source**, escolha a branch `main` e a pasta `/ (root)`. Salve.
5. Em alguns minutos o site estará no ar.

## Testar localmente

Como o site lê os CSVs via `fetch`, abrir o `index.html` direto do
explorador de arquivos **não funciona** (o navegador bloqueia). Rode um
servidorzinho:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

No GitHub Pages isso não é problema: lá tudo já é servido por HTTP.
