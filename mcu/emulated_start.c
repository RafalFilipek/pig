#include <stdint.h>
#include <stdlib.h>
extern uint32_t __data, __edata, __load, __bss_start__, __bss_end__, __stack;
extern int main(void); extern void initialise_monitor_handles(void);
void reset(void) {
  for (uint32_t *s = &__load, *d = &__data; d < &__edata;) *d++ = *s++;
  for (uint32_t* d = &__bss_start__; d < &__bss_end__;) *d++ = 0;
  initialise_monitor_handles();
  exit(main());
}
void _init(void) {}
void _fini(void) {}
void fault(void) { exit(2); }
__attribute__((section(".vectors"), used)) void* vectors[] = {&__stack, reset, fault, fault, fault, fault, fault, fault};
