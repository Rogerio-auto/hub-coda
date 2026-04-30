# `hub/ui` — Design System Spec v1

> **Dark-first. Editorial. Cinematográfico. Silencioso.**

---

## 1. Filosofia

O produto é uma **mesa de operações**, não uma rede social. Densidade controlada, hierarquia clara, zero ruído decorativo.

- Cada pixel tem função. Se um elemento não ajuda a decidir, não existe.
- Motion é linguagem, não enfeite: confirma ação, estabelece causalidade, nunca entretém.
- Contraste é emoção. O dark é profundo de verdade (não cinza-escuro preguiçoso). O accent corta como laser.

**Referências de régua:** Linear (densidade + command palette), Stripe (clareza de dados), Vercel (tipografia + vazio), Arc (cinema), Raycast (motion).
**Referência de familiaridade:** Coda Comunidade (paleta quente em dark, botões outlined em âmbar/lima, listas respiradas).

---

## 2. Tokens

### 2.1 Cor (OKLCH, dark-first)

Todas as cores em **OKLCH** para contraste perceptualmente uniforme entre tons e temas.

```css
/* packages/ui/tokens/color.css */

:root[data-theme='dark'] {
  /* Superfícies — escala perceptual */
  --surface-0: oklch(0.13 0.005 260);   /* app background   */
  --surface-1: oklch(0.165 0.006 260);  /* card             */
  --surface-2: oklch(0.195 0.007 260);  /* card elevated    */
  --surface-3: oklch(0.235 0.008 260);  /* hover / selected */
  --surface-overlay: oklch(0.10 0 0 / 0.72);

  /* Bordas */
  --border-subtle: oklch(1 0 0 / 0.06);
  --border-default: oklch(1 0 0 / 0.10);
  --border-strong: oklch(1 0 0 / 0.18);

  /* Texto */
  --text-primary: oklch(0.97 0.005 260);
  --text-secondary: oklch(0.78 0.01 260);
  --text-tertiary: oklch(0.58 0.01 260);
  --text-disabled: oklch(0.42 0.01 260);

  /* Accent — primário (ação) */
  --accent: oklch(0.82 0.17 85);        /* âmbar/lima quente, dialoga com o Coda */
  --accent-hover: oklch(0.86 0.18 85);
  --accent-press: oklch(0.76 0.16 85);
  --accent-fg: oklch(0.18 0.02 85);     /* texto sobre accent */
  --accent-ring: oklch(0.82 0.17 85 / 0.35);

  /* Secundário — frio, pra links e estados informativos */
  --info: oklch(0.78 0.13 240);

  /* Semânticos */
  --success: oklch(0.78 0.16 155);
  --warning: oklch(0.82 0.15 75);
  --danger: oklch(0.68 0.22 25);

  /* Gradientes sutis (aurora dark) */
  --aurora-1: radial-gradient(1200px 600px at 10% -10%, oklch(0.82 0.17 85 / 0.08), transparent 60%);
  --aurora-2: radial-gradient(800px 500px at 90% 0%, oklch(0.78 0.13 240 / 0.06), transparent 60%);
}

:root[data-theme='light'] {
  --surface-0: oklch(0.99 0.003 95);
  --surface-1: oklch(0.97 0.004 95);
  --surface-2: oklch(0.95 0.006 95);
  --surface-3: oklch(0.92 0.008 95);
  --surface-overlay: oklch(1 0 0 / 0.72);

  --border-subtle: oklch(0 0 0 / 0.06);
  --border-default: oklch(0 0 0 / 0.10);
  --border-strong: oklch(0 0 0 / 0.18);

  --text-primary: oklch(0.18 0.01 260);
  --text-secondary: oklch(0.38 0.01 260);
  --text-tertiary: oklch(0.55 0.01 260);
  --text-disabled: oklch(0.72 0.01 260);

  --accent: oklch(0.65 0.18 55);
  --accent-hover: oklch(0.60 0.17 55);
  --accent-press: oklch(0.58 0.16 55);
  --accent-fg: oklch(0.99 0 0);
  --accent-ring: oklch(0.65 0.18 55 / 0.35);

  --info: oklch(0.55 0.15 240);
  --success: oklch(0.55 0.16 155);
  --warning: oklch(0.65 0.15 75);
  --danger: oklch(0.55 0.22 25);
}
```

