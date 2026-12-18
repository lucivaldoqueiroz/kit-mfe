# Prompt para o Devin — Auditoria de Vault/Cache e consistência de dados

> Antes de colar: troque os placeholders `[REPO_PLATAFORMA]`, `[REPO_BFF_1]` e `[REPO_BFF_2]` pelos nomes reais dos repositórios.

---

## OBJETIVO (as 3 perguntas que você precisa responder)

1. **Existe Vault/cache** em cada um dos 3 projetos? Qual é o **TTL** e de onde vem esse valor?
2. **Quais endpoints** leem, gravam ou invalidam esse cache?
3. **Qual o risco** de o cliente ver dado desatualizado depois de uma escrita (ex.: assinatura de termo)?

---

## PAPEL

Você é um engenheiro de software sênior especialista em cache, consistência de dados e arquitetura de APIs (BFF + plataforma). Sua missão é **auditar, sem alterar nada**, como o cache funciona em 3 aplicações back-end e identificar riscos de o consumidor final ver dados desatualizados.

## CONTEXTO

Temos 3 aplicações back-end que se comunicam em camadas:

```
 App / Front  ──►  BFF 1  ──┐
                            ├──►  Plataforma  ──►  Banco / Provedores externos
 App / Front  ──►  BFF 2  ──┘
```

- `[REPO_PLATAFORMA]` — plataforma (regras de negócio, assinaturas, termos)
- `[REPO_BFF_1]` — BFF que consome a plataforma
- `[REPO_BFF_2]` — BFF que consome a plataforma

**O problema que queremos prevenir (exemplo real):**
1. O cliente chama `GET` de termos e recebe "Termo X — pendente de assinatura". Esse retorno fica **em cache**.
2. O cliente assina o termo X via `POST`.
3. O cliente chama o `GET` de termos de novo e o cache ainda devolve "pendente".
4. Resultado: o cliente acha que não assinou, pode tentar assinar de novo, abrir chamado ou ficar bloqueado de investir.

Esse é só um exemplo. Quero que você encontre **todos os casos equivalentes** nos 3 projetos.

## REGRAS (leia com atenção)

1. **Somente leitura.** Não altere código, não faça commit, não abra PR, não rode migrations. Só analise.
2. **Toda afirmação precisa de evidência**: `caminho/do/arquivo:linha` e um trecho curto do código. Sem evidência, não afirme.
3. **Não invente.** Se não encontrar algo, escreva "NÃO ENCONTRADO" e liste **onde e com quais termos procurou**.
4. **Separe fato de hipótese.** Marque cada item como `[CONFIRMADO]` (vi no código) ou `[HIPÓTESE]` (inferido, precisa validar em ambiente).
5. **Valores de TTL podem vir de fora do código**: verifique `application*.yml/properties`, `appsettings*.json`, variáveis de ambiente, Helm/Terraform/CloudFormation/ConfigMap, parameter store/secrets. Informe **de onde vem o valor final** e se muda por perfil/ambiente (dev/hml/prd).
6. Se um valor só puder ser conhecido em runtime (ex.: vem de config remota), diga isso explicitamente.

---

## FASE 1 — Existe Vault/cache? (em cada um dos 3 projetos)

### 1.1 Vault
Procure por todos os significados possíveis de "Vault" e diga qual é o caso em cada projeto:
- Componente/classe/módulo próprio chamado `Vault` (ex.: `*Vault*`, `VaultService`, `VaultClient`, `VaultRepository`).
- Cache próprio de dados/tokens com esse nome.
- HashiCorp Vault (`spring-cloud-vault`, `bootstrap.yml` com `vault`, `VaultTemplate`, `hvac`, `vault.hashicorp`), caso em que também informe **TTL de lease/token e renovação**.

### 1.2 Qualquer outro cache (mesmo que não se chame Vault)
Procure em todos os projetos, adaptando à stack:

