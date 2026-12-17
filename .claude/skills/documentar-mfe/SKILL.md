---
name: documentar-mfe
description: Faz engenharia reversa da documentação existente do micro front-end, compara com o código e propõe atualizações da documentação de uso para o time consumidor. Use depois de qualquer mudança no componente ou para auditar a documentação.
---

# Documentar para quem usa

Público: o time que **consome** o componente. Detalhe interno fica em `docs/ai-memory/`.

## 1. Inventariar
Ache a documentação atual (README, `docs/`, Docusaurus, Storybook, comentários públicos, CHANGELOG). Mantenha a estrutura, o tom e o formato existentes.

## 2. Comparar com o código
Use `docs/ai-memory/contrato.md` e confirme no código.

| Item | Status | Evidência (arquivo:linha) | Proposta |
|---|---|---|---|

Status: `Correto`, `Desatualizado`, `Faltando`, `Interno (não deveria estar aqui)`.

## 3. PARE E PEÇA APROVAÇÃO
Mostre a tabela. Não remova conteúdo sem confirmar.

## 4. Escrever
Cubra: instalação, tag e exemplo mínimo, inputs, eventos com payload, o que o consumidor precisa fornecer, estilos e temas, erros comuns, o que enviar no troubleshoot, versão e mudanças que quebram compatibilidade.

## 5. Conferir
Teste os exemplos no shell. Exemplo não executado vai marcado como não verificado. Sem segredos, URLs internas sensíveis ou dados reais.
