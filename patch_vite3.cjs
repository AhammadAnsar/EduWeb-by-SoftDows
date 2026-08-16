const fs = require('fs');
let code = fs.readFileSync('vite.config.ts', 'utf8');

code = code.replace(/,\s*'vendor-ui':\s*\['clsx',\s*'tailwind-merge'\]/g, '');

fs.writeFileSync('vite.config.ts', code);
