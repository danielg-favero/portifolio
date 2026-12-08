# Feature Specification: Revisão e padronização de UX, design e acessibilidade

**Feature Branch**: `001-ux-a11y-design-system`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Faça uma revisão de ux, design e acessibilidade no meu portifólio, com o objetivo de melhorar esses aspectos e padronizar no portifólio. Para que novas funcionalidades sigam esses mesmos guidelines"

## Contexto da revisão

O portfólio é uma página única, bilíngue (português e inglês), com as seções Apresentação, Sobre, Experiência profissional, Projetos e Mídia, todas alimentadas por conteúdo editável pelo dono. A identidade visual (tema escuro em tons de roxo, tipografia Poppins e o motivo do hexágono) **deve ser mantida**; ajustes de tom e de escala são permitidos apenas onde necessários para cumprir os requisitos abaixo.

Principais problemas encontrados na auditoria atual (servem de base para os requisitos e para os testes de aceitação):

- **Teclado e foco**: não existe indicador de foco visível; não há atalho para pular direto ao conteúdo; no menu mobile fechado, os links continuam alcançáveis por Tab mesmo invisíveis; o menu não anuncia se está aberto/fechado, não mantém o foco dentro dele e não fecha com Esc.
- **Semântica**: botões e links aninhados (um controle dentro do outro) nos botões principais, nos botões sociais hexagonais e nos ícones de link dos projetos; botões sociais anunciados com o nome técnico do ícone (ex.: "linkedin") e com papel conflitante; a página não tem região principal nem rodapé semântico; cada bloco animado cria uma "seção" extra, poluindo a estrutura lida por leitores de tela; caracteres soltos (";") aparecem na página.
- **Legibilidade**: alguns tons de roxo usados como texto e ícone (datas da experiência, cargos, ícones de link, botão "ver mais") ficam abaixo do contraste mínimo sobre o fundo escuro; existe texto com 8 px; em telas grandes o tamanho de fonte base é reduzido globalmente, ignorando a preferência de tamanho do visitante; a seleção de texto está bloqueada no site inteiro.
- **Idioma**: a página declara sempre inglês como idioma, mesmo na versão em português; datas da experiência saem sempre em português e "Ao Momento" é fixo; rótulos acessíveis dos links de projeto e do seletor de idioma, a mensagem de carregamento e os metadados (título/descrição) não seguem o idioma atual.
- **Movimento**: as animações de entrada escondem o conteúdo até a rolagem e não respeitam a preferência "reduzir movimento"; o texto com efeito de digitação muda continuamente e não oferece ao leitor de tela o texto completo; efeitos de aumento ao passar o mouse aparecem em cartões e botões de forma irregular.
- **Interações dos projetos**: o botão de expandir descrição mostra apenas "+" / "-" sem rótulo nem estado; o selo "+N" com as tags ocultas aparece mesmo quando N = 0 e omite uma tag; as tags ocultas só podem ser vistas passando o mouse; os botões do carrossel somem no celular e o carrossel não é anunciado como tal.
- **Consistência**: estados de hover/ativo/desabilitado diferem entre botões; espaçamentos e tamanhos de fonte são definidos caso a caso; o indicador de carregamento usa cores fora da paleta; âncoras de seção misturam idiomas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navegar o portfólio só com teclado ou leitor de tela (Priority: P1)

Um recrutador que usa apenas teclado (ou um leitor de tela) abre o portfólio, pula direto para o conteúdo, percorre o menu, as seções, os links sociais, os projetos e troca o idioma, sempre sabendo onde está e o que cada controle faz.

**Why this priority**: Hoje parte do site é inoperável ou confusa sem mouse. É a barreira mais grave e afeta diretamente quem avalia o portfólio.

**Independent Test**: Percorrer a página inteira apenas com Tab/Shift+Tab/Enter/Espaço/Esc e com um leitor de tela, nas duas línguas e em largura de celular e desktop, confirmando que todo controle é alcançável, tem foco visível e nome compreensível.

**Acceptance Scenarios**:

