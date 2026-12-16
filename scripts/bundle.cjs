const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Ship markup and its code together. The proxy can cache a missing new asset
// independently of the page, and strips version parameters from URLs.
const toc = fs.readFileSync('addon/FrostLedger/FrostLedger.toc','utf8');
const version = toc.match(/^## Version: (\d+\.\d+\.\d+)\s*$/m)[1];
const destination = process.argv[2];
if (!destination) throw Error('Provide the build directory');
for (const page of ['index.html', 'arcane/index.html']) {
  const sources = [];
  const html = fs.readFileSync(path.join('website', page), 'utf8')
    .replace(/<script defer src="\/([\w./-]+\.js)(?:\?[^"]*)?"><\/script>/g, (_, file) => {
      const source = fs.readFileSync(path.join('website', file), 'utf8');
      sources.push(file === 'journal.js' ? source.replace(/const latestAddon='[0-9.]+';/, "const latestAddon='"+version+"';") : source);
      return '';
    });
  const code = sources.join('\n;\n');
  if (!code.includes('initLanguage()') || !code.includes('initCompanion()') ||
      /<\/script/i.test(code) || html.includes('<script defer') || !html.includes('</body>')) {
    throw Error('Unexpected guide markup in ' + page);
  }
  new vm.Script(code, {filename:page});
  const out = path.join(destination, page);
  fs.mkdirSync(path.dirname(out), {recursive:true});
  fs.writeFileSync(out, html.replace('</body>', () => '<script>\n' + code + '\n</script>\n</body>'));
}
