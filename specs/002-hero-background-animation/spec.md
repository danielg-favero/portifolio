# Feature Specification: Animação de fundo das seções (Hero e demais)

**Feature Branch**: `002-hero-background-animation`

**Created**: 2026-12-08

**Status**: Draft (atualizada em 2026-12-08: hexágonos e extensão para Sobre Mim, Experiência Profissional, Projetos e Na Mídia)

**Input**: User description: "animação de background da hero section com gsap: pontos luminiosos suaves roxos (contraste com background atual), partículas (pontos) roxos voando e andando pela tela. Triângulos e círculos (preenchidos, bordered e com dashed lines) parados rotacionando lentamente. Movimento e interação com posição do mouse"

**Update (2026-12-08)**: "Adicione hexágonos também como formas possíveis. Adicione o mesmo background em Professional Experience e About Me. Para Projects e On TV a ideia é a mesma. Porém sem pontos de luz e sem partículas, apenas as formas no background plain."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Fundo vivo e ambiente na primeira impressão (Priority: P1)

Um visitante abre o portfólio e, na seção Hero (a primeira tela), vê um fundo escuro com brilhos roxos suaves e difusos e pequenas partículas roxas que se deslocam lentamente pela tela. O fundo dá sensação de profundidade e movimento sem competir com o título, a descrição e os botões sociais.

**Why this priority**: É o núcleo do pedido e o que entrega a maior parte do valor visual. Sozinho, já transforma o Hero de um fundo estático em uma primeira impressão marcante.

**Independent Test**: Abrir a página inicial em desktop e celular e observar a Hero por 30 segundos: os brilhos e as partículas estão visíveis, em movimento contínuo e suave, e todo o conteúdo da Hero continua legível e clicável.

**Acceptance Scenarios**:

1. **Given** um visitante abre a página inicial, **When** a seção Hero é exibida, **Then** aparecem de 2 a 4 manchas de brilho roxo suave e difuso, distinguíveis do fundo escuro atual, que mudam lentamente de posição ou intensidade.
2. **Given** a Hero está visível, **When** o visitante a observa, **Then** partículas roxas pequenas se deslocam continuamente em trajetórias variadas (direções e velocidades diferentes), e as que saem por uma borda voltam a entrar, de modo que a densidade fica constante.
3. **Given** a animação está rodando, **When** o visitante lê o título ou a descrição, ou clica em um botão social, **Then** o texto mantém o contraste exigido pelo design system e todo clique chega ao elemento de conteúdo, nunca ao fundo.

---

### User Story 2 - Formas geométricas decorativas (Priority: P2)

Além das partículas, o fundo traz triângulos, círculos e hexágonos espalhados em posições fixas, cada um girando devagar sobre o próprio eixo. As formas aparecem em três estilos: preenchidas, só com contorno sólido e com contorno tracejado, o que dá ao fundo uma identidade geométrica coerente com a linguagem visual do site (botões hexagonais e o marcador hexagonal dos títulos de seção).

**Why this priority**: Acrescenta personalidade e reforça a identidade visual, mas o fundo já é viável sem as formas.

**Independent Test**: Com só esta história implementada, abrir a Hero e conferir que existem triângulos, círculos e hexágonos nos três estilos, parados no lugar e girando lentamente.

**Acceptance Scenarios**:

1. **Given** a Hero está visível, **When** o visitante observa o fundo, **Then** existem triângulos, círculos e hexágonos, e entre eles há ao menos uma forma de cada estilo: preenchida, com contorno sólido e com contorno tracejado.
2. **Given** as formas estão visíveis, **When** o tempo passa, **Then** cada forma gira de maneira contínua e lenta (uma volta completa leva no mínimo 20 segundos) sem sair da sua posição de base.
3. **Given** a Hero em qualquer largura de tela, **When** as formas são posicionadas, **Then** elas ficam fora da área central de conteúdo (título, descrição, botões) ou atrás dela com opacidade reduzida, sem prejudicar a leitura.

---

### User Story 3 - Interação com o cursor (Priority: P3)

Ao mover o mouse sobre a Hero, o fundo reage: as camadas se deslocam levemente em direção ao cursor ou para longe dele (efeito de paralaxe), com camadas mais "próximas" movendo-se mais que as "distantes", e as partículas próximas ao cursor são suavemente afastadas ou atraídas. A reação é amortecida, sem saltos.

**Why this priority**: Torna a experiência interativa e memorável, mas depende das camadas das histórias 1 e 2 e só vale em dispositivos com ponteiro.

