const fs = require('fs');
let code = fs.readFileSync('src/lib/services/defaultData.ts', 'utf8');

code = code.replace(/nameBangla: ''/, `nameBangla: 'আপনার শিক্ষা প্রতিষ্ঠান'`);
code = code.replace(/nameEnglish: ''/, `nameEnglish: 'Your Institution Name'`);
code = code.replace(/taglineBangla: ''/, `taglineBangla: 'একটি আদর্শ শিক্ষাপ্রতিষ্ঠান'`);
code = code.replace(/taglineEnglish: ''/, `taglineEnglish: 'An Ideal Educational Institution'`);

fs.writeFileSync('src/lib/services/defaultData.ts', code);
