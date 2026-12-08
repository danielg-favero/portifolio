# Portifólio

Portifolio criado em [Next.js](https://nextjs.org/) e [Prismic](https://prismic.io/)

## Rodando o projeto

- Instale as dependências do projeto
```bash
npm install
```

- Rode o servidor de desenvolvimento
```bash
npm run dev
```

- Acesse o browser em `localhost:3000`

## Design, UX e acessibilidade

Toda mudança de interface segue o [guia de design, UX e acessibilidade](docs/design-guidelines.md) (tokens, componentes, textos no Prismic e checklist de PR). Meta: WCAG 2.2 AA.

Os textos de interface (rótulos, mensagens e nomes acessíveis) vêm do custom type `ui_labels` no Prismic, um documento por idioma. Não há textos de interface no código.

Verificações:

```bash
yarn lint             # ESLint, incluindo jsx-a11y
yarn check:contrast   # pares de cores aprovados atingem o contraste WCAG
yarn check:labels     # todo idioma tem ui_labels publicado e completo (roda também antes do build)
yarn build
```

Auditoria com o site rodando (`yarn build && yarn start`):

```bash
npx @axe-core/cli http://localhost:3000/pt-br http://localhost:3000/en-us --tags wcag2a,wcag2aa,wcag21aa,wcag22aa --exit
```
