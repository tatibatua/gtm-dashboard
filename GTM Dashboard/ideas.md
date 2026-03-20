# GTM Research Dashboard - Ideias de Design

## Abordagem Escolhida: Intelligence Command Center

### Design Movement
**Data Intelligence / Corporate Dark**  
Inspirado em dashboards de inteligência de mercado e plataformas B2B como Bombora, ZoomInfo e Clearbit. Sensação de "sala de guerra" de vendas — dados acionáveis, hierarquia clara, urgência visual.

### Core Principles
1. **Hierarquia de Urgência**: TIER 1 (vermelho/laranja quente) > TIER 2 (âmbar) > TIER 3 (cinza frio) — a cor comunica prioridade imediatamente
2. **Densidade Informacional Controlada**: Tabela densa mas respirável, com micro-tipografia e espaçamento preciso
3. **Sidebar de Navegação Fixa**: Estrutura assimétrica com sidebar escura e conteúdo principal claro
4. **Sinais Visuais Imediatos**: Badges, ícones e indicadores coloridos substituem texto repetitivo

### Color Philosophy
- **Background**: Branco quente `#FAFAF8` — não puro, evita frieza clínica
- **Sidebar**: Slate escuro `#1A1F2E` — autoridade e foco
- **TIER 1**: Âmbar/laranja `#F59E0B` + vermelho `#EF4444` — urgência e oportunidade
- **TIER 2**: Azul médio `#3B82F6` — potencial, confiança
- **TIER 3**: Cinza `#94A3B8` — frio, inativo
- **Accent**: Verde esmeralda `#10B981` — confirmações, anúncios ativos

### Layout Paradigm
- Sidebar fixa à esquerda (240px) com navegação e filtros
- Header com KPIs resumidos (4 métricas principais)
- Área principal: tabs (Tabela / Gráficos / Mapa de Calor)
- Cards de KPI no topo com animação de entrada

### Signature Elements
1. **Tier Badge**: Pill colorido com ícone de sinal (como barras de WiFi) indicando nível de atividade
2. **Sparkline de Maturidade**: Mini-barra de progresso horizontal mostrando score de maturidade de marketing (0-100)
3. **Active Ads Indicator**: Ponto verde pulsante para empresas com anúncios ativos

### Interaction Philosophy
- Hover em linha da tabela: destaque sutil com borda esquerda colorida
- Filtros aplicados instantaneamente sem reload
- Tooltips ricos com detalhes adicionais
- Click em empresa: modal/drawer com detalhes completos

### Animation
- Entrada: fade-in + slide-up staggered para cards de KPI (delay 100ms cada)
- Tabela: fade-in suave
- Ponto pulsante: keyframe pulse para anúncios ativos
- Hover: transição 150ms ease-out

### Typography System
- **Display/Headers**: `Space Grotesk` — geométrico, moderno, autoridade
- **Body/Tabela**: `Inter` — legibilidade máxima em densidade
- **Dados/Números**: `JetBrains Mono` — clareza em CNPJs e métricas
- Hierarquia: H1 32px bold, H2 20px semibold, body 14px regular, micro 12px