**Regras de uso:**
- `--accent` **só** em ações primárias, estado ativo de navegação e indicadores críticos. Máximo 1–2 instâncias por viewport. Exceção: empty states onde o accent vira protagonista.
- `--info` para links dentro de texto e toasts informativos.
- Nunca usar cor semântica (success/warning/danger) em texto longo — só em badges, dots e bordas.

### 2.2 Tipografia

```css
/* packages/ui/tokens/typography.css */

:root {
  --font-sans: 'Geist', 'Inter', ui-sans-serif, system-ui;
  --font-mono: 'Geist Mono', ui-monospace, 'JetBrains Mono';
  --font-display: 'Fraunces', 'Geist', serif;

  /* Escala modular 1.200 (minor third) */
  --text-2xs: 0.6875rem;  /* 11px — labels, metadata */
  --text-xs:  0.75rem;    /* 12px — tabelas densas   */
  --text-sm:  0.8125rem;  /* 13px — UI default       */
  --text-base:0.9375rem;  /* 15px — corpo            */
  --text-md:  1.0625rem;  /* 17px — subtitles        */
  --text-lg:  1.375rem;   /* 22px — section heading  */
  --text-xl:  1.75rem;    /* 28px — page heading     */
  --text-2xl: 2.25rem;    /* 36px — hero             */
  --text-3xl: 3.25rem;    /* 52px — editorial        */

  --leading-tight: 1.15;
  --leading-snug:  1.35;
  --leading-normal:1.55;

  --tracking-tight: -0.02em;   /* headings */
  --tracking-normal: -0.005em; /* corpo    */
  --tracking-wide:   0.08em;   /* eyebrow / labels uppercase */
}
```

**Regras:**
- Corpo de UI é **13px** (`--text-sm`). Cria a sensação Linear/Raycast de "mesa de trabalho".
- Headings usam `--tracking-tight`. Números (métricas) usam `font-variant-numeric: tabular-nums` sempre.
- `Fraunces` **só** em H1 de landing pages do produto e em telas de manifesto/onboarding. Nunca em tabela ou UI operacional.

### 2.3 Espaçamento, Raio, Sombras

```css
/* packages/ui/tokens/layout.css */

:root {
  /* Grid base 4px */
  --space-0: 0;
  --space-1: 0.25rem;  /* 4  */
  --space-2: 0.5rem;   /* 8  */
  --space-3: 0.75rem;  /* 12 */
  --space-4: 1rem;     /* 16 */
  --space-5: 1.25rem;  /* 20 */
  --space-6: 1.5rem;   /* 24 */
  --space-8: 2rem;     /* 32 */
  --space-10: 2.5rem;  /* 40 */
  --space-12: 3rem;    /* 48 */
  --space-16: 4rem;    /* 64 */

  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 20px;
  --radius-pill: 999px;

  /* Sombras dark — elevação por luz, não por escuro */
  --shadow-xs: 0 0 0 1px var(--border-subtle);
  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.35), 0 0 0 1px var(--border-subtle);
  --shadow-md: 0 6px 20px rgb(0 0 0 / 0.40), 0 0 0 1px var(--border-subtle);
  --shadow-lg: 0 24px 48px rgb(0 0 0 / 0.55), 0 0 0 1px var(--border-default);

  /* Glow — reservado pra accent em estados ativos */
  --glow-accent: 0 0 0 4px var(--accent-ring);
}
```

**Densidades:**
- `comfortable` (default): altura de linha em tabela 40px, padding de botão 10/16.
- `compact` (power users): linha 32px, padding 6/12. Toggle global no header.

### 2.4 Motion

```ts
// packages/ui/tokens/motion.ts

export const duration = {
  instant: 80,
  fast: 150,
  base: 220,
  slow: 320,
  deliberate: 480,
} as const;

export const easing = {
  standard: [0.22, 1, 0.36, 1],     // entrada suave
  decisive: [0.65, 0, 0.35, 1],     // transições de estado
  overshoot: [0.34, 1.56, 0.64, 1], // micro-interações de sucesso
  exit: [0.4, 0, 1, 1],
} as const;
```