**Independent Test**: Em desktop, mover o cursor de um canto ao outro da Hero e conferir que as camadas se deslocam em intensidades diferentes e que as partículas perto do cursor reagem; parar o mouse e conferir que tudo volta a se acomodar de forma suave.

**Acceptance Scenarios**:

1. **Given** um visitante com mouse ou trackpad, **When** move o cursor sobre a Hero, **Then** brilhos, partículas e formas se deslocam em direção ao cursor com intensidades diferentes por camada, e o deslocamento máximo de qualquer elemento não passa de cerca de 5% da largura da seção.
2. **Given** partículas próximas ao cursor, **When** o cursor se aproxima delas, **Then** elas são afastadas suavemente e retomam a trajetória normal quando o cursor se afasta.
3. **Given** o cursor sai da Hero ou para de se mover, **When** passa um instante, **Then** as camadas voltam suavemente à posição neutra, sem saltos.
4. **Given** um dispositivo de toque sem ponteiro, **When** a Hero é exibida, **Then** a animação ambiente (histórias 1 e 2) roda normalmente e a ausência de cursor não causa erro nem comportamento estranho.

---

### User Story 4 - Fundo nas demais seções (Priority: P2)

O visitante continua rolando a página e percebe que o fundo acompanha o site inteiro, com uma linguagem visual única. Em **Sobre Mim** e **Experiência Profissional**, o fundo é o mesmo da Hero: brilhos, partículas e formas, interativo com o cursor. Em **Projetos** e **Na Mídia**, o fundo é mais limpo: só as formas geométricas girando sobre o fundo escuro liso, sem brilhos e sem partículas. Em todas as seções o fundo fica mais discreto que na Hero, porque o conteúdo ocupa a largura toda.

**Why this priority**: Dá coesão visual à página inteira; depende das camadas já construídas para a Hero (US1–US3), mas cada seção funciona e pode ser validada sozinha.

**Independent Test**: Rolar a página inteira em desktop e celular: Sobre Mim e Experiência Profissional mostram brilhos, partículas e formas; Projetos e Na Mídia mostram só formas; todo o conteúdo continua legível e clicável, e não aparecem cortes ou emendas entre seções.

**Acceptance Scenarios**:

1. **Given** o visitante chega a Sobre Mim ou Experiência Profissional, **When** a seção fica visível, **Then** o fundo tem brilhos, partículas e formas animados (como na Hero) e reage ao cursor.
2. **Given** o visitante chega a Projetos ou Na Mídia, **When** a seção fica visível, **Then** o fundo mostra só formas geométricas girando devagar, sem brilhos nem partículas, e reage ao cursor com paralaxe.
3. **Given** qualquer uma dessas seções, **When** o visitante lê textos, usa os carrosséis, os cartões e os botões, **Then** o contraste exigido pelo design system se mantém em todo momento e nenhum clique, toque ou foco chega ao fundo.
4. **Given** duas seções vizinhas com fundo, **When** a fronteira entre elas aparece na tela, **Then** não existe corte reto visível de brilho ou forma na fronteira.
5. **Given** cada seção, **When** o visitante compara as seções, **Then** a composição (posição e tom das formas e brilhos) é diferente em cada uma, e não uma cópia da Hero.

---

### Edge Cases

- **Preferência por movimento reduzido**: se o visitante ativou "reduzir movimento" no sistema, o fundo é exibido como composição estática (brilhos, algumas partículas e formas em posições fixas), sem deslocamento, rotação nem reação ao cursor.
- **Seção fora da tela**: quando o visitante rola para outras seções ou troca de aba, a animação de cada seção é pausada e retomada quando ela volta a ficar visível, sem consumir processamento em segundo plano. Só as seções visíveis no momento animam.
- **Duas seções visíveis ao mesmo tempo** (na fronteira): ambas animam, cada uma com a sua reação ao cursor, sem duplicar trabalho das seções fora da tela.
- **Conteúdo ocupando a largura toda** (Sobre Mim, Experiência, Projetos, Na Mídia): não existe área central livre; o fundo é atenuado na seção inteira para manter o contraste.
- **Fronteira entre seções**: brilhos e formas não podem terminar num corte reto na borda da seção.
- **Seções mais altas que a tela** (Experiência tem ~9 telas): o fundo mantém a mesma densidade das outras seções em qualquer ponto da rolagem, em vez de poucos elementos espalhados pela altura total, e os elementos rolam junto com o conteúdo (não ficam parados na tela).
- **Redimensionamento ou rotação da tela**: brilhos, partículas e formas se redistribuem pela nova área sem se acumular em um canto e sem deixar regiões vazias.
- **Dispositivos de baixo desempenho ou telas pequenas**: a quantidade de partículas é reduzida proporcionalmente à área da tela, para manter a fluidez.
- **Falha ou demora no carregamento da animação**: a Hero continua totalmente funcional e legível sobre o fundo escuro atual; o conteúdo nunca espera a animação para aparecer.
- **Tecnologias assistivas**: leitores de tela ignoram todo o fundo decorativo; ele não recebe foco do teclado nem aparece na árvore de acessibilidade.
- **Movimento rápido ou brusco do cursor**: a reação continua amortecida, sem tremores nem saltos visuais.

