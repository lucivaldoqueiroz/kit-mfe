# Prompt: revisão antes de entregar o MFE

Cole numa **sessão nova** do Devin, na raiz do projeto.

```text
Objetivo: revisar o MFE (web component Angular) antes
de entregar ao time que vai consumi-lo.

Use a skill revisar-mfe, as regras de
docs/ai/regras-angular.md, os limites de
docs/ai/guardrails.md e o subagente revisor-mfe
(.agents/agents/revisor-mfe.md).
Se algum não for encontrado, me avise antes de seguir.

Escopo: o projeto inteiro, não só o último diff.
Onde a skill falar em diff ou PR, considere o projeto.
NÃO altere o código. Só analise e reporte.

Verifique:
1. Contrato: entradas e eventos de saída, comparando
   código, documentação e app shell
2. Integração: o componente carrega, funciona e não
   afeta CSS ou objetos globais do consumidor
3. Fluxos: sucesso, erro, vazio, loading, clique
   duplo e entradas ausentes ou inválidas
4. Segurança: dados sensíveis em logs, eventos ou
   analytics; segredos no código; mocks em produção
5. Regras do time e acessibilidade
6. Rode build de produção, lint e testes com cobertura
7. Documentação: o consumidor consegue integrar
   só com ela?

Para cada achado: severidade (bloqueante, importante
ou melhoria), arquivo e linha, evidência, impacto
e correção sugerida.

Não presuma. Separe o que você confirmou do que não
conseguiu verificar. Na dúvida, pergunte.

Termine com: "Pronto para entregar?" (sim, não ou
com ressalvas) e a lista do que corrigir primeiro.
```

## Depois do relatório

1. Peça para corrigir **primeiro os bloqueantes**.
2. Rode a revisão de novo.
3. Teste você mesmo os principais fluxos no app shell.