1. **Given** a página recém-carregada, **When** o visitante pressiona Tab pela primeira vez, **Then** aparece um link "Pular para o conteúdo" (ou equivalente no idioma) que leva o foco ao início do conteúdo principal.
2. **Given** qualquer elemento interativo, **When** ele recebe foco pelo teclado, **Then** um indicador de foco claramente visível é exibido, com contraste suficiente contra o fundo.
3. **Given** a largura de celular com o menu fechado, **When** o visitante navega com Tab, **Then** nenhum link do menu oculto recebe foco.
4. **Given** o menu mobile, **When** o visitante o abre, **Then** o estado "aberto" é anunciado, o foco vai para o primeiro link, permanece dentro do menu enquanto aberto e, ao pressionar Esc ou escolher um link, o menu fecha e o foco volta para o botão que o abriu (ou para a seção escolhida).
5. **Given** um leitor de tela, **When** o visitante lista as regiões da página, **Then** encontra navegação, conteúdo principal e rodapé, e cada seção é anunciada uma única vez pelo seu título.
6. **Given** os botões de redes sociais e os ícones de link dos projetos, **When** o leitor de tela os anuncia, **Then** cada um é anunciado uma única vez, como link, com nome descritivo no idioma atual (ex.: "LinkedIn de Daniel Favero (abre em nova aba)").

---

### User Story 2 - Ler o conteúdo com conforto em qualquer tela (Priority: P1)

Um visitante com baixa visão, em um celular sob luz forte ou com zoom ampliado, consegue ler todos os textos e ícones, selecionar e copiar informações (como e-mail ou nomes de tecnologias) e usar o site com o tamanho de fonte que escolheu.

**Why this priority**: Contraste e legibilidade insuficientes afetam todos os visitantes, não só pessoas com deficiência, e são requisitos básicos de acessibilidade.

**Independent Test**: Medir o contraste de todos os pares texto/fundo e ícone/fundo, aplicar zoom de 200% e largura de 320 px, aumentar a fonte padrão do navegador e tentar selecionar textos.

**Acceptance Scenarios**:

1. **Given** qualquer texto do site, **When** seu contraste com o fundo é medido, **Then** atinge pelo menos 4,5:1 (ou 3:1 para texto grande), e ícones e bordas informativas atingem pelo menos 3:1.
2. **Given** zoom de 200% ou largura de 320 px, **When** o visitante percorre a página, **Then** nenhum conteúdo é cortado, sobreposto ou exige rolagem horizontal.
3. **Given** que o visitante aumentou a fonte padrão do navegador, **When** abre o site em tela grande, **Then** o texto cresce proporcionalmente.
4. **Given** qualquer texto de conteúdo, **When** o visitante tenta selecioná-lo, **Then** a seleção funciona.
5. **Given** a versão em português ou em inglês, **When** um leitor de tela ou tradutor automático lê a página, **Then** o idioma declarado corresponde ao idioma exibido.
6. **Given** uma imagem de projeto ou de mídia, **When** o leitor de tela a encontra, **Then** ela tem descrição significativa ou é ignorada se for puramente decorativa.

---

### User Story 3 - Movimento que não atrapalha (Priority: P2)

Um visitante sensível a movimento (ou que configurou o sistema para reduzir animações) navega sem animações de entrada, efeitos de digitação ou zoom ao passar o mouse, e ainda assim vê todo o conteúdo.

**Why this priority**: Animações hoje são decorativas, mas escondem conteúdo e podem causar desconforto; corrigir é de baixo risco e alto impacto para esse público.

**Independent Test**: Ativar a preferência "reduzir movimento" do sistema e percorrer a página; repetir com scripts desabilitados ou lentos.

**Acceptance Scenarios**:

