import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeToHtml } from 'shiki';
import { createExtractor, extractItem } from './lib/props.mjs';
import { buildImports, parseUsage } from './lib/usage.mjs';
import { buildSnack } from './lib/snack.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const docs = path.join(here, '..');
const root = path.join(docs, '..', '..');
const built = path.join(root, 'public', 'r');

if (!fs.existsSync(path.join(built, 'button.json'))) {
  console.error('public/r is missing. Run `yarn registry:build` in the repo root first.');
  process.exit(1);
}

const registry = JSON.parse(fs.readFileSync(path.join(root, 'registry.json'), 'utf8'));
const dataDir = path.join(docs, 'public', 'data');
const genDir = path.join(docs, 'src', 'generated');
fs.rmSync(dataDir, { recursive: true, force: true });
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(genDir, { recursive: true });

const themes = { light: 'github-light', dark: 'github-dark' };
const highlight = (code, lang) => codeToHtml(code, { lang, themes, defaultColor: false });

const examplesDir = path.join(docs, 'examples');

function snackFor(item) {
  const file = path.join(examplesDir, `${item.name}.tsx`);
  if (!fs.existsSync(file)) return null;
  const example = fs.readFileSync(file, 'utf8');
  return { example, snack: buildSnack({ root, items: registry.items, name: item.name, example }) };
}

const usageDir = path.join(docs, 'usage');
const uiFiles = (item) => item.files.map((f) => path.join(root, f.path));
const extractor = createExtractor({
  root,
  files: registry.items.filter((i) => i.type === 'registry:ui').flatMap(uiFiles),
});
const missingUsage = [];

const extracted = new Map();
const owners = new Map();
for (const item of registry.items.filter((i) => i.type === 'registry:ui')) {
  const result = extractItem(extractor, uiFiles(item));
  extracted.set(item.name, result);
  for (const name of result.exports) owners.set(name, [...(owners.get(name) ?? []), item.name]);
}
const known = new Set([...extracted.values()].flatMap((r) => r.components));

async function usageFor(item) {
  const file = path.join(usageDir, `${item.name}.tsx`);
  if (!fs.existsSync(file)) {
    missingUsage.push(item.name);
    return null;
  }
  const jsx = fs.readFileSync(file, 'utf8').trim();
  const { root: rootName, composition } = parseUsage(jsx, `usage/${item.name}.tsx`, { known });
  const imp = buildImports(item.name, jsx, owners);
  return {
    import: { code: imp, html: await highlight(imp, 'tsx') },
    jsx: { code: jsx, html: await highlight(jsx, 'tsx') },
    composition,
    root: rootName,
  };
}

const index = [];
for (const item of registry.items) {
  const { files } = JSON.parse(fs.readFileSync(path.join(built, `${item.name}.json`), 'utf8'));
  const out = [];
  const toAliases = (c) => c.replaceAll("@/registry/marcn/ui/", "@/components/ui/").replaceAll("@/registry/marcn/lib/", "@/lib/");
  for (const f of files) {
    const lang = f.path.endsWith('.ts') ? 'ts' : 'tsx';
    out.push({
      path: f.target || f.path.replace(/^registry\/marcn\//, ''),
      code: toAliases(f.content),
      html: await highlight(toAliases(f.content), lang),
    });
  }
  const demo = snackFor(item);
  const example = demo && {
    code: demo.example,
    html: await highlight(demo.example, 'tsx'),
  };
  const isUi = item.type === 'registry:ui';
  const { api } = extracted.get(item.name) ?? { api: [] };
  const usage = isUi ? await usageFor(item) : null;
  fs.writeFileSync(
    path.join(dataDir, `${item.name}.json`),
    JSON.stringify({ files: out, example, snack: demo?.snack ?? null, usage, api }),
  );
  index.push({
    name: item.name,
    title: item.title || item.name,
    description: item.description || '',
    kind: item.type === 'registry:ui' ? 'components' : 'utilities',
    dependencies: item.dependencies || [],
    registryDependencies: item.registryDependencies || [],
  });
}

if (missingUsage.length) console.warn(`no usage snippet: ${missingUsage.join(', ')}`);
fs.writeFileSync(path.join(genDir, 'registry.json'), JSON.stringify(index, null, 2));
console.log(`generated ${index.length} items`);
