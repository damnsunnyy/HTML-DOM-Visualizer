# Security policy

Report vulnerabilities privately to **shubham.meghani.work@gmail.com**. Include reproduction steps and the affected input, but do not include unrelated private data.

The visualizer accepts arbitrary HTML text. It must parse the input as data only and never execute it. All parser-derived values rendered through `innerHTML` must be escaped. Prefer `textContent` and DOM node construction where possible.

Do not add `eval`, dynamic script insertion, or browser execution of user-supplied markup.
