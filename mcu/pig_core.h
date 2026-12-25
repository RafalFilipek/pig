// The Blood core, translated Blood -> WebAssembly -> C by build.sh.
#pragma once
#include <stdint.h>
void pig_boot(void);
uint32_t pig_step(uint32_t senses);
