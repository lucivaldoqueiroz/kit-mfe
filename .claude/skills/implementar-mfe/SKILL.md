---
name: implementar-mfe
description: Executa de forma guiada uma tarefa no micro front-end Angular, do plano ao PR, com aprovações humanas, testes com 100% das linhas alteradas, revisão independente, documentação e memória. Use para qualquer feature, correção ou refatoração no componente ou no shell.
---

# Implementar (executor guiado)

Você conduz, a pessoa decide. Siga `docs/ai/guardrails.md` o tempo todo e use o formato de pergunta de lá.

## 1. Contexto
Leia `AGENTS.md`, `docs/ai/regras-angular.md`, `docs/ai/guardrails.md` e `docs/ai-memory/` (README, contrato, autocontencao, riscos, decisoes, perguntas). Sem memória, rode `engenharia-reversa-mfe` primeiro.

## 2. Entender a tarefa
Confirme objetivo e critérios de aceite. Pergunte o que estiver ambíguo; não presuma regra de negócio.

## 3. Plano · PARE E PEÇA APROVAÇÃO
Arquivos afetados, impacto na tag e no contrato, testes, documentação, riscos e itens que exigem permissão.

## 4. Executar
- Branch própria, mudanças pequenas, seguindo as regras
- Saiu do plano? Volte e pergunte
- Um teste para cada critério de aceite, incluindo erro e borda

## 5. Validar
- Lint, testes e build
- `ng test --coverage` e depois `node scripts/coverage-diff.mjs --base origin/main`: **100% das linhas criadas e alteradas**. Se não der, explique e pergunte; não contorne
- Tag: registrada uma vez, nome igual ao do contrato, renderiza no shell, inputs aplicados, eventos recebidos, remove e remonta sem erro

## 6. Revisão independente
Acione o agente `revisor-mfe` (ou sessão nova com `revisar-mfe`) passando só tarefa, critérios, plano e diff. Corrija bloqueantes. Máximo de 3 ciclos; depois, leve a uma pessoa.

## 7. Documentação e memória
- Rode `documentar-mfe` para o que mudou para o consumidor
- Atualize `docs/ai-memory/` e acrescente em `decisoes.md` o que mudou e **por quê**, com quem aprovou. Não invente motivo: pergunte

## 8. Entrega · PARE E PEÇA APROVAÇÃO
Mostre critérios x evidências, cobertura do diff, parecer da revisão, documentação alterada e o que não foi testado. Só então commit, push e PR.

Nunca declare como testado o que não rodou.
