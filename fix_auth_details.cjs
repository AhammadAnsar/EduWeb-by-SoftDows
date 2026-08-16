const fs = require('fs');
let code = fs.readFileSync('src/lib/auth/authService.ts', 'utf8');
code = code.replace(
    /resource: 'auth',\n\s*}\);/g,
    `resource: 'auth',\n      details: 'User logged out',\n    });`
);
fs.writeFileSync('src/lib/auth/authService.ts', code);
