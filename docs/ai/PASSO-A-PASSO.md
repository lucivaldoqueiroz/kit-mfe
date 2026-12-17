# Passo a passo: instalar e usar o kit

## Visão geral

    INSTALAR (1 vez)  →  PREPARAR (1 vez)     →  DIA A DIA (cada tarefa)
    zip, permissões,     entender o projeto,      plano → código → revisão
    cobertura, CI        regras, documentação     → documentação → PR

## O que entra no repositório

    seu-projeto/
    ├── AGENTS.md                      ← criado na etapa 2.1
    ├── PROMPTS-MFE.md                 ← prompts prontos
    ├── .claude/
    │   ├── skills/
    │   │   ├── engenharia-reversa-mfe/   entender
    │   │   ├── implementar-mfe/          executar
    │   │   ├── revisar-mfe/              revisar
    │   │   └── documentar-mfe/           documentar para quem usa
    │   └── agents/revisor-mfe.md
    ├── .agents/agents/revisor-mfe.md  ← revisor no Devin
    ├── docs/
    │   ├── ai/
    │   │   ├── regras-angular.md      ← VOCÊS editam
    │   │   ├── guardrails.md          ← VOCÊS editam
    │   │   └── exemplos/              permissões
    │   └── ai-memory/                 ← memória (a IA mantém, vocês revisam)
    │       └── decisoes.md            o que mudou e por quê
    └── scripts/coverage-diff.mjs      ← trava de 100%

## 1. Instalar (uma pessoa, em um PR)

### 1.1 Criar a branch e copiar o kit (na raiz do projeto)
    git checkout -b chore/kit-ia
    git clone --depth 1 https://github.com/lucivaldoqueiroz/kit-mfe ../kit-mfe
    cp -rn ../kit-mfe/.claude ../kit-mfe/.agents ../kit-mfe/docs ../kit-mfe/scripts ../kit-mfe/PROMPTS-MFE.md .
`-n` não sobrescreve o que já existe (use Git Bash, Linux ou macOS). Depois confira com `git status`.

### 1.2 Permissões (a IA pergunta antes de agir)
- Devin: copie o conteúdo de `docs/ai/exemplos/devin-config.json` para `.devin/config.json`
- Claude Code: `claude-settings.json` para `.claude/settings.json`
- Se o arquivo já existir, junte as listas `ask` e `deny`

### 1.3 Cobertura
Projeto com Vitest (builder `@angular/build:unit-test`):

    npm i -D @vitest/coverage-v8

No `angular.json`, em `architect > test > options`:

    "coverageInclude": ["src/**/*.ts"],
    "coverageReporters": ["html", "lcov"]

Em biblioteca (`projects/...`), ajuste o caminho do `coverageInclude`.
Com Karma ou Jest, basta gerar um `lcov.info` em `coverage/` (o script foi testado só com Vitest).
Confira se `coverage/` está no `.gitignore`.

Teste:

    npx ng test --watch=false --coverage
    node scripts/coverage-diff.mjs --base origin/main

Saída esperada quando falta teste:

    Linhas alteradas cobertas: 2/4
    REPROVADO
    - src/app/calc.ts: linhas sem cobertura 3

### 1.4 CI do PR
Adicione os dois comandos acima ao pipeline. O checkout precisa do histórico completo
(no GitHub Actions, `fetch-depth: 0`). Se a branch principal não for `main`, troque o `--base`.

### 1.5 Proteger a branch principal
Exija CI aprovado e revisão de uma pessoa. **Esta é a trava que a IA não contorna por texto.**
As permissões da etapa 1.2 podem não valer no Devin na nuvem.

## 2. Preparar (uma vez, com o time junto)

| Ordem | O que pedir | O que revisar |
|---|---|---|
| 2.1 | Engenharia reversa | `contrato.md`, `riscos.md`, `perguntas.md` |
| 2.2 | Entrevista de regras e limites | `regras-angular.md`, `guardrails.md` |
| 2.3 | Auditoria da documentação | tabela correto / desatualizado / faltando |
| 2.4 | Tarefa piloto pequena | se perguntou, testou, revisou e registrou |

Os textos de cada pedido estão em `PROMPTS-MFE.md`.

## 3. Dia a dia

    Você: tarefa + critérios de aceite
      ↓
    IA: plano ──── ✋ você aprova
      ↓
    IA: código + testes + cobertura
      ↓
    Revisor: APROVADO / AJUSTAR / BLOQUEADO
      ↓
    IA: documentação + decisoes.md
      ↓
    IA: resumo ─── ✋ você aprova → PR → revisão humana → merge

Exemplo de pergunta que a IA deve fazer:

    Posso renomear o evento "concluido" para "cadastroConcluido"?
    Motivo: padronizar os nomes
    Impacto: quebra quem já escuta o evento antigo
    Opções: A) emitir os dois por uma versão  B) renomear direto
    Recomendo: A

## Deu certo se...
- [ ] A IA lê `AGENTS.md` e a memória antes de começar
- [ ] Ela para e pergunta antes de mudar o contrato
- [ ] O PR falha com linha nova sem teste
- [ ] O revisor é outro agente ou outra sessão
- [ ] `decisoes.md` e a documentação de uso mudam no mesmo PR

## Problemas comuns
| Sintoma | O que fazer |
|---|---|
| Skill não aparece | Confirme o commit em `.claude/skills/` e abra uma sessão nova |
| Revisor não aparece | Sessão nova com o prompt de revisão |
| `lcov.info não encontrado` | Faltou o reporter `lcov` ou rodar com `--coverage` |
| `ausente do relatório` | Arquivo sem teste ou fora do `coverageInclude` |
| `Branch base não encontrada` | `git fetch origin` ou informe `--base` |

## Limites
- 100% de linhas não prova que o teste é bom: o revisor confere isso
- Templates HTML não entram na medição do script
