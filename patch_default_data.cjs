const fs = require('fs');
let code = fs.readFileSync('src/lib/services/defaultData.ts', 'utf8');

// Replace the default institution settings name to be empty strings to prevent "Hydration Flicker" of fake data
code = code.replace(/nameBangla: 'School Name'/, `nameBangla: ''`);
code = code.replace(/nameEnglish: 'Sample Model High School & College'/, `nameEnglish: ''`);
code = code.replace(/taglineBangla: 'জ্ঞান, শৃঙ্খলা এবং নৈতিকতার প্রতীক'/, `taglineBangla: ''`);
code = code.replace(/taglineEnglish: 'Symbol of Knowledge, Discipline and Ethics'/, `taglineEnglish: ''`);
code = code.replace(/eiin: '123456'/, `eiin: ''`);
code = code.replace(/instituteCode: '4501'/, `instituteCode: ''`);
code = code.replace(/estdYear: 1985/, `estdYear: new Date().getFullYear()`);

fs.writeFileSync('src/lib/services/defaultData.ts', code);
