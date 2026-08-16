const fs = require('fs');
let code = fs.readFileSync('vite.config.ts', 'utf8');

code = code.replace(/'vendor-ui': \['framer-motion', 'clsx', 'tailwind-merge'\]/, `'vendor-ui': ['clsx', 'tailwind-merge']`);

fs.writeFileSync('vite.config.ts', code);
