// Runs the pig on an emulated Cortex-M33 through 200000 ticks of random play.
// web/compare.mjs plays the same game on the WebAssembly build; the two sums must match.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include "pig_core.h"
#define REG(a) (*(volatile uint32_t*)(a))

void hal_panic(void) { puts("panic"); exit(1); }

int main(void) {
  pig_boot();
  uint32_t seed = 1, sum = 0, raw = 0, left = 0;
  REG(0xE000E014) = 0xffffff; REG(0xE000E018) = 0; REG(0xE000E010) = 5;  // SysTick, 20 MHz
  uint64_t spent = 0;
  for (int i = 0; i < 200000; i++) {
    if (left-- == 0) {
      seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5;
      raw = seed & 0xffbf; left = (seed >> 10) % 900;
    }
    uint32_t t = REG(0xE000E018);
    sum = (sum ^ pig_step(raw)) * 16777619u;
    spent += (t - REG(0xE000E018)) & 0xffffff;
  }
  printf("sum %08lx, about %lu instructions per tick\n", (unsigned long)sum, (unsigned long)(spent * 50 / 200000));
  exit(0);
}
