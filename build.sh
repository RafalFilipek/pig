#!/bin/sh
# Builds the pig for the browser and for a microcontroller, and checks that both behave the same.
# Needs Blood 0.0.22, wasi-sdk (WASI=/path/to/wasi-sdk), wabt, arm-none-eabi-gcc, qemu-system-arm and Node.
set -eu
cd "$(dirname "$0")"
: "${WASI:?set WASI to your wasi-sdk folder}"
export WASI
mkdir -p out
BLOOD_CPU=-mno-simd128 BLOOD_CC="$WASI/bin/clang" BLOOD_WASM_LD="$PWD/mcu/wasm-ld.sh" \
  blood build pig --target wasm32-unknown-unknown --emit cdylib -o out/pig.wasm
wasm2c out/pig.wasm -n pig -o out/pig.c
CC="arm-none-eabi-gcc -mcpu=cortex-m33 -mthumb -Os -fno-short-enums -Wl,--no-enum-size-warning -ffunction-sections -fdata-sections -D_Thread_local= -D__thread= -Iout -Imcu -idirafter /usr/include"
$CC -c out/pig.c -o out/pig.o
$CC -c mcu/pig_core.c -o out/pig_core.o
$CC -c mcu/main.c -o out/main.o
$CC mcu/emulated_start.c mcu/emulated.c out/pig.o out/pig_core.o -T mcu/emulated.ld -nostartfiles --specs=rdimon.specs -Wl,--gc-sections -o out/pig.elf
arm-none-eabi-size out/pig.o out/pig_core.o
arm=$(qemu-system-arm -M mps2-an505 -cpu cortex-m33 -icount shift=0 -nographic -semihosting -kernel out/pig.elf | tr -d '\r')
web=$(node web/compare.mjs out/pig.wasm)
echo "Cortex-M33: $arm"
echo "browser:    $web"
case "$arm" in "$web"*) echo "same pig" ;; *) echo "DIFFERENT PIGS"; exit 1 ;; esac
node -e 'const fs=require("fs"),b=f=>fs.readFileSync(f).toString("base64");fs.writeFileSync("out/core.js","window.DENDI="+JSON.stringify({wasm:b("out/pig.wasm"),trees:b("data/facefinder")})+";\n")'
cp -r web/index.html web/app.js web/dendi3d.js web/hand out/
echo "simulator:  out/index.html"
