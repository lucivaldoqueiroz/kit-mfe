#!/usr/bin/env node
// Falha se alguma linha .ts criada ou alterada não estiver coberta.
// Uso (na raiz do projeto): node scripts/coverage-diff.mjs [--base origin/main] [--lcov coverage/.../lcov.info]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const arg = (nome, padrao) => {
  const i = process.argv.indexOf(nome);
  return i > -1 ? process.argv[i + 1] : padrao;
};
const git = (...a) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...a], { encoding: 'utf8', maxBuffer: 1 << 27 });
const sair = (msg) => { console.error(msg); process.exit(2); };

const acharLcov = (dir) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? acharLcov(join(dir, d.name)) : d.name === 'lcov.info' ? [join(dir, d.name)] : []);
};
const relatorios = arg('--lcov') ? [arg('--lcov')] : acharLcov('coverage');
if (!relatorios.length || !relatorios.every(existsSync)) sair('lcov.info não encontrado. Rode os testes com cobertura e o reporter lcov.');

const cobertura = new Map();
for (const rel of relatorios) {
  let linhas;
  for (const l of readFileSync(rel, 'utf8').split(/\r?\n/)) {
    if (l.startsWith('SF:')) {
      const f = resolve(l.slice(3));
      linhas = cobertura.get(f) ?? new Map();
      cobertura.set(f, linhas);
    } else if (l.startsWith('DA:')) {
      const [n, hits] = l.slice(3).split(',').map(Number);
      linhas.set(n, Math.max(hits, linhas.get(n) ?? 0));
    }
  }
}

let base;
try { base = git('merge-base', arg('--base', 'origin/main'), 'HEAD').trim(); }
catch { sair('Branch base não encontrada. Informe --base.'); }

const alterados = new Map();
let atual;
const diff = git('diff', '--unified=0', '--no-color', '--no-ext-diff', '--relative',
  '--src-prefix=a/', '--dst-prefix=b/', '--diff-filter=ACMR', base);
for (const l of diff.split('\n')) {
  if (l.startsWith('+++ b/')) { atual = l.slice(6).replace(/\t$/, ''); alterados.set(atual, []); continue; }
  const m = l.match(/^@@ .* \+(\d+)(?:,(\d+))? @@/);
  if (m && atual) for (let i = 0; i < Number(m[2] ?? 1); i++) alterados.get(atual).push(Number(m[1]) + i);
}
for (const f of git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean)) {
  alterados.set(f, readFileSync(f, 'utf8').split('\n').map((_, i) => i + 1));
}

const falhas = [];
const templates = [];
let total = 0, cobertas = 0;
const geradoEm = Math.min(...relatorios.map((r) => statSync(r).mtimeMs));
for (const [arquivo, numeros] of alterados) {
  if (!/(^|\/)src\//.test(arquivo) || !numeros.length) continue;
  if (arquivo.endsWith('.html')) { templates.push(arquivo); continue; }
  if (!arquivo.endsWith('.ts') || /\.(spec|test|d)\.ts$/.test(arquivo)) continue;
  if (statSync(arquivo).mtimeMs > geradoEm) falhas.push(`${arquivo}: alterado depois do relatório; rode os testes de novo`);
  const fonte = readFileSync(arquivo, 'utf8').split('\n');
  for (const n of numeros) {
    if (/(istanbul|v8|c8) ignore/.test(fonte[n - 1] ?? '')) falhas.push(`${arquivo}:${n}: comentário para ignorar cobertura`);
  }
  const linhas = cobertura.get(resolve(arquivo));
  if (!linhas) { falhas.push(`${arquivo}: ausente do relatório (sem teste ou fora do coverageInclude)`); continue; }
  const medidas = numeros.filter((n) => linhas.has(n));
  const descobertas = medidas.filter((n) => linhas.get(n) === 0);
  total += medidas.length;
  cobertas += medidas.length - descobertas.length;
  if (descobertas.length) falhas.push(`${arquivo}: linhas sem cobertura ${descobertas.join(', ')}`);
}

console.log(`Linhas alteradas cobertas: ${cobertas}/${total}`);
if (templates.length) console.log(`Templates não medidos (conferir testes de comportamento): ${templates.join(', ')}`);
if (falhas.length) { console.error(`\nREPROVADO\n- ${falhas.join('\n- ')}`); process.exit(1); }
console.log('APROVADO');
