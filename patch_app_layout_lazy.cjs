const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace AdminLayout with lazy import
code = code.replace(
    /import\s+\{\s*AdminLayout\s*\}\s+from\s+'@\/src\/components\/admin\/AdminLayout';/g,
    `const AdminLayout = React.lazy(() => import('@/src/components/admin/AdminLayout').then(m => ({ default: m.AdminLayout })));`
);

// Replace PageRenderer with lazy import
code = code.replace(
    /import\s+\{\s*PageRenderer\s*\}\s+from\s+'@\/src\/components\/public\/PageRenderer';/g,
    `const PageRenderer = React.lazy(() => import('@/src/components/public/PageRenderer').then(m => ({ default: m.PageRenderer })));`
);

fs.writeFileSync('src/App.tsx', code);