1. **Given** a preferência "reduzir movimento" ativa, **When** o visitante rola a página, **Then** todo o conteúdo aparece imediatamente, sem deslocamentos, efeito de digitação ou ampliação ao passar o mouse.
2. **Given** que as animações não puderam ser executadas (script lento ou falho), **When** a página é exibida, **Then** nenhum conteúdo permanece invisível.
3. **Given** o texto com efeito de digitação na apresentação, **When** um leitor de tela o lê, **Then** ouve a lista completa de descrições uma única vez, sem anúncios repetidos a cada letra.

---

### User Story 4 - Interações consistentes e previsíveis (Priority: P2)

Qualquer visitante percebe que elementos com a mesma aparência se comportam da mesma forma: botões e links têm os mesmos estados visuais, links externos são sinalizados, controles de expandir/recolher dizem o que fazem, e o carrossel de projetos funciona no celular, no teclado e no mouse.

**Why this priority**: Consistência reduz esforço cognitivo e é a base para que novas funcionalidades sigam o mesmo padrão.

**Independent Test**: Inventariar todos os controles da página e conferir variantes e estados (normal, hover, foco, pressionado, desabilitado) contra o guia; operar o carrossel e os cartões de projeto em celular, teclado e mouse.

**Acceptance Scenarios**:

1. **Given** dois controles do mesmo tipo e variante, **When** comparados em todos os estados, **Then** têm aparência e comportamento idênticos, conforme definido no guia.
2. **Given** um link que abre em nova aba ou leva para fora do site, **When** é exibido ou anunciado, **Then** essa informação é perceptível visualmente e para leitores de tela.
3. **Given** um cartão de projeto com descrição longa, **When** o visitante aciona o controle de expandir, **Then** o controle tem rótulo textual ("Ler mais"/"Ler menos" no idioma atual) e anuncia se está expandido.
4. **Given** um projeto com mais tags que o limite exibido, **When** o visitante usa teclado, toque ou mouse, **Then** consegue ver todas as tags ocultas; **And** o selo "+N" não aparece quando não há tags ocultas, e N corresponde exatamente às tags não exibidas.
5. **Given** o carrossel de projetos em celular ou teclado, **When** o visitante quer avançar ou voltar, **Then** existem controles visíveis e operáveis, o carrossel é anunciado como carrossel e a posição atual é informada (ex.: "Projeto 2 de 6").
6. **Given** os alvos de toque (seletor de idioma, ícones de link, botões do carrossel, botão do menu), **When** medidos, **Then** têm pelo menos 24×24 px, com recomendação de 44×44 px.

---

### User Story 5 - Experiência bilíngue completa (Priority: P2)

Um recrutador estrangeiro escolhe inglês e todo o site — incluindo datas, rótulos para leitores de tela, mensagens de carregamento, título da aba e descrição para buscadores — aparece em inglês; o mesmo vale para português.

**Why this priority**: Textos no idioma errado quebram a experiência e a acessibilidade (pronúncia do leitor de tela) do público internacional.

**Independent Test**: Alternar entre os dois idiomas e conferir todo texto visível e não visível (rótulos acessíveis, metadados, mensagens de status).

**Acceptance Scenarios**:

1. **Given** a versão em inglês, **When** a seção de experiência é exibida, **Then** meses e o rótulo de posição atual ("Present") estão em inglês; e equivalentes em português na versão em português.
2. **Given** qualquer idioma, **When** o visitante inspeciona rótulos acessíveis, mensagens de carregamento, título da aba e descrição da página, **Then** todos estão no idioma atual.
3. **Given** o seletor de idioma, **When** exibido, **Then** indica qual idioma está ativo de forma visual e anunciada, e cada opção é anunciada com o nome do idioma no próprio idioma (ex.: "English", "Português").

---

### User Story 6 - Guia para novas funcionalidades (Priority: P3)

O dono do portfólio (ou um agente de desenvolvimento) cria uma nova seção ou componente e encontra, em um guia versionado junto ao projeto, os tokens visuais aprovados, os componentes e estados padrão, as regras de acessibilidade, movimento, conteúdo e idioma, além de um checklist de revisão; os princípios essenciais estão também na constituição do projeto, para que o planejamento de qualquer nova funcionalidade verifique conformidade.

