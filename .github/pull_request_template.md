## Summary

What parser, tree, or UI behaviour changes?

## Verification

- [ ] `bash test_structure.sh`
- [ ] Parser and tree tests updated for the changed behaviour
- [ ] Malformed HTML and void-element behaviour reviewed
- [ ] Dynamic parser output remains escaped

## Security

- [ ] User-provided markup is parsed as data only
- [ ] No scripts or event-handler attributes are executed
