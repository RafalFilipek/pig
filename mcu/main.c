#include "hal.h"
#include "pig_core.h"

int main(void) {
  pig_boot();
  for (;;) {
    uint32_t a = pig_step(hal_read());
    hal_legs((int8_t)(a & 0xff));
    hal_snout((a >> 8) & 0xff);
    if ((a >> 16) & 0xff) hal_clip((a >> 16) & 0xff);
    if (a >> 24 & 1) hal_power_off();
    hal_wait_tick();
  }
}