**Why this priority**: É o que garante que a padronização se mantenha; depende das decisões das histórias anteriores.

**Independent Test**: Pedir a alguém sem contexto que especifique uma nova seção fictícia usando apenas o guia e a constituição e verificar se o resultado atende ao checklist sem consultas adicionais.

**Acceptance Scenarios**:

1. **Given** o guia publicado, **When** alguém procura a cor para texto secundário, **Then** encontra o token, os fundos sobre os quais pode ser usado e o contraste resultante.
2. **Given** um componente existente no site, **When** procurado no guia, **Then** está documentado com propósito, variantes, estados, comportamento de teclado e requisitos de rótulo.
3. **Given** uma nova funcionalidade em planejamento, **When** passa pela etapa de plano, **Then** a constituição exige a verificação contra os princípios de UX, design e acessibilidade e o checklist do guia.

---

### Edge Cases

- Conteúdo editável sem texto alternativo na imagem, sem título de seção ou com descrição muito curta/longa: o layout deve se manter e o guia deve dizer o comportamento esperado (ex.: imagem sem descrição tratada como decorativa, alerta no guia editorial).
- Projeto sem nenhum link (GitHub, site, artigo, vídeo): a área de links não deve deixar espaço vazio nem controle sem função.
- Projeto com zero, uma ou exatamente o limite de tags: não exibir "+0" e não perder tags.
- Experiência sem data de término (posição atual) ou com data inválida: rótulo de posição atual no idioma correto.
- Carrossel com um único projeto: controles de navegação desabilitados/ocultos de forma anunciada.
- Navegação por âncora do menu com cabeçalho/elementos sobrepostos: o título da seção de destino deve ficar visível e receber o foco.
- Idioma não suportado na URL ou conteúdo faltando em um dos idiomas: idioma declarado continua coerente com o texto exibido.
- Visitante com modo de alto contraste/cores forçadas do sistema: foco, ícones e bordas continuam perceptíveis.
- Tela em orientação paisagem em celular baixo: seção de apresentação (altura total) não corta conteúdo nem botões sociais.

## Requirements *(mandatory)*

### Functional Requirements

**Navegação e teclado**

- **FR-001**: O site MUST oferecer um link para pular ao conteúdo principal, visível ao receber foco, como primeiro elemento focável.
- **FR-002**: Todo elemento interativo MUST ser alcançável e operável por teclado, em ordem que siga a ordem visual de leitura.
- **FR-003**: Todo elemento interativo MUST exibir indicador de foco visível ao ser focado por teclado, com contraste mínimo de 3:1 em relação às cores adjacentes e sem ser encoberto por outros elementos.
- **FR-004**: O menu mobile MUST anunciar seu estado (aberto/fechado), mover o foco para dentro ao abrir, manter o foco nele enquanto aberto, fechar com Esc e devolver o foco de forma previsível ao fechar; enquanto fechado, seus links MUST NOT ser alcançáveis.
- **FR-005**: Ao navegar para uma seção pelo menu, o título da seção MUST ficar visível na tela e o foco MUST ser posicionado na seção de destino.

**Semântica e leitores de tela**

- **FR-006**: A página MUST expor regiões identificáveis de navegação, conteúdo principal e rodapé, e cada seção MUST ser uma única região nomeada pelo seu título.
- **FR-007**: A hierarquia de títulos MUST ser única e sequencial: um título principal por página, títulos de seção no nível seguinte e títulos de cartões abaixo deles.
- **FR-008**: Cada controle MUST ter um único papel coerente com sua função — links levam a outro lugar, botões executam ações — sem controles interativos aninhados.
- **FR-009**: Controles apenas com ícone MUST ter nome acessível descritivo no idioma atual; ícones decorativos MUST ser ignorados por tecnologias assistivas.
- **FR-010**: O idioma declarado da página MUST corresponder ao idioma do conteúdo exibido.
- **FR-011**: Mudanças dinâmicas relevantes (carregamento, expandir/recolher, posição do carrossel) MUST ser comunicadas às tecnologias assistivas sem anúncios repetitivos.
- **FR-012**: Nenhum caractere ou elemento residual sem significado (ex.: ";" solto) MUST aparecer na página.

