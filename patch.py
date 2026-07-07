import os

files = [
    'src/app/admin/enquiries/page.tsx',
    'src/app/admin/layout.tsx',
    'src/app/admin/page.tsx',
    'src/app/api/properties/[id]/beds/route.ts',
    'src/app/favorites/page.tsx',
    'src/app/owner/page.tsx'
]

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    if 'force-dynamic' not in content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write("export const dynamic = 'force-dynamic'\\n" + content)
