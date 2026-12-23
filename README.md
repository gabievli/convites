# Portfólio de convites interativos

Site estático (HTML, CSS e JavaScript), sem instalação nem build.

## Editar
`config.js`: nome do negócio, WhatsApp (só números, com 55 e DDD) e preços.

## Ver no computador
    python3 -m http.server 8000
e abra http://localhost:8000

## Publicar no GitHub Pages
1. Crie um repositório público no GitHub (ex.: `convites`).
2. Envie o conteúdo desta pasta (o `index.html` precisa ficar na raiz):
       git init -b main
       git add .
       git commit -m "Portfólio de convites"
       git remote add origin https://github.com/SEU-USUARIO/convites.git
       git push -u origin main
3. No repositório: Settings > Pages > Source: "Deploy from a branch" > `main` / `(root)` > Save.
4. Em alguns minutos o site fica em `https://SEU-USUARIO.github.io/convites/`.

Sem terminal: na página do repositório, "Add file" > "Upload files", arraste o conteúdo da pasta e faça o passo 3.

## Criar o convite de um cliente (por enquanto, formatura)
    python3 ferramentas/novo-convite.py formatura maria-2027
Cria `~/convites-clientes/maria-2027/`, fora do portfólio. Preencha o `dados.js`, abra o `index.html`
para conferir e publique essa pasta. Não coloque dados de clientes dentro do portfólio.
