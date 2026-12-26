#!/bin/bash
# Revisa la sintaxis de los .js antes de que Claude termine: aquí no hay build que atrape errores.
cd "$CLAUDE_PROJECT_DIR" || exit 0
for f in *.js; do node --check "$f" 1>&2 || exit 2; done
