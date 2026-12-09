# Feature Specification: Grade de projetos e página de detalhes do projeto

**Feature Branch**: `003-projects-grid-detail`

**Created**: 2026-12-08

**Status**: Draft

## Clarifications

### Session 2026-12-08

- Q: Onde ficam os dados de cada projeto no CMS? → A: Cada projeto vira um documento próprio (tipo repetível com slug); a seção Projetos da home apenas referencia esses documentos. Projetos existentes são migrados uma única vez.

**Input**: User description: "Alteração da seção projetos. Remover carrossel. Exibir projetos em cards retangulares em um grid de 2 colunas desktop e 1 coluna mobile. Exibir no máximo 6 projetos, ter um botão "Mostrar mais" / "Mostrar menos". Cards devem elevar da mesma forma que na seção "OnTV". Cards devem ser exibidos com thumbnail (imagem destaque) na esquerda e detalhes do projeto a direita. Os detalhes do projeto devem exibir título, breve descrição (adicionar brief no slice de projetos) e botões de links já existentes. Ao clicar no card o usuário deve ser redirecionado para /projects/[slug], onde slug é um id do projeto (e.g. /project/microred, /project/pnld, etc.) utilizar o padrão do prismic para pegar as informações do projeto do cms. A página de detalhes do projeto deve conter: o mesmo background que a seção Projetos. Um link de voltar para home. Um slideshow mostrando imagens e videos do projeto (uma imagem / video destaque e as próximas midias logo abaixo), ao lado o título, descrição completa do projeto (campo description já presente), as tags e os links. Tags devem ser exibidas todas, sem cortar. A página de detalhes não deve ter scroll, todo conteúdo deve caber na tela (no mobile será preciso de scroll por motivos de espaço). Pense na responsividade da página"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visão geral dos projetos em grade (Priority: P1)

Um visitante chega à seção Projetos da home e, em vez de um carrossel, vê os projetos lado a lado em cards retangulares: duas colunas no desktop, uma no mobile. Cada card mostra a imagem de destaque à esquerda e, à direita, o título, uma breve descrição e os botões de links externos (GitHub, site, artigo, vídeo) que o projeto tiver. Ao passar o mouse, o card se eleva exatamente como os cards da seção "Na Mídia" (OnTV).

**Why this priority**: É a mudança central na home e o primeiro contato do visitante com os projetos. Sozinha, já melhora a leitura e a comparação entre projetos frente ao carrossel.

**Independent Test**: Abrir a home em desktop e mobile, rolar até Projetos e verificar o layout em grade, o conteúdo de cada card e o efeito de elevação ao passar o mouse.

**Acceptance Scenarios**:

1. **Given** a home em uma tela de desktop, **When** o visitante chega à seção Projetos, **Then** os projetos aparecem em uma grade de 2 colunas, sem controles de carrossel.
2. **Given** a home em uma tela de celular, **When** o visitante chega à seção Projetos, **Then** os projetos aparecem em 1 coluna.
3. **Given** um card de projeto, **When** é exibido, **Then** mostra a imagem de destaque à esquerda e título, breve descrição e botões de links à direita.
4. **Given** um card de projeto em dispositivo com ponteiro e sem preferência por movimento reduzido, **When** o visitante passa o mouse sobre ele, **Then** o card se eleva com a mesma animação usada nos cards da seção Na Mídia.
5. **Given** um projeto sem algum dos links (ex.: sem vídeo), **When** o card é exibido, **Then** apenas os botões dos links preenchidos aparecem.

---

### User Story 2 - Página de detalhes do projeto (Priority: P1)

O visitante clica em um card e é levado a uma página própria do projeto, com endereço legível baseado no identificador do projeto (ex.: `/projects/microred`). A página usa o mesmo fundo da seção Projetos e mostra, de um lado, uma galeria com a mídia em destaque (imagem ou vídeo) e as demais mídias em miniaturas logo abaixo; do outro lado, o título, a descrição completa, todas as tags e os links do projeto. Há um link para voltar à home. No desktop, todo o conteúdo cabe na tela sem rolagem.

