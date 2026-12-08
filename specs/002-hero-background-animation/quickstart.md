# Quickstart: validar a animação de fundo das seções

## Pré-requisitos

- `yarn install` feito; `.env` com acesso ao repositório do Prismic (como no desenvolvimento normal).
- Chrome ou Edge com DevTools; um celular real ou a emulação de dispositivo.

## Checagens automáticas

```sh
yarn lint             # sem erros (inclui jsx-a11y)
yarn check:contrast   # todos PASS, incluindo os pares compostos da zona calma (R6) e dos presets de conteúdo (R13)
yarn build && yarn start
npx @axe-core/cli http://localhost:3000/pt-br --tags wcag2a,wcag2aa,wcag21aa,wcag22aa
npx lighthouse http://localhost:3000/pt-br --only-categories=performance,accessibility --view
```

**Esperado**: axe com 0 violações críticas ou sérias (SC-003). A nota de desempenho do Lighthouse cai no máximo 5 pontos em relação ao `main` antes da feature (SC-002); rode as duas versões na mesma máquina.

## Roteiro manual

| # | Passo | Esperado | Requisito |
|---|---|---|---|
| 1 | Abrir `/pt-br` em desktop e observar a Hero por 30 s | 3 brilhos roxos suaves; partículas se movendo em direções e velocidades variadas; densidade constante | US1, FR-001–004 |
| 2 | Observar as formas | 9 formas: 3 triângulos, 3 círculos e 3 hexágonos, com pelo menos um preenchido, um contornado e um tracejado; cada um gira devagar no lugar | US2, FR-006–007 |
| 3 | Mover o cursor de um canto ao outro | Camadas deslocam em intensidades diferentes, nada salta; nenhum elemento anda mais que ~5% da largura | US3-1, FR-009 |
| 4 | Passar o cursor sobre um grupo de partículas | Elas se afastam e retomam o percurso | US3-2, FR-010 |
| 5 | Tirar o cursor da Hero | Tudo volta ao centro em ~1 s | US3-3, FR-011 |
| 6 | Selecionar o texto do título, clicar nos botões sociais, navegar com Tab | Tudo funciona; o foco nunca vai para o fundo | FR-012 |
| 7 | Observar o título enquanto brilhos e formas passam | Nenhum brilho nem forma visível atrás do título | FR-014 |
| 8 | DevTools → Rendering → `prefers-reduced-motion: reduce`, recarregar | Fundo completo e **totalmente parado**; o mouse não move nada. Alternar a emulação com a página aberta também para ou retoma o movimento | FR-015, SC-004 |
| 9 | DevTools → Performance, gravar 10 s com a Hero visível e o mouse em movimento | FPS estável na taxa da tela, sem *long tasks* recorrentes | SC-001 |
| 10 | Rolar até "Sobre", gravar 5 s | Nenhum trabalho de quadro do fundo na gravação | FR-016, SC-005 |
| 11 | Trocar de aba por 10 s e voltar | Sem salto: as partículas continuam de onde estavam | FR-016 |
| 12 | Redimensionar de 1440 para 375 px e girar o dispositivo emulado | Elementos redistribuídos, sem cantos vazios nem acúmulo; menos partículas e 6 formas na Hero em 375 px | FR-005, FR-018 |
| 13 | Emulação de toque (iPhone) | Animação ambiente roda; sem erros no console | US3-4 |
| 14 | DevTools → desativar JavaScript, recarregar | Hero legível; brilhos e formas estáticos visíveis | FR-017 |
| 15 | VoiceOver/NVDA: percorrer a Hero | Nada do fundo é anunciado | FR-013 |
| 16 | Trocar o idioma (pt-br → en-us) e voltar várias vezes | Sem erros no console; Performance não mostra loops do ticker duplicados | cleanup |

### Demais seções (atualização 2026-12-08)

| # | Passo | Esperado | Requisito |
|---|---|---|---|
| 17 | Rolar até Sobre Mim e Experiência Profissional | Brilhos, partículas e formas (com hexágonos), mais discretos que na Hero; composição diferente da Hero e entre si | US4-1, FR-019, FR-021 |
| 18 | Rolar até Projetos e Na Mídia | Só formas girando; nenhum brilho e nenhuma partícula (sem `canvas` nem `[data-glow]` no DOM da seção) | US4-2, FR-020 |
| 19 | Passar o cursor sobre cada seção | Paralaxe das camadas presentes; repulsão só onde há partículas; nada reage na seção vizinha | US4-1/2, FR-009–011 |
| 20 | Ler textos, passar o mouse em links (hover `content.accent`), navegar com Tab pelos carrosséis | Tudo legível, foco visível, nenhum clique chega ao fundo | US4-3, FR-022 |
| 21 | Parar a rolagem na fronteira entre duas seções | Nenhum corte reto de brilho ou forma na fronteira; as duas seções animam | US4-4, FR-023 |
| 22 | Carrosséis de Experiência e Projetos | Setas, arraste e cartões laterais aparecem como antes (nada recortado pela seção) | R11 |
| 23 | DevTools → Performance com a página rolada até Na Mídia | Só as seções visíveis têm trabalho de quadro; nenhum loop do ticker das seções fora da tela | FR-024, SC-005 |
| 24 | Repetir os passos 8 (movimento reduzido), 13 (toque) e 14 (sem JS) em cada seção | Mesmo resultado da Hero em todas | FR-024 |

