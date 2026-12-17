# Limites da IA

## Pode fazer sem perguntar
Ler o código, rodar lint/test/build, criar branch local, escrever testes novos, editar o que está no plano aprovado, atualizar `docs/ai-memory/`.

## Pergunte antes
- Mudar tag do elemento, input, evento, payload ou método público
- Adicionar, atualizar ou remover dependência
- Alterar build, lint, teste, CI, `angular.json`, `tsconfig`, `package.json`
- Alterar autenticação, token, chamadas ao backend ou estilo global
- Apagar arquivo, mudar teste existente ou refatorar fora do escopo
- Commit, push ou abertura de PR

## Nunca
- Merge, publicação de versão, push na branch principal ou force push
- Baixar limite de cobertura, usar `ignore` de cobertura ou `.skip`
- Gravar segredo, token ou dado real de cliente
- Alterar este arquivo, as regras ou as permissões sem pedido do time

## Como perguntar
    Posso <ação>?
    Motivo: ...
    Impacto (inclusive no time consumidor): ...
    Opções: A) ...  B) ...
    Recomendo: ...

Uma pergunta por vez. Na dúvida, pergunte. Sem resposta, **pare** e registre em `docs/ai-memory/perguntas.md`. Silêncio não é aprovação.

## Do time (acrescentem)
- ...
