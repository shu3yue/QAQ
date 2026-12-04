# -*- coding: utf-8 -*-
import zipfile, re, sys

def read_docx(path):
    with zipfile.ZipFile(path) as z:
        xml = z.read('word/document.xml').decode('utf-8')
    paras = re.findall(r'<w:p[ >].*?</w:p>', xml, re.S)
    out = []
    for p in paras:
        texts = re.findall(r'<w:t[^>]*>(.*?)</w:t>', p, re.S)
        line = ''.join(texts)
        line = (line.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
                    .replace('&quot;', '"').replace('&apos;', "'"))
        if line.strip():
            out.append(line)
    return '\n'.join(out)

if __name__ == '__main__':
    path = sys.argv[1]
    text = read_docx(path)
    # write to a utf-8 file to avoid console encoding issues
    out_path = sys.argv[2]
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(text)
    print('written to', out_path, 'chars=', len(text))
