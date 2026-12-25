MEMORY { FLASH (rx) : ORIGIN = 0x10000000, LENGTH = 512K  RAM (rwx) : ORIGIN = 0x38000000, LENGTH = 256K }
ENTRY(reset)
SECTIONS {
  .text : { KEEP(*(.vectors)) *(.text*) *(.rodata*) *(.ARM.ex*) . = ALIGN(4); } > FLASH
  .init_array : { __init_array_start = .; KEEP(*(.init_array*)) __init_array_end = .; __fini_array_start = .; __fini_array_end = .; __preinit_array_start = .; __preinit_array_end = .; } > FLASH
  .data : { __data = .; *(.data*) . = ALIGN(4); __edata = .; } > RAM AT > FLASH
  __load = LOADADDR(.data);
  .bss (NOLOAD) : { __bss_start__ = .; *(.bss*) *(COMMON) . = ALIGN(8); __bss_end__ = .; end = .; } > RAM
  __stack = ORIGIN(RAM) + LENGTH(RAM);
}
