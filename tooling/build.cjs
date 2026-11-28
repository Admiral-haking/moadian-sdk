const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
fs.rmSync('dist', {recursive: true, force: true});
const tsc = require.resolve('typescript/bin/tsc');
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.json'], {stdio: 'inherit'});
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.json', '--module', 'CommonJS', '--moduleResolution', 'Node', '--outDir', 'dist/cjs'], {stdio: 'inherit'});
fs.writeFileSync('dist/cjs/package.json', JSON.stringify({type: 'commonjs'}) + '\n');
