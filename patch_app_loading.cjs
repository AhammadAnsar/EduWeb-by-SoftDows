const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Remove the instLoading block
code = code.replace(/\s*\/\/\s*Public\s*&\s*Admin\s*Loading\s*Block\s*if\s*\(instLoading\)\s*\{\s*return\s*\(\s*<div[^>]*>[\s\S]*?<\/div>\s*\);\s*\}/, '');

fs.writeFileSync('src/App.tsx', code);