**Regras de motion:**
1. Nunca anime mais que 2 propriedades simultâneas.
2. Nunca anime `box-shadow` direto — use pseudo-elemento.
3. `prefers-reduced-motion` desliga tudo exceto opacity.

---

## 3. Componentes (inventário V1)

**Esqueleto:** shadcn/ui + Radix primitives. **Superfície:** 100% reestilizada. Nenhum componente vai pro produto com aparência "shadcn default".

### 3.1 Primitivos

`Button`, `IconButton`, `Input`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `Radio`, `Switch`, `Slider`, `Tabs`, `Tooltip`, `Popover`, `Dialog`, `Sheet`, `DropdownMenu`, `ContextMenu`, `Toast`, `Badge`, `Avatar`, `Separator`, `Skeleton`, `Progress`, `Kbd`.

**Button variants:** `primary` (accent), `secondary` (surface-2), `ghost` (transparent), `outline` (border-default), `danger`, `link`.
**Button sizes:** `xs` (24h), `sm` (28h), `md` (32h), `lg` (40h). Default `md`.

### 3.2 Compostos de produto

| Componente | Descrição |
|---|---|
| **`AppShell`** | Sidebar colapsável 240/64px, topbar com breadcrumb + command palette + user menu + theme toggle + tenant switcher. |
| **`CommandPalette` (⌘K)** | Navegação global, ações contextuais, busca de leads/campanhas/páginas. Groups: Navegar, Criar, Ações, Leads (top 5 por relevância). |
| **`DataTable`** | Virtualizada (TanStack Virtual), sticky header, colunas resizable, filtros inline, seleção multi, bulk actions bar que sobe do rodapé, empty state ilustrado. |
| **`LeadDrawer`** | Right sheet 480px com timeline, tags, canais, ações rápidas (disparar, tagear, merge, exportar). |
| **`AudienceBuilder`** | Builder visual de query (`includeTags`, `excludeTags`, `filters`) com contador de audiência em tempo real (debounce 300ms, RSC endpoint). |
| **`MessageComposer`** | Split 50/50: editor à esquerda, preview fiel do WhatsApp à direita (bolha verde, timestamp, mídia). Autocomplete de variáveis com `@`. Contador por template WABA. Validação de template `APPROVED` inline. |
| **`CampaignWizard`** | 4 steps verticais numerados (Canal → Conteúdo → Audiência → Revisão & Disparo). Progresso persistente. Step final mostra dry-run com contagem final pós-dedupe. |
| **`LandingBuilder`** | Canvas central + biblioteca de blocos à esquerda + inspector à direita. Drag-and-drop com dnd-kit. Preview responsivo (mobile/tablet/desktop) no topo. |
| **`Stat`** | Card de métrica com valor grande (tabular-nums), delta vs período anterior, sparkline 30d opcional. |
| **`EmptyState`** | Ilustração SVG autoral (nunca stock), headline editorial, 1 ação primária, 1 secundária (link pra docs). |
| **`StatusPill`** | Dot + label. Estados: queued, running, completed, failed, scheduled. Dot pulsa em `running`. |
| **`Toast` / `Sonner`** | Canto inferior-direito, stack máximo 3, swipe-to-dismiss. |

### 3.3 Referência de implementação — Button

```tsx
// packages/ui/src/button.tsx

import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from './utils';

const button = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap',
    'font-medium tracking-[-0.005em] select-none',
    'transition-[background,color,border-color,transform] duration-150',
    'ease-[cubic-bezier(0.22,1,0.36,1)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:scale-[0.985]',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] active:bg-[var(--accent-press)]',
        secondary:
          'bg-[var(--surface-2)] text-[var(--text-primary)] hover:bg-[var(--surface-3)] border border-[var(--border-subtle)]',
        ghost:
          'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]',
        outline:
          'border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--surface-2)]',
        danger:
          'bg-[var(--danger)] text-white hover:brightness-110 active:brightness-95',
        link: 'text-[var(--info)] hover:underline underline-offset-4',
      },
      size: {
        xs: 'h-6 px-2 text-[11px] rounded-[var(--radius-sm)]',
        sm: 'h-7 px-2.5 text-xs rounded-[var(--radius-sm)]',
        md: 'h-8 px-3 text-sm rounded-[var(--radius-md)]',
        lg: 'h-10 px-4 text-sm rounded-[var(--radius-md)]',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof button> & { asChild?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp ref={ref} className={cn(button({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = 'Button';
```

