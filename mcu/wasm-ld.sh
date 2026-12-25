#!/bin/sh
# Blood reserves a 1 MB stack for WebAssembly; the pig needs a few hundred bytes and gets 8 KB.
exec "$WASI/bin/wasm-ld" "$@" -z stack-size=8192
