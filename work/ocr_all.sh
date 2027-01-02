#!/bin/bash
set -u
cd /workspace/work
mkdir -p txt pages

run_book() {
  local pdf="$1"; local tag="$2"; local npages="$3"
  mkdir -p "txt/$tag" "pages/$tag"
  for ((p=1; p<=npages; p++)); do
    local out="txt/$tag/$(printf '%04d' $p).txt"
    [ -s "$out" ] && continue
    pdftoppm -f $p -l $p -singlefile -r 250 -gray -png "$pdf" "pages/$tag/p" 2>/dev/null
    if [ -f "pages/$tag/p.png" ]; then
      tesseract "pages/$tag/p.png" stdout -l chi_sim --psm 6 > "$out" 2>/dev/null
    else
      echo "" > "$out"
    fi
  done
  rm -f "pages/$tag/p.png"
}

B1="/workspace/.uploads/679b06a1-7bc9-4dbb-9641-aeea5ed7e040_软件测试的艺术(原书第3版) (软件工程技术丛书) (Myers, Glenford J. etc.) .pdf"
B2="/workspace/.uploads/8788c4de-f8df-4d35-9981-dd5014d4a144_软件测试（原书第2版）(Software Testing, 2nd Edition) ([美] Ron Patton) .pdf"
B3="/workspace/.uploads/8f801641-9772-42b8-89d6-3288d6857f5e_Google软件测试之道 像google一样进行软件测试.pdf"
B4="/workspace/.uploads/f87fff49-a625-4d1e-b1ff-c7cdc7909964_软件测试方法和技术(第4版) .pdf"

( run_book "$B1" art 390; run_book "$B2" patton 272 ) &
( run_book "$B3" google 286; run_book "$B4" methods 440 ) &
wait
echo "ALL_DONE"
