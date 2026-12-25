#include "pig_core.h"
#include "pig.h"
#include <string.h>

void hal_panic(void);  // motors off, then reset

// The core's whole address space: one 64 KB WebAssembly page. It never grows and never uses a heap.
static uint8_t ram[65536] __attribute__((aligned(8)));
static wasm_rt_funcref_t table[1];
static w2c_pig core;
static u32 pig;
uint32_t wasm_rt_call_stack_depth;

bool wasm_rt_is_initialized(void) { return true; }
void wasm_rt_trap(wasm_rt_trap_t code) { (void)code; hal_panic(); for (;;) {} }
void wasm_rt_allocate_memory(wasm_rt_memory_t* m, uint64_t pages, uint64_t max, bool is64) {
  if (pages > 1) hal_panic();
  m->data = ram; m->pages = 1; m->max_pages = max; m->size = sizeof ram; m->is64 = is64;
}
uint64_t wasm_rt_grow_memory(wasm_rt_memory_t* m, uint64_t n) { (void)m; (void)n; return (uint64_t)-1; }
void wasm_rt_free_memory(wasm_rt_memory_t* m) { (void)m; }
void wasm_rt_allocate_funcref_table(wasm_rt_funcref_table_t* t, uint32_t n, uint32_t max) { t->data = table; t->size = n; t->max_size = max; }
void wasm_rt_free_funcref_table(wasm_rt_funcref_table_t* t) { (void)t; }

void pig_boot(void) {
  memset(ram, 0, sizeof ram);
  wasm2c_pig_instantiate(&core);
  pig = sizeof ram - 256;  // the top of the page is free; the pig itself is under 128 bytes
}
uint32_t pig_step(uint32_t senses) { return w2c_pig_pig_tick(&core, pig, senses); }
