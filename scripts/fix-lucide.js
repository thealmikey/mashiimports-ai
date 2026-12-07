const fs = require('fs');
const p = 'node_modules/lucide-react/package.json';
let d = JSON.parse(fs.readFileSync(p, 'utf8'));
const c = './dist/cjs/lucide-react.js';
d.exports['.'].import = c;
d.exports['.'].module = c;
d.exports['./icons'].import = c;
d.exports['./icons'].module = c;
fs.writeFileSync(p, JSON.stringify(d, null, 2));
