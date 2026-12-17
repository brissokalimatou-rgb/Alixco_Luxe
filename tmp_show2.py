from pathlib import Path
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
# print each category name
import re
for m in re.finditer(r'\{id:"([^"]+)",nom:"([^"]+)",articles:\[', arr):
    print('CAT', m.group(1), '|', m.group(2))
# print target articles
targets = ['collier','agenda','gourmette','gourde','corde']
for m in re.finditer(r'\{id:"[^"]+",nom:"[^"]+"', arr):
    st=m.start(); depth2=0; en=st
    for j in range(st, min(len(arr), st+1500)):
        if arr[j]=='{': depth2+=1
        elif arr[j]=='}':
            depth2-=1
            if depth2==0:
                en=j+1; break
    block=arr[st:en]
    low=block.lower()
    if any(n in low for n in targets) and 'prixBase' in block:
        print('ART---')
        print(block)
