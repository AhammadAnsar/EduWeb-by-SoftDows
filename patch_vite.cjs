const fs = require('fs');
let code = fs.readFileSync('vite.config.ts', 'utf8');

if (!code.includes('manualChunks')) {
    code = code.replace(/server:\s*\{/, `build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
            'vendor-icons': ['lucide-react'],
            'vendor-ui': ['framer-motion', 'clsx', 'tailwind-merge']
          }
        }
      }
    },
    server: {`);
    fs.writeFileSync('vite.config.ts', code);
}
