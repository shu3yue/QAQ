#!/bin/bash
set -u
cd /workspace/work
mkdir -p txt/methods pages/methods
B4="/workspace/.uploads/f87fff49-a625-4d1e-b1ff-c7cdc7909964_软件测试方法和技术(第4版) .pdf"
for ((p=440; p>=1; p--)); do
  out="txt/methods/$(printf '%04d' $p).txt"
  [ -s "$out" ] && continue
  pdftoppm -f $p -l $p -singlefile -r 200 -gray -png "$B4" "pages/methods/rev" 2>/dev/null
  if [ -f "pages/methods/rev.png" ]; then
    tesseract "pages/methods/rev.png" stdout -l chi_sim --psm 6 > "$out" 2>/dev/null
    rm -f "pages/methods/rev.png"
  else
    echo "" > "$out"
  fi
done
echo METHODS_REV_DONE
