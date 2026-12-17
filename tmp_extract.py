from pathlib import Path
s = Path('dist/assets/index-CL_vcTp2.js').read_text(encoding='utf-8', errors='ignore')
start = s.find('[{id:"gourdes",nom:"Gourdes"')
if start == -1:
    # fallback: find first occurrence of id:"gourdes"
    idx = s.find('id:"gourdes",nom:"Gourdes"')
    start = s.rfind('[', 0, idx)
i = start
depth = 0
end = None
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
text = s[start:end]
Path('tmp_products_arr.txt').write_text(text, encoding='utf-8')
print(start, end, len(text))
