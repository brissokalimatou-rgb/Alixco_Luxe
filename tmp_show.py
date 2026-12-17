from pathlib import Path, PurePosixPath
import re, json
t = Path('tmp_products_arr.txt').read_text(encoding='utf-8')
# extract categories and articles in a rough but usable way by splitting on category objects
# We'll just print each article block containing our targets
keywords = ['collier', 'agenda', 'gourmette', 'gourde', 'bracelet-corde', 'bracelet corde', 'corde']
# find article objects
for m in re.finditer(r'\{id:"[^"]+",nom:"[^"]+"', t):
    # get a window
    start = m.start()
    # find end of this object (next },{ or }])
    # crude: scan forward for 'description:"' then closing }
    # better: count braces
    depth=0
    end=start
    for i in range(start, min(len(t), start+800)):
        if t[i]=='{': depth+=1
        elif t[i]=='}':
            depth-=1
            if depth==0:
                end=i+1
                break
    block=t[start:end]
    low=block.lower()
    if any(k in low for k in keywords) or 'gourde' in low or 'collier' in low or 'agenda' in low or 'gourmette' in low or 'corde' in low:
        print('===BLOCK===')
        print(block)