## Requirements *(mandatory)*

### Functional Requirements

**Camada de brilho**

- **FR-001**: A Hero MUST exibir de 2 a 4 manchas de brilho roxo, suaves e difusas, que contrastam com o fundo escuro atual sem dominar a composição.
- **FR-002**: As manchas de brilho MUST variar lentamente de posição e/ou intensidade em ciclo contínuo e sem cortes perceptíveis.

**Camada de partículas**

- **FR-003**: A Hero MUST exibir partículas roxas pequenas (pontos) que se deslocam continuamente pela área da seção, com direções e velocidades variadas, incluindo variação de tamanho e opacidade para sugerir profundidade.
- **FR-004**: Partículas que saem por uma borda da Hero MUST voltar a entrar (pela borda oposta ou por um novo ponto), mantendo a densidade visual constante.
- **FR-005**: A quantidade de partículas MUST ser proporcional à área visível da Hero, com menos partículas em telas pequenas.

**Camada de formas geométricas**

- **FR-006**: A Hero MUST exibir triângulos, círculos e hexágonos decorativos em posições fixas, com ao menos uma forma em cada um dos três estilos (preenchida, contorno sólido e contorno tracejado) e ao menos uma forma de cada tipo.
- **FR-007**: Cada forma MUST girar continuamente em torno do próprio centro, devagar (no mínimo 20 segundos por volta), com velocidades e sentidos que podem variar entre formas.
- **FR-008**: As formas MUST usar tons da paleta roxa já existente no design system do site.

**Interação com o cursor**

- **FR-009**: Em dispositivos com ponteiro, a posição do cursor sobre a Hero MUST deslocar as camadas do fundo (paralaxe), com intensidade diferente por camada para sugerir profundidade.
- **FR-010**: Partículas próximas ao cursor MUST reagir à proximidade dele (repulsão suave) e retomar o movimento normal quando o cursor se afasta.
- **FR-011**: Toda reação ao cursor MUST ser amortecida (sem saltos) e voltar à posição neutra quando o cursor sai da Hero.

**Acessibilidade, legibilidade e desempenho**

- **FR-012**: O fundo animado MUST ficar atrás de todo o conteúdo da Hero, sem interceptar cliques, toques, foco de teclado ou seleção de texto.
- **FR-013**: O fundo MUST ser puramente decorativo e invisível para tecnologias assistivas.
- **FR-014**: Todo texto e todo elemento interativo da Hero MUST manter as razões de contraste do design system (WCAG 2.2 AA) em qualquer momento da animação, inclusive quando brilhos ou formas passam por trás deles.
- **FR-015**: Quando o visitante prefere movimento reduzido, o fundo MUST ser exibido estático, sem rotação, deslocamento nem reação ao cursor.
- **FR-016**: A animação MUST pausar quando a Hero não está visível (rolagem para outra seção ou aba em segundo plano) e retomar quando volta a ficar visível.
- **FR-017**: O fundo MUST começar a animar sem atrasar a exibição do conteúdo da Hero; se a animação falhar, a Hero MUST continuar legível e funcional.
- **FR-018**: A animação MUST se adaptar a redimensionamento e mudança de orientação da tela, redistribuindo os elementos pela nova área.

**Demais seções**

- **FR-019**: As seções Sobre Mim e Experiência Profissional MUST ter o mesmo fundo da Hero (brilhos, partículas e formas, com paralaxe e repulsão), com composição própria.
- **FR-020**: As seções Projetos e Na Mídia MUST ter fundo só de formas geométricas (com rotação e paralaxe), sem brilhos e sem partículas, sobre o fundo escuro liso.
- **FR-021**: Cada seção com fundo MUST ter a sua própria composição de formas (e de brilhos, quando houver): posições, tipos e tons diferentes entre seções, incluindo hexágonos.
- **FR-022**: Nas seções em que o conteúdo ocupa a largura toda, o fundo MUST ser atenuado de modo que todos os pares de contraste do design system usados nelas (texto primário, secundário, de destaque e indicador de foco sobre o fundo base) se mantenham no pior caso de sobreposição das camadas.
- **FR-023**: O fundo de cada seção MUST se dissolver suavemente nas bordas superior e inferior, sem corte reto visível na fronteira com a seção vizinha.
- **FR-024**: FR-012, FR-013, FR-015, FR-016, FR-017 e FR-018 MUST valer para o fundo de todas as seções, não só da Hero.

