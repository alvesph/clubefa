// Stable across the API and Next builds, including local uncommitted changes.
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const hash = createHash('sha256');
const ignored = new Set(['node_modules', '.next', 'dist', 'next-env.d.ts', 'build-id.json']);
function include(file) {
  const absolute = path.join(root, file);
  if (fs.statSync(absolute).isDirectory()) {
    for (const name of fs.readdirSync(absolute).sort()) {
      if (!ignored.has(name) && !name.startsWith('.') && !name.endsWith('.tsbuildinfo')) include(file+'/'+name);
    }
    return;
  }
  const contents = fs.readFileSync(absolute);
  hash.update(JSON.stringify([file,contents.length])).update(contents);
}
for (const file of ['apps','packages','scripts','package.json','package-lock.json','tsconfig.base.json','Dockerfile']) include(file);
const output = path.join(root,'packages/contracts/build-id.json');
const tmp = output+'.'+process.pid+'.tmp';
fs.writeFileSync(tmp,JSON.stringify(hash.digest('hex').slice(0,20)));
fs.renameSync(tmp,output);
