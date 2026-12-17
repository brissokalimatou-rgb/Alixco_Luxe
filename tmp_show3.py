from pathlib import Path
import re
s = Path('dist/assets/index-CL_vcTp2.js').read_text(encoding='utf-8', errors='ignore')
start = s.find('[{id:"gourdes",nom:"Gourdes"')
i = start
depth = 0
end = start
while i < len(s):
    ch = s[i]
    if ch == '[':
        depth += 1
    elif ch == ']':
        depth -= 1
        if depth == 0:
            end = i + 1
            break
    i += 1
arr = s[start:end]
Path('tmp_products_arr.txt').write_text(arr, encoding='utf-8')

# Print categories and their article ids/names/prices/images
# crude parse by regex over objects
def extract_objects(text):
    res=[]
    for m in re.finditer(r'\{id:"[^"]+"', text):
        st=m.start(); depth2=0; en=st
        for j in range(st, min(len(text), st+2000)):
            if text[j]=='{': depth2+=1
            elif text[j]=='}':
                depth2-=1
                if depth2==0:
                    en=j+1; break
        res.append(text[st:en])
    return res

# top-level categories
cat_re = re.finditer(r'\{id:"([^"]+)",nom:"([^"]+)",articles:\[', arr)
cats = list(cat_re)
for idx,c in enumerate(cats):
    cstart=c.start()
    cend = cats[idx+1].start() if idx+1 < len(cats) else len(arr)
    chunk = arr[cstart:cend]
    print('===CAT===', c.group(1), '||', c.group(2))
    # articles
    for m in re.finditer(r'\{id:"([^"]+)",nom:"([^"]+)",image:"([^"]+)",prixBase:([^,]+),materiau:"([^"]+)",description:"((?:[^"\\]|\\.)*)"\}', chunk):
        print('ART|', m.group(1), '|', m.group(2), '|', m.group(3), '|', m.group(4), '|', m.group(5))