**Why this priority**: É o destino do clique nos cards e o lugar onde o visitante aprofunda o interesse. Sem ela, o card perde a função de navegação e a descrição completa deixa de estar acessível.

**Independent Test**: Acessar diretamente o endereço de um projeto e verificar galeria, textos, tags, links, link de volta e ausência de rolagem no desktop.

**Acceptance Scenarios**:

1. **Given** um card de projeto na home, **When** o visitante clica em uma área do card que não é um botão de link, **Then** é levado à página de detalhes daquele projeto.
2. **Given** a página de detalhes, **When** carregada, **Then** exibe o título, a descrição completa, todas as tags (nenhuma oculta ou truncada) e os botões de links do projeto.
3. **Given** a página de detalhes, **When** carregada, **Then** exibe uma mídia em destaque e, abaixo dela, as demais mídias do projeto como miniaturas selecionáveis.
4. **Given** a galeria, **When** o visitante seleciona uma miniatura, **Then** essa mídia passa a ser a mídia em destaque; se for vídeo, pode ser reproduzido ali.
5. **Given** a página de detalhes em uma tela de desktop/notebook comum, **When** carregada, **Then** todo o conteúdo fica visível sem rolagem vertical da página.
6. **Given** a página de detalhes em um celular, **When** carregada, **Then** o conteúdo é empilhado verticalmente (galeria e depois detalhes) e a rolagem é permitida.
7. **Given** a página de detalhes, **When** o visitante aciona o link de voltar, **Then** retorna à home (no idioma atual), posicionado na seção Projetos.
8. **Given** a página de detalhes, **When** carregada, **Then** o fundo é o mesmo fundo animado da seção Projetos.

---

### User Story 3 - Mostrar mais / Mostrar menos (Priority: P2)

Quando há mais de 6 projetos, a seção exibe apenas os 6 primeiros e um botão "Mostrar mais". Ao acioná-lo, todos os projetos aparecem e o botão passa a "Mostrar menos", que volta a exibir só os 6 primeiros.

**Why this priority**: Mantém a seção compacta à medida que o portfólio cresce, mas só faz diferença quando há mais de 6 projetos.

**Independent Test**: Com mais de 6 projetos cadastrados, verificar a contagem inicial, a expansão e o recolhimento.

**Acceptance Scenarios**:

1. **Given** mais de 6 projetos, **When** a seção é exibida, **Then** apenas 6 cards aparecem e há um botão "Mostrar mais".
2. **Given** a lista recolhida, **When** o visitante aciona "Mostrar mais", **Then** todos os projetos aparecem e o botão passa a "Mostrar menos".
3. **Given** a lista expandida, **When** o visitante aciona "Mostrar menos", **Then** voltam a aparecer só os 6 primeiros e o foco/visão do visitante permanece na seção Projetos (não fica perdido mais abaixo na página).
4. **Given** 6 projetos ou menos, **When** a seção é exibida, **Then** todos aparecem e não há botão.

---

### Edge Cases

- Endereço de projeto inexistente (ex.: `/projects/nao-existe`): exibir a página de "não encontrado" padrão do site, não uma página quebrada.
- Projeto sem nenhuma mídia na galeria: usar a imagem de destaque como única mídia; sem miniaturas.
- Projeto com apenas uma mídia: exibir só a mídia em destaque, sem faixa de miniaturas.
- Projeto com muitas mídias: a faixa de miniaturas rola horizontalmente sem empurrar o conteúdo para fora da tela.
- Descrição completa muito longa no desktop: a área de texto rola internamente, para que a página como um todo continue sem rolagem.
- Muitas tags: todas aparecem, quebrando em várias linhas; nunca são cortadas ou agrupadas em "+N".
- Projeto sem breve descrição cadastrada: o card exibe um trecho do início da descrição completa como alternativa.
- Projeto sem tags ou sem links: as respectivas áreas não aparecem.
- Telas baixas no desktop (ex.: notebook com altura reduzida ou janela redimensionada): a galeria se reduz proporcionalmente para manter o conteúdo visível sem rolagem da página.
- Clique em um botão de link dentro do card: abre apenas o link externo e não navega para a página de detalhes.
- Visitante com preferência por movimento reduzido: sem elevação animada nos cards e sem transições animadas na galeria.
- Página de detalhes acessada em um idioma em que o projeto não está traduzido: [ver Assumptions] cair para o idioma padrão do site.