---

## 4. Layout & Navegação

| Elemento | Spec |
|---|---|
| **Sidebar** | 240px expandida / 64px collapsed. Agrupamentos: Operação (Leads, Campanhas, Landing, Agenda), Integrações, Configurações. Ícones Lucide outlined 18px. |
| **Topbar** | 48px: breadcrumb à esquerda, `⌘K` placeholder central 320px, ações à direita (notificações, theme, tenant, avatar). |
| **Conteúdo** | max-width 1440px, padding lateral `--space-8`. Listas/tabelas vão até edge quando densas. |
| **Breakpoints** | 640, 768, 1024, 1280, 1536. Mobile é suporte, não foco — operadores usam desktop. |

---

## 5. Acessibilidade

- WCAG 2.2 AA mínimo, AAA onde viável (contraste ≥ 7:1 em texto primário).
- Focus ring sempre visível, nunca removido sem substituto. Cor `--accent-ring`.
- Todos os diálogos com focus trap + `Escape` + retorno de foco (via Radix).
- Navegação por teclado 100% (incl. DataTable, AudienceBuilder, LandingBuilder).
- `prefers-reduced-motion`: desliga transforms, mantém opacity.
- Ícones sempre com `aria-label` quando sem texto adjacente.
- Cor nunca é único portador de informação (dot + label sempre).

---

## 6. Assets Autorais

- **Ilustrações** para empty states: SVG vetorial minimal, 1–2 tons do tema (accent + surface-3). Estilo: linhas finas, geometria limpa, nada cartunesco. 8 ilustrações para V1.
- **Favicon + logo Hub**: a definir no kickoff (decisão em aberto no PRD).
- **OG images** automáticas via `@vercel/og` com template editorial.

---

## 7. Estrutura do Package `@hub/ui`

```
packages/ui/
├── src/
│   ├── tokens/
│   │   ├── color.css          # Variáveis OKLCH dark/light
│   │   ├── typography.css     # Font stacks, escala, tracking
│   │   ├── layout.css         # Spacing, radius, shadows
│   │   ├── motion.ts          # Duration, easing (TS export)
│   │   └── index.css          # @import de todos os tokens
│   ├── primitives/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── badge.tsx
│   │   ├── dialog.tsx
│   │   ├── sheet.tsx
│   │   ├── tooltip.tsx
│   │   ├── skeleton.tsx
│   │   ├── kbd.tsx
│   │   └── ...
│   ├── composites/
│   │   ├── app-shell.tsx
│   │   ├── command-palette.tsx
│   │   ├── data-table/
│   │   ├── lead-drawer.tsx
│   │   ├── audience-builder/
│   │   ├── message-composer/
│   │   ├── campaign-wizard/
│   │   ├── landing-builder/
│   │   ├── stat.tsx
│   │   ├── empty-state.tsx
│   │   ├── status-pill.tsx
│   │   └── toast.tsx
│   ├── utils.ts               # cn(), token helpers
│   └── index.ts               # barrel export
├── package.json
└── tsconfig.json
```

---

## 8. Entregáveis

1. Pacote `@hub/ui` no monorepo, importável por `apps/web`.
2. Storybook com todos os componentes + estados + dark/light.
3. Tokens como CSS vars + exportados como TS const (`@hub/ui/tokens`).
4. Documentação MDX em `/docs/design` com: princípios, tokens, do's & don'ts, padrões (drawer vs dialog vs sheet etc).
5. Lint de design: regra custom que proíbe cores hex/rgb direto e força uso de tokens.

---

## 9. Definition of Done

- [ ] Todo componente com story em 4 estados (default, hover, focus, disabled) e em light+dark.
- [ ] Contraste WCAG AA validado por teste automatizado (axe-core).
- [ ] Zero `className` com cor hex em app — apenas tokens.
- [ ] Bundle do `@hub/ui` ≤ 40kb gzipped.
- [ ] Storybook publicado em Chromatic para review visual.

---

## 10. Command Palette Blueprint

