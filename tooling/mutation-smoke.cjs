const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const root = process.cwd();
const mutants = [
  {
    name: 'Table50 equality bound',
    file: 'src/controls/tables/body.ts',
    from: "actual.compare(header(invoice, 'tbill', 50)) >= 0",
    to: "actual.compare(header(invoice, 'tbill', 50)) > 0",
    test: 'tests/unit/independent-contract-audit.test.mjs',
  },
  {
    name: 'Table82 day conversion',
    file: 'src/controls/tables/stock-insurance.ts',
    from: 'announcementDay > Math.floor(issue / 86400000)',
    to: 'announcementDay > issue',
    test: 'tests/unit/tables-stock.test.mjs',
  },
  {
    name: 'JWS typ enforcement',
    file: 'src/protection/crypto.ts',
    from: "fields.typ !== 'jose'",
    to: 'false',
    test: 'tests/unit/independent-contract-audit.test.mjs',
  },
];

function copyFilter(source) {
  const relative = path.relative(root, source);
  return !relative.startsWith('.git') && !relative.startsWith('dist') && !relative.startsWith('docs')
    && !/^moadian-sdk-.*\.(tgz|zip)$/.test(relative);
}

let survived = 0;
for (const mutant of mutants) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'moadian-mutation-'));
  try {
    fs.cpSync(root, directory, {recursive: true, filter: copyFilter, verbatimSymlinks: true});
    const target = path.join(directory, mutant.file);
    const source = fs.readFileSync(target, 'utf8');
    if (!source.includes(mutant.from))
      throw new Error(`mutation anchor missing: ${mutant.name}`);
    fs.writeFileSync(target, source.replace(mutant.from, mutant.to));
    let killed = false;
    try {
      execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json'], {cwd: directory, stdio: 'ignore'});
      execFileSync(process.execPath, ['--test', mutant.test], {cwd: directory, stdio: 'ignore'});
    }
    catch {
      killed = true;
    }
    process.stdout.write(`${killed ? 'KILLED' : 'SURVIVED'} ${mutant.name}\n`);
    if (!killed)
      survived++;
  }
  finally {
    fs.rmSync(directory, {recursive: true, force: true});
  }
}
if (survived > 0)
  process.exitCode = 1;