**Contraste, tipografia e layout**

- **FR-013**: Todos os pares texto/fundo MUST atingir contraste mínimo de 4,5:1 (3:1 para texto grande), e ícones, bordas e indicadores informativos MUST atingir 3:1; tons da paleta MAY ser ajustados para isso, preservando a identidade roxa escura.
- **FR-014**: O site MUST definir uma escala tipográfica única (tamanhos, pesos e alturas de linha nomeados) e nenhum texto de conteúdo MUST ser menor que 12 px no tamanho padrão.
- **FR-015**: O tamanho de texto MUST respeitar a preferência de tamanho de fonte do visitante em qualquer largura de tela.
- **FR-016**: O site MUST definir uma escala única de espaçamentos, raios e larguras de conteúdo, usada por todas as seções.
- **FR-017**: O conteúdo MUST permanecer completo e utilizável com zoom de 200%, largura de 320 px e espaçamento de texto aumentado, sem rolagem horizontal.
- **FR-018**: O texto de conteúdo MUST ser selecionável.
- **FR-019**: Alvos de toque/clique MUST ter no mínimo 24×24 px (meta: 44×44 px) ou espaçamento equivalente.

**Movimento**

- **FR-020**: Quando o visitante preferir movimento reduzido, animações não essenciais (entrada ao rolar, digitação, ampliação ao passar o mouse, transições de carrossel) MUST ser desativadas ou substituídas por transições sem deslocamento.
- **FR-021**: Nenhum conteúdo MUST depender da execução de uma animação para ficar visível.
- **FR-022**: Textos animados MUST disponibilizar sua versão completa e estática para tecnologias assistivas, e animações contínuas MUST poder ser pausadas ou terminar automaticamente em até 5 segundos.

**Componentes e estados**

- **FR-023**: Cada tipo de controle (botão primário, botão-ícone, botão hexagonal social, link de navegação, link-ícone, controle de carrossel, selo/tag, cartão) MUST ter uma definição única de variantes e estados (normal, hover, foco, pressionado, desabilitado) aplicada em todo o site.
- **FR-024**: Links que abrem em nova aba ou levam a outro site MUST indicar isso visualmente e para leitores de tela.
- **FR-025**: Controles de expandir/recolher MUST ter rótulo textual e estado anunciado.
- **FR-026**: Informações exibidas apenas ao passar o mouse (ex.: tags ocultas) MUST também estar disponíveis por foco de teclado e por toque, e permanecer visíveis até serem dispensadas.
- **FR-027**: O carrossel de projetos MUST ser operável por toque, teclado e mouse em todas as larguras, ser anunciado como carrossel e informar a posição atual; o resumo de tags MUST exibir "+N" somente quando N > 0 e N MUST ser exato.
- **FR-028**: Indicadores de carregamento e estados vazios MUST usar a paleta do site e mensagem localizada.

**Internacionalização e conteúdo**

- **FR-029**: Todo texto visível e não visível (rótulos acessíveis, datas, mensagens de status, título e descrição da página) MUST estar no idioma atual; o seletor de idioma MUST indicar o idioma ativo e nomear cada opção no próprio idioma.
- **FR-030**: Âncoras de seção MUST seguir uma convenção única e estável, independente do idioma.
- **FR-031**: O guia MUST incluir regras editoriais para o conteúdo gerenciado (texto alternativo de imagens, comprimento de títulos/descrições, uso de títulos), e o site MUST se comportar de forma definida quando esses campos estiverem ausentes.

**Guidelines e governança**

