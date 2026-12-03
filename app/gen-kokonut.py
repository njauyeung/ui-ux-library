import re,glob,json,os,shutil,sys
SRC=sys.argv[1]; OUT=sys.argv[2]
os.makedirs(OUT+'/src/demos',exist_ok=True)
for d in ['components/kokonutui','components/ui','hooks']:
    shutil.copytree(f'{SRC}/{d}',f'{OUT}/src/{d}',dirs_exist_ok=True)
os.makedirs(OUT+'/src/lib',exist_ok=True); shutil.copy(f'{SRC}/lib/utils.ts',OUT+'/src/lib/utils.ts')
order=['ai','cards','inputs','buttons','texts','backgrounds','navigation','feedback','media']
items=[]
for cat in order:
    for f in sorted(glob.glob(f'{SRC}/content/docs/{cat}/*.mdx')):
        slug=os.path.basename(f)[:-4]
        if slug=='index': continue
        t=open(f).read()
        fm=re.match(r'---\n(.*?)\n---',t,re.S).group(1)
        title=re.search(r'^title:\s*(.*)$',fm,re.M).group(1).strip().strip('"')
        dm=re.search(r'^description:\s*(.*)$',fm,re.M); desc=dm.group(1).strip().strip('"') if dm else ''
        body=re.sub(r'```.*?```','',t[len(fm)+8:],flags=re.S)
        m=re.search(r'<Preview(?:Client)?(\s[^>]*)?>(.*?)</Preview(?:Client)?>',body,re.S)
        if not m: continue
        props=m.group(1) or ''; inner=m.group(2).strip()
        imps=[l for l in body.splitlines() if l.startswith('import ')]
        full='full: true' in fm or 'isBlock' in props or 'height=' in props
        code='\n'.join(imps)+f'\n\nexport default function Demo() {{\n  return (\n    <>\n{inner}\n    </>\n  );\n}}\n'
        open(f'{OUT}/src/demos/{slug}.tsx','w').write(code)
        items.append(dict(slug=slug,cat=cat,title=title,desc=desc,full=full,compact='compact' in props))
man='export const ITEMS = '+json.dumps(items,indent=0)+';\n\nexport const LOAD: Record<string, () => Promise<any>> = {\n'+''.join(f'  "{i["slug"]}": () => import("./demos/{i["slug"]}"),\n' for i in items)+'};\n'
open(OUT+'/src/manifest.ts','w').write(man)
print(len(items)); from collections import Counter; print(Counter(i['cat'] for i in items)); print(sum(i['full'] for i in items),'full')