- **Objetivo**: acesso global a navegação, criação rápida e ações operacionais sem depender do mouse.
- **Trigger**: `Ctrl/Cmd + K` em qualquer rota autenticada.
- **Estrutura**: input sticky no topo, grupos com heading, resultados virtualizados após 40 itens e rail lateral opcional para preview.
- **Estados**: idle, buscando, resultado vazio, sem permissão, erro transitório e ação em progresso.
- **Interações**: `ArrowUp/Down`, `Enter`, `Tab` para preview, `Esc` para fechar, `Ctrl/Cmd + Enter` para abrir em nova aba quando aplicável.
- **Acessibilidade**: `role="dialog"` + `aria-modal`, lista com `role="listbox"`, item ativo anunciado via `aria-activedescendant`.
- **Tom visual**: painel quase preto com blur translúcido, títulos em medium, atalhos alinhados à direita em `kbd` discreto.

## 11. Data Table Blueprint

- **Objetivo**: listar leads, campanhas e integrações com alta densidade sem perder legibilidade.
- **Layout**: header sticky, coluna primária sempre travada, zebra sutil via surface delta e toolbar acima com filtros, busca e bulk actions.
- **Estados obrigatórios**: loading skeleton, vazio com ilustração, erro inline, seleção parcial, seleção total e linha em atualização.
- **Interações**: sort multi-coluna com `Shift`, resize com handle de 8px, keyboard row navigation, `Space` para seleção, `Enter` para abrir drawer.
- **Densidade**: altura padrão 40px por linha; modo compacto 32px só em desktop analytics.
- **Acessibilidade**: foco nunca pode se perder durante scroll horizontal; toda ação em header precisa de target mínimo de 36px.
- **Feedback**: bulk action destructive exige confirmação contextual; filtros ativos aparecem como chips editáveis acima da grade.

## 12. Audience Builder Blueprint

- **Objetivo**: compor segmentos sem linguagem técnica nem JSON exposto ao operador.
- **Modelo mental**: grupos `AND`/`OR` renderizados como blocos empilhados, cada regra com campo, operador, valor e badge de validade.
- **Estados**: grupo vazio, regra incompleta, regra inválida, preview calculando, preview pronto, segmentação grande com aviso de custo.
- **Interações**: drag-and-drop só para reordenar grupos inteiros; regras individuais usam comandos explícitos de mover.
- **Preview**: painel lateral mostra estimativa de leads, amostra de 5 registros e última atualização do cache.
- **Acessibilidade**: cada grupo precisa de legenda textual completa, não apenas cor ou indentação.
- **Guardrails**: operadores incompatíveis ficam desabilitados; exclusões amplas pedem confirmação com impacto estimado.

## 13. Message Composer Blueprint

- **Objetivo**: criar mensagens WABA e grupos com contexto de canal, variáveis e limites operacionais.
- **Estrutura**: editor principal, rail direito com preview por canal e rail inferior com validações e bloqueios.
- **Estados**: draft limpo, com variáveis pendentes, template inválido, throttle warning, bloqueio por janela expirada e preview sem mídia.
- **Interações**: inserção de variável via slash command, fallback text obrigatório para mídia, contador persistente de caracteres e placeholders.
- **Preview**: WABA replica bolha Meta; grupo replica card do provedor conectado. Nunca usar preview genérico.
- **Acessibilidade**: comandos de formatação e inserção devem ser totalmente operáveis por teclado; contador anunciado só quando muda de faixa crítica.
- **Guardrails**: bloqueios de compliance aparecem antes do submit e persistem mesmo após blur do campo.

## 14. Landing Builder Blueprint

- **Objetivo**: editar landing pages com blocos opinados, sem virar page builder genérico.
- **Blocos V1**: hero, prova social, vídeo, FAQ, oferta, formulário, countdown e CTA final.
- **Estrutura**: canvas central, outline lateral esquerda e painel de propriedades à direita com autosave visível.
- **Estados**: draft salvo, salvando, conflito remoto, bloco inválido, preview mobile, preview desktop e página publicada.
- **Interações**: reorder por drag handle, duplicar bloco, preset swap com diff visual e undo local de 1 nível.
- **Acessibilidade**: qualquer edição no canvas precisa de alternativa equivalente no painel lateral; foco volta para o bloco após salvar.
- **Guardrails**: não permitir combinação de mais de um hero acima da dobra nem CTA sem destino configurado.
