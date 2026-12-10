# Guia Curitiba

Aplicação web estática para explorar pontos de interesse de Curitiba, com busca, filtros por categoria, cartões informativos e conteúdo em português, inglês e espanhol.

## Funcionalidades

- Catálogo de locais carregado de `Dados.json`.
- Informações de hotéis carregadas de `Hoteis.json`.
- Busca e filtros por categoria.
- Interface multilíngue (PT, EN e ES).
- Abertura de endereços no Google Maps e cópia de endereços.
- Editor auxiliar de cartões em `ConfigurarGuiaTurismo/tourist_card_editor.html`.
- Tradução assistida por IA no editor, por meio de um proxy local opcional.

## Estrutura do projeto

```text
ProjetoTuor/
├── curitibaGuide.html
├── curitibaGuide.css
├── curitibaGuide.js
├── Dados.json
├── Hoteis.json
├── images/
├── imagesCards/
├── ConfigurarGuiaTurismo/
│   ├── tourist_card_editor.html
│   └── proxy.js
├── .gitignore
└── README.md
```

## Executar o guia

Como o navegador carrega arquivos JSON com `fetch`, execute o projeto por um servidor HTTP local (não abra o HTML diretamente pelo `file://`).

Com Python instalado, na pasta do projeto:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000/curitibaGuide.html`.

## Editor e tradução por IA (opcional)

O editor abre em `ConfigurarGuiaTurismo/tourist_card_editor.html`. A tradução automática usa a API da Anthropic através de um proxy local em Node.js.

1. Instale uma versão LTS recente do [Node.js](https://nodejs.org/).
2. Configure sua chave da Anthropic como variável de ambiente. **Nunca coloque a chave no HTML, JavaScript do navegador ou Git.**

   PowerShell:

   ```powershell
   $env:ANTHROPIC_API_KEY="sua-chave-aqui"
   node .\ConfigurarGuiaTurismo\proxy.js
   ```

   Linux/macOS:

   ```bash
   export ANTHROPIC_API_KEY="sua-chave-aqui"
   node ./ConfigurarGuiaTurismo/proxy.js
   ```

3. Sirva a pasta raiz do projeto por HTTP local, por exemplo com `python -m http.server 8000`.
4. Abra `http://localhost:8000/ConfigurarGuiaTurismo/tourist_card_editor.html`.

O proxy escuta somente em `127.0.0.1`, aceita origens locais, limita o tamanho da requisição e mantém a chave no processo Node.js. Ele foi projetado **somente para desenvolvimento local**. Não o publique nem o exponha à internet. Para uso público, implemente um backend com autenticação, autorização, limitação de requisições, monitoramento de custos e gestão segura de segredos.

A funcionalidade de IA é opcional; o restante do guia não depende dela.

## Dados e privacidade

- Não inclua dados pessoais, credenciais, tokens ou informações privadas nos arquivos JSON.
- Antes de publicar, confirme que você tem direito de redistribuir textos, fotografias, ícones e demais materiais incluídos. A limpeza de metadados não concede licença de uso.
- Dados de estabelecimentos e links externos podem mudar; revise-os periodicamente.

## Publicação no GitHub

1. Revise os dados e a licença de uso dos recursos visuais.
2. Confira o `.gitignore` e confirme que nenhuma chave foi adicionada ao repositório.
3. Crie um repositório no GitHub e envie os arquivos do projeto.

Este repositório não inclui dependências Node instaladas nem arquivos `.env`.
"# Projeto-tuor-curitiba" 
