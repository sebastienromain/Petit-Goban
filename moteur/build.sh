#!/bin/sh
# Compile goban.c en WebAssembly : une version rapide (relaxed SIMD) et une version SIMD classique.
cd "$(dirname "$0")"; O="--target=wasm32 -O3 -ffast-math -fno-builtin-memset -fno-builtin-memcpy -fvisibility=hidden -nostdlib -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=2097152 -Wl,--export-dynamic"
clang $O -msimd128 -mrelaxed-simd goban.c -o rapide.wasm && clang $O -msimd128 goban.c -o simple.wasm && ls -l *.wasm
