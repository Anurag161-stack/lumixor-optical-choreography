/* Optional standalone build helper for the precompiled Tailwind utility sheet. */
const fs = require('node:fs');
const path = require('node:path');
const { compile } = require('tailwindcss');
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'assets', 'tailwind.input.css');
const output = path.join(root, 'assets', 'tailwind.css');
const moduleRequire = require('node:module').createRequire(path.join(root, 'package.json'));
(async () => {
  const compiler = await compile(fs.readFileSync(input, 'utf8'), {
    base: path.dirname(input),
    loadStylesheet: async (id, base) => {
      const resolved = id === 'tailwindcss'
        ? moduleRequire.resolve('tailwindcss/index.css')
        : path.resolve(base, id);
      return { path: resolved, base: path.dirname(resolved), content: fs.readFileSync(resolved, 'utf8') };
    },
    loadModule: async (id, base) => {
      const resolved = path.resolve(base, id);
      delete require.cache[resolved];
      return { path: resolved, base: path.dirname(resolved), module: require(resolved) };
    },
  });
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const js = fs.readdirSync(path.join(root, 'assets')).filter(name => name.endsWith('.js'))
    .map(name => fs.readFileSync(path.join(root, 'assets', name), 'utf8')).join('\n');
  const candidates = new Set();
  for (const source of [html, js]) {
    for (const match of source.matchAll(/(?:class|className)=["'`]([^"'`]+)["'`]/g)) {
      match[1].split(/\s+/).filter(Boolean).forEach(candidate => candidates.add(candidate));
    }
  }
  ["font-serif", "font-display", "font-body", "font-sans", "min-h-screen", "w-full", "grid", "flex", "items-center", "justify-between", "gap-4", "uppercase", "tracking-widest"].forEach(x => candidates.add(x));
  fs.writeFileSync(output, compiler.build([...candidates]));
  process.stdout.write(`Built ${output} with ${candidates.size} utility candidates.\n`);
})().catch(error => { console.error(error); process.exit(1); });
