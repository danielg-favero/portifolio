# Quickstart: validar a feature

Roteiro para provar, ponta a ponta, que os critérios de sucesso da [spec](./spec.md) foram atingidos. Contratos em [contracts/](./contracts/), tokens em [data-model.md](./data-model.md).

## Pré-requisitos

- Node + Yarn (`yarn install`); acesso ao repositório Prismic com: custom type `ui_labels` enviado pelo Slice Machine e um documento publicado e completo por idioma ([contrato](./contracts/prismic-ui-labels.md)); `meta_title`/`meta_description` preenchidos no `homepage` de cada idioma; link "Mídia" do `page_header` apontando para `#media`.
- Navegador Chrome/Firefox; NVDA (Windows) ou VoiceOver (macOS/iOS).

## 1. Checagens estáticas

```bash
yarn lint                          # sem erros jsx-a11y
node scripts/check-contrast.mjs    # todos os pares de tokens ≥ mínimo WCAG (SC-004)
node scripts/check-prismic-labels.mjs   # todo idioma tem ui_labels completo (também roda no prebuild)
yarn build                         # build ok
grep -rn "select-none\|gray-\|purple-\|text-\[8px\]\|<button" src | grep -v "components/Action"   # esperado: nenhum uso fora da primitiva
```

## 2. Auditoria automatizada (SC-001, SC-002)

```bash
yarn build && yarn start &
npx @axe-core/cli http://localhost:3000/pt-br http://localhost:3000/en-us --tags wcag2a,wcag2aa,wcag21aa,wcag22aa --exit
npx lighthouse http://localhost:3000/pt-br --only-categories=accessibility,performance,best-practices --form-factor=mobile
npx lighthouse http://localhost:3000/en-us --only-categories=accessibility,performance,best-practices --preset=desktop
```

Esperado: axe com 0 violações `critical`/`serious`; Lighthouse acessibilidade ≥ 95 e desempenho/boas práticas sem regressão vs. `main`.

## 3. Teclado (SC-003) — mobile (375 px) e desktop

1. Recarregar, Tab → "Pular para o conteúdo" visível; Enter → foco no conteúdo.
2. Tab por toda a página: todo elemento tem anel de foco; nenhum foco invisível; ordem segue a leitura.
3. Mobile, menu fechado: nenhum link do menu recebe foco. Abrir → foco no 1º link; Tab circula no menu; Esc fecha e volta ao botão; escolher "Projetos" → foco no título da seção, visível.
4. Carrossel: botões anterior/próximo funcionam no celular; ao tabular para link de um slide fora da tela, ele aparece.
5. Projeto: "+N" abre as tags ocultas; "Ler mais" expande; ambos com Enter/Espaço.

## 4. Leitor de tela (SC-010)

- Listar landmarks: navegação, idioma, principal, rodapé; títulos: um h1, h2 por seção, h3 nos cartões.
- Sociais: "LinkedIn (abre em nova aba), link". Carrossel: "Projetos, carrossel"; ao avançar ouve "Projeto 2 de N".
- Typewriter: lê todas as descrições uma vez, sem repetição.
- Cronometrar: abrir currículo, um link social e um link de projeto em < 2 min por idioma.

## 5. Legibilidade (SC-004, SC-005)

- Zoom 200% e viewport 320 px: sem corte, sobreposição ou rolagem horizontal.
- Configurar fonte padrão do navegador para 20 px: texto cresce no desktop.
- Selecionar e copiar texto de um cartão.

## 6. Movimento (SC-006)

- Ativar "Reduzir movimento" no SO: sem fade-in, digitação, zoom no hover nem rolagem suave; descrições do Hero estáticas.
- DevTools → desabilitar JavaScript: todo conteúdo textual visível.

## 7. Idiomas (SC-007)

- Em `/en-us`: `<html lang="en-US">`, título da aba, datas ("Jan 2024"), rótulo de posição atual, rótulos acessíveis e carregamento — tudo em inglês, vindo do Prismic. Repetir em `/pt-br`.
- Editar um campo de `ui_labels` no Prismic (ex.: `nav_open`), publicar e revalidar: o novo texto aparece sem mudança de código.
- `grep -rn "translations\|Loading\.\.\.\|Ao Momento\|Change language" src` → nenhum resultado (sem strings de interface no código).
- Seletor de idioma anuncia o ativo (`aria-current`).

## 8. Guia e governança (SC-008, SC-009)

- `docs/design-guidelines.md` lista todos os tokens e todos os componentes de [contracts/components.md](./contracts/components.md) e contém o checklist de PR.
- Constituição ratificada com os princípios de [research.md § R12](./research.md#r12-princípios-para-a-constituição).