### Key Entities

- **Brilho (glow)**: mancha roxa difusa de fundo; atributos: posição, raio, intensidade, ciclo de variação.
- **Partícula**: ponto roxo pequeno em movimento; atributos: posição, tamanho, opacidade, direção, velocidade, camada de profundidade.
- **Forma geométrica**: triângulo, círculo ou hexágono decorativo fixo; atributos: tipo (triângulo/círculo/hexágono), estilo (preenchido/contorno sólido/contorno tracejado), posição, tamanho, cor, velocidade e sentido de rotação, camada de profundidade.
- **Composição de seção (preset)**: conjunto de camadas e elementos do fundo de uma seção: quais camadas existem (brilhos, formas, partículas), a lista de brilhos e formas, a intensidade de cada camada e a proteção de contraste (zona calma central na Hero; atenuação global nas demais).
- **Camada de profundidade**: agrupamento que define quanto os elementos se deslocam em resposta ao cursor (camadas "próximas" movem-se mais que as "distantes").

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A animação roda de forma fluida (sem engasgos visíveis, mantendo a taxa de quadros nativa da tela) em um notebook de médio porte e em um celular intermediário recente.
- **SC-002**: O tempo até o conteúdo principal da Hero ficar visível não aumenta mais que 100 ms em relação à versão sem animação, e a nota de desempenho da página inicial em auditorias padrão não cai mais que 5 pontos.
- **SC-003**: Auditorias automatizadas de acessibilidade (WCAG 2.2 AA) na página inteira, com a animação ativa em todas as seções, reportam 0 violações críticas ou sérias, e todos os textos e controles mantêm o contraste exigido.
- **SC-004**: Com "reduzir movimento" ativado, 0 elementos do fundo, em qualquer seção, se movem ou giram.
- **SC-005**: Com uma seção fora da tela por mais de 1 segundo, o processamento gasto com a animação dela cai para praticamente zero; rolando a página, no máximo as seções visíveis animam.
- **SC-006**: Em teste com 5 pessoas, ao menos 4 descrevem o fundo como "sutil" ou "agradável" e nenhuma relata dificuldade para ler o conteúdo de qualquer seção.
- **SC-007**: Ao mover o cursor, a reação do fundo começa a ser percebida em menos de 100 ms e assenta suavemente em até 1 segundo depois que o cursor para.

## Assumptions

- O escopo cobre Hero, Sobre Mim, Experiência Profissional, Projetos e Na Mídia. O cabeçalho e o rodapé não recebem fundo animado.
- "Mesmo background" em Sobre Mim e Experiência significa as mesmas camadas e comportamentos da Hero, não a mesma composição nem a mesma intensidade: a intensidade é reduzida para garantir contraste com conteúdo em toda a largura.
- "A ideia é a mesma" em Projetos e Na Mídia significa formas com rotação lenta e paralaxe do cursor; "background plain" significa sem brilhos e sem partículas, sobre o fundo escuro atual.
- "Roxo" refere-se aos tons de roxo já definidos no design system (por exemplo, os tons de destaque e de ação), aplicados com opacidades baixas para não comprometer o contraste do conteúdo.
- O fundo escuro atual da Hero é mantido como base; a animação é sobreposta a ele.
- A biblioteca de animação mencionada pelo usuário (GSAP) já é dependência do projeto e será a base técnica, decisão registrada aqui só como restrição herdada do pedido e detalhada no planejamento.
- Em dispositivos de toque sem ponteiro, a interação com o cursor é omitida; não há substituto por giroscópio nem por toque nesta entrega.
- A interação com o cursor vale apenas enquanto ele está sobre a seção dona do fundo.
- A quantidade exata de brilhos, partículas e formas, e as velocidades, são ajustes visuais finos definidos no planejamento e validados visualmente, respeitando os limites deste documento.
- Não há controle de pausa para o fundo animado (decisão do dono em 2026-12-08). A ausência é registrada como exceção à WCAG 2.2.2 no guia de design, mitigada por: fundo decorativo, movimento reduzido e pausa fora da tela.
- As diretrizes de UX, design e acessibilidade da feature `001-ux-a11y-design-system` (WCAG 2.2 AA, tokens de cor) continuam valendo.
