const fs = require('fs');
let code = fs.readFileSync('src/lib/services/defaultData.ts', 'utf8');

code = code.replace(/School Name/g, 'Institution');

fs.writeFileSync('src/lib/services/defaultData.ts', code);
