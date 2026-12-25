// Everything the pig needs from the outside world. Port this file's functions and you have a pig.
#pragma once
#include <stdint.h>

// Bit 0 back, 1 near nose, 2 on nose, 3 bottle, 4 collar button, 5 leg motor stalled, 6 TRY-ME.
uint32_t hal_read(void);
void hal_legs(int8_t percent);      // H-bridge; negative is backwards, 0 must brake at once
void hal_snout(uint8_t percent);
void hal_clip(uint8_t clip);        // start a sound now, cutting the last; codes are in body.blood
void hal_power_off(void);           // sleep until the collar button; the wake-up keeps the pig's memory
void hal_wait_tick(void);           // returns every 10 ms and feeds the watchdog
