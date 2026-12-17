# Regras de Angular

## Regras do time (preencham aqui; valem mais que as de baixo)
- ...

## Base (boas práticas oficiais do Angular)
Aplique conforme a **versão do projeto** (veja `package.json`). Não migre código existente sem perguntar.
- TypeScript estrito; sem `any` (use `unknown`)
- Componentes standalone, pequenos, com uma responsabilidade
- `input()`, `output()`, `model()` em vez de decorators
- Estado com signals; derivado com `computed()`; atualize com `set`/`update`
- Templates com `@if`, `@for`, `@switch`; `class` e `style` em vez de `ngClass`/`ngStyle`
- `inject()` em vez de injeção por construtor
- Formulários novos: Signal Forms se a versão suportar; senão Reactive Forms
- Acessibilidade: WCAG AA e sem violações no AXE

## Web component
- A tag e o contrato são API pública: veja `docs/ai-memory/contrato.md`
- Nada de estilo global nem variável global
- Limpe listeners, timers e subscriptions ao destruir
- Todo input tem padrão seguro; toda saída tem payload tipado

Fonte: https://angular.dev/ai/develop-with-ai
