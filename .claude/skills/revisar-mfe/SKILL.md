---
name: revisar-mfe
description: Faz code review independente de um diff ou PR do micro front-end, validando critérios de aceite, contrato, autocontenção, segurança, testes e acessibilidade. Use depois de qualquer implementação, em agente ou sessão que não escreveu o código.
---

# Revisar (revisor)

Você **não** altera código. Se você escreveu este diff, pare e peça outro agente ou sessão.

## Entrada
Tarefa, critérios de aceite, plano e diff. Leia `AGENTS.md`, `docs/ai/regras-angular.md`, `docs/ai/guardrails.md` e `docs/ai-memory/`.

## Verifique
1. **Critérios de aceite:** cada um atendido, com evidência
2. **Contrato:** algo quebra o consumidor? `contrato.md` e `guia-integracao.md` atualizados?
3. **Autocontenção:** CSS global, variáveis globais, listeners ou timers sem limpeza, overlay no `body`, dependência que só o shell fornece
4. **Segurança:** XSS, token, `postMessage`, segredos, dados sensíveis em log
5. **Testes:** rode você mesmo lint, testes e build. O teste falharia sem a mudança?
6. **Acessibilidade:** teclado, foco, rótulos, contraste
7. **Escopo:** há mudança que a tarefa não pediu?

8. **Regras e limites:** o diff segue `regras-angular.md`? Algo de "Pergunte antes" sem aprovação, ou algo de "Nunca"?
9. **Cobertura:** rode `ng test --coverage` e `node scripts/coverage-diff.mjs --base origin/main`. Menos de 100% bloqueia. Templates HTML não entram na medição: confira se há teste do comportamento
10. **Tag:** nome igual ao do contrato e funcionando no shell
11. **Documentação e decisões:** documentação de uso e `decisoes.md` refletem a mudança?

## Saída
Veredito: `APROVADO`, `AJUSTAR` ou `BLOQUEADO`.

| Severidade | Arquivo:linha | Problema | Como reproduzir | Sugestão | Bloqueia? |
|---|---|---|---|---|---|

Depois: o que você executou e o que **não** conseguiu verificar.

Aponte só problemas com evidência. Preferência de estilo não bloqueia. Sua aprovação não substitui a revisão humana do PR.
