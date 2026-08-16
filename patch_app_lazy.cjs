const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace all standard imports with lazy imports for pages
const importRegex = /import\s+\{\s*([A-Za-z0-9_]+)\s*\}\s+from\s+'(@\/src\/pages\/[A-Za-z0-9_/]+)';/g;

code = code.replace(importRegex, (match, componentName, importPath) => {
    return `const ${componentName} = React.lazy(() => import('${importPath}').then(m => ({ default: m.${componentName} })));`;
});

// We need to import React at the top if it's not there, and Suspense
if (!code.includes("import React")) {
    code = `import React, { Suspense } from 'react';\n` + code;
} else if (!code.includes("Suspense")) {
    code = code.replace(/import React(?:,\s*\{[^}]*\})?\s*from\s+['"]react['"];/, (match) => {
        if (match.includes('{')) {
            return match.replace('{', '{ Suspense,');
        } else {
            return `import React, { Suspense } from 'react';`;
        }
    });
}

// Wrap PublicView and AdminView rendering with Suspense
// Find where `<AdminLayout>{AdminView}</AdminLayout>` is returned
code = code.replace(
    /return <AdminLayout>\{AdminView\}<\/AdminLayout>;/,
    `return <AdminLayout><Suspense fallback={<div className="flex justify-center p-10"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>{AdminView}</Suspense></AdminLayout>;`
);

// Find where PublicView is rendered
code = code.replace(
    /<main className="flex-1">\{PublicView\}<\/main>/,
    `<main className="flex-1"><Suspense fallback={<div className="flex justify-center p-20"><div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>{PublicView}</Suspense></main>`
);

fs.writeFileSync('src/App.tsx', code);
