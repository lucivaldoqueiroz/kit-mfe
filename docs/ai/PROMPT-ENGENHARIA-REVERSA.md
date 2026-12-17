# Prompt: engenharia reversa do MFE

Cole no Devin, na raiz do projeto. Use na **primeira vez**, antes da revisão.

```text
Use a skill engenharia-reversa-mfe.

Escopo: o projeto inteiro do componente (código,
serviços, configs de build e ambiente e testes).
Descubra sozinho o que é componente e o que é shell.
O shell é só para teste manual: não audite nem
reporte problemas internos dele. Leia apenas o que
ele fornece ao componente (inputs, eventos, token,
CSS, fontes, providers, mocks, config), porque o
consumidor real terá que fornecer o mesmo.
Ignore node_modules, dist e coverage.

Não leia a documentação existente agora; baseie-se
no código.

Antes de analisar, liste o inventário do que vai ler.

Para economizar, NÃO use subagentes. Faça uma frente
por vez (A a E), grave o resultado em docs/ai-memory/
ao fim de cada uma e faça você mesmo a contraprova
dos riscos críticos e altos.

Não altere código. Se não achar a skill ou tiver
dúvida, me pergunte. No final, diga o que NÃO foi
lido ou verificado.
```

## Depois

Abra uma **sessão nova** e rode o [prompt de revisão](PROMPT-REVISAO-ENTREGA.md).

Se a sessão parar no meio, abra outra e peça para continuar a partir de `docs/ai-memory/`.