## Requirements *(mandatory)*

### Functional Requirements

**Seção Projetos (home)**

- **FR-001**: A seção Projetos NÃO DEVE mais exibir o carrossel nem seus controles (anterior/próximo, indicador de posição).
- **FR-002**: Os projetos DEVEM ser exibidos em uma grade de 2 colunas em telas de desktop e 1 coluna em telas de celular.
- **FR-003**: Cada card DEVE ser retangular (horizontal), com a imagem de destaque à esquerda e, à direita, título, breve descrição e botões dos links preenchidos (GitHub, site, artigo, vídeo). Em larguras muito estreitas, onde imagem e texto lado a lado ficariam ilegíveis, o card PODE empilhar imagem acima do texto.
- **FR-004**: Cada card DEVE ter o mesmo efeito de elevação ao passar o mouse/pressionar usado nos cards da seção Na Mídia, respeitando a preferência por movimento reduzido.
- **FR-005**: O card inteiro DEVE ser clicável e levar à página de detalhes do projeto; os botões de links externos DEVEM funcionar de forma independente, sem disparar essa navegação.
- **FR-006**: A seção DEVE exibir no máximo 6 projetos inicialmente; havendo mais, DEVE exibir um botão "Mostrar mais" que revela todos, alternando para "Mostrar menos" que volta aos 6 primeiros.
- **FR-007**: Os textos "Mostrar mais" e "Mostrar menos" DEVEM ser traduzíveis no CMS, como os demais rótulos de interface do site.
- **FR-008**: Cada projeto DEVE ter um novo campo de conteúdo "breve descrição" (brief), editável no documento do projeto no CMS e exibido no card.
- **FR-009**: A breve descrição no card DEVE ser limitada visualmente (ex.: poucas linhas) para manter os cards com altura uniforme na grade.

**Página de detalhes do projeto**

- **FR-010**: Cada projeto DEVE ter um identificador único e legível (slug) definido no CMS, usado no endereço da página de detalhes no formato `/projects/<slug>` (dentro do idioma atual do site).
- **FR-011**: O conteúdo da página de detalhes DEVE vir do CMS, seguindo o padrão do CMS para documentos endereçáveis por identificador único.
- **FR-012**: A página DEVE usar o mesmo fundo animado da seção Projetos.
- **FR-013**: A página DEVE exibir um link "Voltar" que leva à home no idioma atual, na seção Projetos.
- **FR-014**: A página DEVE exibir uma galeria com uma mídia em destaque (imagem ou vídeo) e, logo abaixo, miniaturas das demais mídias; selecionar uma miniatura a torna a mídia em destaque.
- **FR-015**: A galeria DEVE suportar imagens e vídeos; vídeos DEVEM poder ser reproduzidos na área de destaque e NÃO DEVEM iniciar automaticamente com som.
- **FR-016**: Ao lado da galeria (abaixo, no mobile), a página DEVE exibir o título, a descrição completa (campo de descrição existente), todas as tags sem truncamento e os botões de links do projeto.
- **FR-017**: Em telas de desktop/notebook (largura de desktop e altura a partir de ~700px), todo o conteúdo da página DEVE caber na tela sem rolagem vertical da página; excesso de texto rola apenas dentro da área de texto.
- **FR-018**: Em telas de celular e tablets em modo retrato, o layout DEVE empilhar galeria e detalhes verticalmente e permitir rolagem da página.
- **FR-019**: Para endereços de projeto inexistentes, o site DEVE exibir a página de "não encontrado".
- **FR-020**: Os elementos da galeria e da página DEVEM ser operáveis por teclado e ter rótulos acessíveis (miniaturas indicam qual mídia está ativa; mídias têm texto alternativo).
- **FR-021**: A página DEVE ter título e descrição próprios para compartilhamento e buscadores, baseados no projeto.
- **FR-022**: A galeria DEVE ser editável no CMS por projeto: lista ordenada de mídias, cada uma sendo uma imagem ou um vídeo, com texto alternativo.

**Conteúdo / migração**