- **FR-032**: Um guia de design, UX e acessibilidade MUST ser versionado junto ao projeto, cobrindo: tokens (cor com pares de contraste aprovados, tipografia, espaçamento, raio, sombra, movimento), catálogo de componentes com variantes/estados/teclado/rótulos, padrões de layout e responsividade, movimento, internacionalização, conteúdo editorial e um checklist de revisão para novas funcionalidades.
- **FR-033**: Os princípios essenciais do guia MUST ser registrados na constituição do projeto, de modo que todo novo plano de funcionalidade verifique a conformidade com eles.
- **FR-034**: Todos os componentes e seções existentes MUST estar em conformidade com o guia ao fim desta funcionalidade; exceções MUST ser registradas no guia com justificativa.

### Key Entities

- **Token de design**: valor nomeado e reutilizável (cor, tamanho de fonte, peso, espaçamento, raio, sombra, duração/curva de movimento); para cores, registra os fundos permitidos e o contraste resultante.
- **Componente padrão**: elemento de interface reutilizável com propósito, variantes, estados, comportamento de teclado, requisitos de rótulo e exemplos de uso correto/incorreto.
- **Guideline**: regra do guia (acessibilidade, UX, movimento, idioma, conteúdo) com justificativa e critério verificável.
- **Checklist de revisão**: lista de verificações obrigatórias que toda nova funcionalidade deve cumprir antes de ser considerada pronta.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Auditorias automatizadas de acessibilidade (nível WCAG 2.2 AA) nas versões em português e inglês, em largura de celular e desktop, reportam 0 violações críticas ou sérias.
- **SC-002**: A pontuação de acessibilidade da auditoria padrão do navegador é ≥ 95 nas duas línguas, sem regressão nas pontuações de desempenho e boas práticas existentes.
- **SC-003**: 100% dos elementos interativos são alcançáveis e operáveis só com teclado e exibem foco visível; uma passagem completa da página por teclado é concluída sem armadilhas de foco.
- **SC-004**: 100% dos pares texto/fundo medidos atingem ≥ 4,5:1 (≥ 3:1 para texto grande, ícones e indicadores).
- **SC-005**: Com zoom de 200% e largura de 320 px, 0 conteúdos cortados ou sobrepostos e 0 rolagem horizontal.
- **SC-006**: Com "reduzir movimento" ativo, 0 animações não essenciais são executadas; com scripts desabilitados, 100% do conteúdo textual fica visível.
- **SC-007**: 0 textos (visíveis, rótulos acessíveis, metadados, mensagens) em idioma diferente do selecionado.
- **SC-008**: 100% dos componentes existentes documentados no guia, e 100% dos controles do site correspondem a uma variante documentada.
- **SC-009**: Uma pessoa sem contexto prévio consegue especificar uma nova seção usando apenas o guia e a constituição e atender a 100% do checklist de revisão sem consultas adicionais.
- **SC-010**: Um teste com leitor de tela consegue, em menos de 2 minutos, encontrar e abrir o currículo, um link social e o link de um projeto em cada idioma.

## Assumptions

- O alvo de conformidade é WCAG 2.2 nível AA.
- A identidade visual (tema escuro roxo, Poppins, motivo hexagonal) é mantida; apenas tons, escalas e estados são ajustados.
- Apenas o tema escuro é suportado; tema claro está fora de escopo.
- Não serão criadas novas seções ou páginas; o escopo é o portfólio atual (apresentação, sobre, experiência, projetos, mídia, cabeçalho, seletor de idioma, rodapé e carregamento).
- Os idiomas suportados continuam sendo português (Brasil) e inglês (EUA), definidos no gerenciador de conteúdo.
- Não há traduções mantidas no código: idiomas e todos os textos de interface — inclusive rótulos para leitores de tela, mensagens de carregamento e metadados — são cadastrados e traduzidos pelo dono no gerenciador de conteúdo; adicionar um idioma não deve exigir mudança de código.
- O dono do portfólio pode editar o conteúdo gerenciado (ex.: adicionar textos alternativos) para cumprir as regras editoriais.
- O guia será um documento em texto versionado no repositório; a atualização da constituição será feita pelo fluxo próprio de constituição do projeto.
- Navegadores-alvo: versões atuais dos principais navegadores desktop e mobile, com leitores de tela comuns (NVDA, VoiceOver).
