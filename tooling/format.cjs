const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const check = process.argv.includes('--check');
let failed = false;
const printer = ts.createPrinter({newLine: ts.NewLineKind.LineFeed, removeComments: false});
function visit(dir) { for (const entry of fs.readdirSync(dir, {withFileTypes: true})) { const p = path.join(dir, entry.name); if(entry.isDirectory()) visit(p); else if(p.endsWith('.ts')) { const before=fs.readFileSync(p,'utf8'); const sf=ts.createSourceFile(p,before,ts.ScriptTarget.ES2022,true); let after=printer.printFile(sf); for(let n=0;n<4;n++){const next=printer.printFile(ts.createSourceFile(p,after,ts.ScriptTarget.ES2022,true));if(next===after)break;after=next;} if(before!==after) { if(check) {process.stderr.write(p+' needs formatting\n'); failed=true;} else fs.writeFileSync(p,after); } } } }
visit('src');
for(const p of ['package.json','tsconfig.json','.eslintrc.json','.prettierrc']) { const before=fs.readFileSync(p,'utf8'); const after=JSON.stringify(JSON.parse(before),null,2)+'\n'; if(before!==after) {if(check) failed=true; else fs.writeFileSync(p,after);} }
if(failed) process.exitCode=1;
