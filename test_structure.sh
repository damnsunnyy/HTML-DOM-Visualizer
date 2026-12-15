#!/usr/bin/env bash
set -euo pipefail

required_files=(
  "index.html"
  "style.css"
  "js/parser.js"
  "js/tree.js"
  "js/app.js"
  "README.md"
  "tests/parser.test.cjs"
)

for file in "${required_files[@]}"; do
  if [[ ! -s "$file" ]]; then
    echo "Missing or empty required file: $file" >&2
    exit 1
  fi
done

node --check js/parser.js
node --check js/tree.js
node --check js/app.js
node --test tests/parser.test.cjs

echo "HTML DOM Visualizer structure, syntax, and parser tests passed."
