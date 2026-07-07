const fs = require('fs');
const files = [
  'src/app/admin/enquiries/page.tsx',
  'src/app/admin/layout.tsx',
  'src/app/admin/page.tsx',
  'src/app/api/properties/[id]/beds/route.ts',
  'src/app/favorites/page.tsx',
  'src/app/owner/page.tsx'
];
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  if (content.includes("export const dynamic = 'force-dynamic'\\n")) {
    content = content.replace("export const dynamic = 'force-dynamic'\\n", "export const dynamic = 'force-dynamic'\\n");
    fs.writeFileSync(f, content);
  }
});
console.log('Fixed files');
