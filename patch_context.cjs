const fs = require('fs');
let code = fs.readFileSync('src/context/InstitutionContext.tsx', 'utf8');

// Change initial loading state to false
code = code.replace(/const \[isLoading, setIsLoading\] = useState<boolean>\(true\);/, `const [isLoading, setIsLoading] = useState<boolean>(false);`);

// Remove setIsLoading(true) inside refreshInstitutionData to make it silent background sync
code = code.replace(/setIsLoading\(true\);/g, `// Silent background sync`);

fs.writeFileSync('src/context/InstitutionContext.tsx', code);
