# Contributing

This project is an educational HTML tokenizer/parser and DOM-like tree visualizer. It intentionally implements a subset of browser HTML parsing and is not a replacement for the HTML5 parsing algorithm.

## Local checks

```bash
bash test_structure.sh
```

## Engineering guidelines

- Keep parser and tree utilities independent of browser DOM APIs.
- Preserve parent-child consistency and avoid circular references in JSON exports.
- Treat input HTML as untrusted text; escape every dynamic value before rendering it into the interface.
- Add regression tests for malformed markup, comments, void elements, and attributes.
- Do not execute parsed scripts or event-handler attributes.

## Pull requests

Describe the parser behaviour change, edge cases covered, and test output.