- **FR-023**: Cada projeto DEVE ser um documento próprio no CMS (tipo "Projeto", repetível, com slug único), contendo título, breve descrição, descrição completa, imagem de destaque, tags, links e galeria. A seção Projetos da home DEVE apenas referenciar esses documentos, na ordem definida pelo editor, sem duplicar o conteúdo.
- **FR-024**: Os projetos já cadastrados DEVEM continuar aparecendo após a mudança, com seus títulos, descrições, imagens, tags e links preservados.

### Key Entities

- **Projeto**: um trabalho do portfólio. Atributos: slug (identificador único e legível), título, breve descrição (novo), descrição completa, imagem de destaque, tags, links (GitHub, site, artigo, vídeo — todos opcionais), galeria de mídias (nova), idioma.
- **Mídia do projeto**: item da galeria. Atributos: tipo (imagem ou vídeo), arquivo/endereço, texto alternativo, ordem na galeria.
- **Seção Projetos**: bloco da home com título da seção e a lista ordenada de referências aos documentos de Projeto exibidos.
- **Rótulos de interface**: textos traduzíveis, acrescidos de "Mostrar mais", "Mostrar menos", "Voltar" e rótulos da galeria (ex.: "Ver mídia N de M").

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em telas de desktop entre 1280×720 e 1920×1080, 100% das páginas de detalhes de projetos cadastrados exibem todo o conteúdo sem rolagem vertical da página.
- **SC-002**: Em larguras de 320px a 767px, a seção Projetos e as páginas de detalhes não apresentam rolagem horizontal nem conteúdo cortado.
- **SC-003**: Um visitante chega da home à página de detalhes de qualquer projeto em 1 clique e volta à seção Projetos da home em 1 clique.
- **SC-004**: Com mais de 6 projetos, a seção Projetos mostra exatamente 6 cards inicialmente e todos após "Mostrar mais".
- **SC-005**: 100% das tags de cada projeto ficam visíveis na página de detalhes, sem truncamento nem "+N".
- **SC-006**: Todo o fluxo (navegar pelos cards, abrir detalhes, trocar mídia na galeria, voltar) pode ser concluído apenas com teclado.
- **SC-007**: A página de detalhes exibe conteúdo útil em menos de 2 segundos em uma conexão 4G típica.
- **SC-008**: Todos os projetos existentes antes da mudança continuam visíveis na home e acessíveis por sua página de detalhes após a migração.

## Assumptions

- Os projetos atualmente cadastrados como itens da seção Projetos serão migrados (uma vez) para documentos de Projeto, preservando o conteúdo em todos os idiomas.
- O endereço segue o padrão em inglês e plural `/projects/<slug>` (o exemplo `/project/microred` na descrição foi tratado como variação de digitação), sempre dentro do prefixo de idioma do site (ex.: `/pt-br/projects/microred`).
- O slug é definido manualmente no CMS por quem edita o conteúdo e é o mesmo entre idiomas quando possível; se um projeto não tiver tradução no idioma atual, o site usa o idioma padrão.
- A ordem dos projetos na grade e na galeria é a ordem definida no CMS.
- Os "6 primeiros" seguem essa ordem do CMS.
- Vídeos da galeria podem ser arquivos enviados ao CMS ou links de plataformas de vídeo incorporáveis (ex.: YouTube/Vimeo).
- Se o projeto não tiver galeria cadastrada, a imagem de destaque é usada como única mídia.
- O link "Voltar" sempre leva à home (seção Projetos), mesmo que o visitante tenha chegado direto pelo endereço da página de detalhes.
- O efeito de elevação "igual ao OnTV" é o leve aumento de escala ao passar o mouse e leve redução ao pressionar, já existente, desativado com movimento reduzido.
- Controles do carrossel (rótulos de anterior/próximo/posição) deixam de ser usados; os rótulos correspondentes no CMS podem ser removidos ou mantidos sem efeito.
- "Desktop" refere-se a larguras a partir do breakpoint de desktop já usado no site; "mobile" às larguras abaixo dele.
- O comportamento "sem rolagem" no desktop considera alturas de viewport a partir de ~700px; abaixo disso a rolagem é aceitável.
