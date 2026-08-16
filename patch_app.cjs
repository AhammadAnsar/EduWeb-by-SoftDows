const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// The messed up line is probably between "// Admin Routes Checking" and "  // Admin Login Page"
code = code.replace(/\/\/ Only block the entire screen.*?if \(currentPath === '\/admin\/login'/s, `// Public & Admin Loading Block
  if (instLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-500 font-mono">Loading / লোড হচ্ছে...</p>
      </div>
    );
  }

  if (isAdminRoute && authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-6 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-300 font-mono">Verifying Access...</p>
      </div>
    );
  }

  // Admin Login Page
  if (currentPath === '/admin/login'`);

fs.writeFileSync('src/App.tsx', code);