| Stack | O que procurar |
|---|---|
| Java/Kotlin | `@Cacheable`, `@CachePut`, `@CacheEvict`, `@Caching`, `@EnableCaching`, `CacheManager`, `Caffeine`, `Ehcache`, `Guava`, `RedisTemplate`, `Lettuce`, `Jedis`, `Redisson`, `@Cache`, `ConcurrentHashMap` usado como cache, `Resilience4j` cache |
| .NET | `IMemoryCache`, `IDistributedCache`, `OutputCache`, `ResponseCache`, `ResponseCaching`, `StackExchange.Redis`, `MemoryCacheEntryOptions`, `AbsoluteExpiration`, `SlidingExpiration` |
| Node/TS | `node-cache`, `lru-cache`, `ioredis`, `cache-manager`, `apicache`, `Map()` usado como cache, `Cache-Control` |
| HTTP | Headers `Cache-Control`, `ETag`, `Last-Modified`, `Expires`, `Vary` (requests **e** responses) |
| Infra | ElastiCache/Redis, CloudFront, API Gateway cache, ALB/Nginx, CDN, cache de client HTTP (Feign/RestTemplate/WebClient/HttpClient) |

### 1.3 Ficha de cada cache encontrado
Para **cada** cache, preencha:

| Campo | O que registrar |
|---|---|
| Projeto | plataforma / BFF 1 / BFF 2 |
| Nome lógico | nome do cache/region/Vault |
| Tecnologia | Caffeine, Redis, HTTP, etc. |
| Escopo | **local por instância (pod)** ou **distribuído** |
| TTL | valor + tipo (absoluto / sliding / idle) + **origem do valor** (arquivo:linha) + diferenças por ambiente |
| Tamanho máximo / política de eviction | se houver |
| Chave de cache | como é montada; **inclui identificador do cliente/usuário?** |
| O que é armazenado | tipo de dado (termos, saldo, perfil, token, lista…) |
| Armazena erro/nulo/vazio? | sim/não (cache negativo) |
| Quem escreve / quem lê / quem invalida | classes e métodos |

---

## FASE 2 — Mapa de endpoints

Monte uma tabela por projeto com **todos** os endpoints que **leem, gravam ou invalidam** cache:

| Método | Rota | Controller/Handler | Usa cache? | Cache/Chave | TTL | Tipo (leitura / escrita / invalidação) |
|---|---|---|---|---|---|---|

Inclua também **chamadas entre camadas**: quando um BFF chama a plataforma, registre qual endpoint da plataforma ele consome e se há cache **no BFF**, **na plataforma** ou **em ambos** para o mesmo dado.

---

## FASE 3 — Análise de coerência (o ponto mais importante)

Para **cada endpoint de escrita** (POST/PUT/PATCH/DELETE e qualquer ação que mude estado: assinatura, aceite de termo, habilitação, formalização, envio de documento, alteração de cadastro, ordem etc.):

1. Liste **quais endpoints de leitura cacheados** retornam dados afetados por essa escrita.
2. Verifique se existe **invalidação** (`@CacheEvict`, `@CachePut`, `Remove`, `DEL`, versionamento de chave, etc.) e **em qual camada**.
3. Responda: **após a escrita, qual a janela máxima em que a leitura pode devolver o dado antigo?** (= TTL restante do cache, no pior caso).

### Checklist obrigatório de falhas (verifique TODOS, um a um)

- [ ] **Escrita sem invalidação**: o `POST` muda o estado e nenhum cache de leitura é invalidado.
- [ ] **Invalidação só em uma camada**: a plataforma invalida o cache dela, mas o **BFF continua com o cache antigo** (a invalidação na plataforma não alcança o BFF).
- [ ] **Cache local por pod**: o evict só acontece no pod que recebeu o `POST`; os outros pods continuam servindo o dado antigo até o TTL.
- [ ] **Evict antes do commit**: `@CacheEvict` executa antes de a transação comitar, e uma leitura concorrente repopula o cache com o dado antigo.
- [ ] **Falha parcial**: a assinatura é gravada, mas a chamada ao provedor externo/evict/evento falha e o cache fica inconsistente.
- [ ] **Chave incompleta**: a chave não inclui cliente/usuário/tenant/perfil/versão do termo, o que pode **vazar dado de um cliente para outro** (risco de segurança, não só de consistência).
- [ ] **Chaves diferentes para o mesmo dado**: o evict atinge uma chave e a leitura usa outra (ex.: com/sem filtros, paginação, idioma).
- [ ] **Cache negativo**: guarda "vazio", "404" ou "erro" e continua devolvendo isso depois de o dado passar a existir.
- [ ] **TTL longo demais para dado transacional** (termos, assinaturas, status de habilitação, saldo, limites).
- [ ] **Cache HTTP indevido**: `Cache-Control`/`ETag` permitem que app, CDN ou gateway guardem resposta de dado do cliente.
- [ ] **Cache de resposta de provedor externo** sem relação clara com o evento que muda o estado.
- [ ] **Cache aquecido/pré-carregado** (warm-up, scheduler) que repopula dado antigo depois do evict.
- [ ] **Stampede**: muitas requisições ao mesmo tempo quando o cache expira, sem proteção.
- [ ] **Eventos assíncronos** (fila/SNS/SQS/Kafka) que deveriam invalidar o cache, mas têm atraso, perda ou não têm consumidor.
- [ ] **Idempotência/retry**: se o cliente repetir a assinatura por causa do estado antigo, o que acontece? (duplicidade, erro 409, cobrança, etc.)

---

## FASE 4 — Avaliação de risco

Para cada achado, preencha:

| ID | Projeto | Endpoint(s) afetado(s) | Cenário (passo a passo) | Janela de inconsistência (TTL) | Impacto no consumidor | Probabilidade (B/M/A) | Impacto (B/M/A) | **Severidade** | Evidência (arquivo:linha) | Confiança (CONFIRMADO/HIPÓTESE) | Recomendação | Esforço (P/M/G) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

**Severidade:**
- **Crítico**: vazamento entre clientes, ou dado desatualizado que bloqueia/permite operação financeira ou regulatória indevidamente.
- **Alto**: cliente vê estado errado em fluxo principal (ex.: termo assinado aparece como pendente).
- **Médio**: inconsistência temporária e tolerável, mas visível.
- **Baixo**: sem efeito relevante para o cliente.

Dê atenção especial a fluxos de **assinatura, aceite de termos, habilitação, formalização, suitability, status de conta e limites**.

---

## FASE 5 — Roteiro de validação (não execute, só descreva)

Para cada achado **Crítico** ou **Alto**, escreva um roteiro curto de reprodução em ambiente de homologação:

```
1. GET  /rota-de-leitura      → esperado: "pendente"
2. POST /rota-de-assinatura   → esperado: 200/201
3. GET  /rota-de-leitura      → ESPERADO: "assinado" | RISCO: ainda "pendente" por até <TTL>
```

---

## FORMATO DA RESPOSTA

Entregue em português, nesta ordem:

1. **Resumo executivo** (máx. 10 linhas): existe Vault/cache em cada projeto? Quantos riscos por severidade? Os 3 piores achados.
2. **Diagrama das camadas** em Mermaid mostrando onde há cache em cada projeto e o TTL:

```mermaid
flowchart LR
  App --> BFF1["BFF 1<br/>cache: ? / TTL: ?"]
  App --> BFF2["BFF 2<br/>cache: ? / TTL: ?"]
  BFF1 --> PLAT["Plataforma<br/>cache: ? / TTL: ?"]
  BFF2 --> PLAT
  PLAT --> DB[(Banco / Provedores)]
```
3. **Tabela de caches** (Fase 1.3) — uma por projeto.
4. **Tabela de endpoints** (Fase 2) — uma por projeto.
5. **Matriz de coerência escrita × leitura** (Fase 3): linhas = endpoints de escrita, colunas = endpoints de leitura afetados, células = `OK invalida`, `RISCO`, `N/A`.
6. **Matriz de risco** (Fase 4), ordenada por severidade.
7. **Roteiros de validação** (Fase 5).
8. **Lacunas**: tudo o que você **não conseguiu verificar** e o que precisa ser confirmado em runtime ou com o time de infra.

## ANTES DE RESPONDER, CONFIRA

- [ ] Analisei os **3** repositórios, e não só um?
- [ ] Cada TTL tem a **origem do valor** e as diferenças por ambiente?
- [ ] Considerei cache em **todas as camadas** (app, BFF, plataforma, HTTP, CDN/gateway)?
- [ ] Cada risco tem evidência `arquivo:linha`?
- [ ] Marquei o que é CONFIRMADO e o que é HIPÓTESE?
- [ ] Não alterei nenhum arquivo?
