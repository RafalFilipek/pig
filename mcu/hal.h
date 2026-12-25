// Everything the pig needs from the outside world. Port this file's functions and you have a pig.
#pragma once
#include <stdbool.h>
#include <stdint.h>

// Bit 0 back, 1 near nose, 2 on nose, 3 bottle, 4 collar button, 5 leg motor stalled, 6 TRY-ME,
// 7 face in view, 8-11 word (1 Dendi, 2 dance, 3 come, 4 jump, 5 somersault,
// 6 funny face, 7 eat,
// 8 wake up, 9 go to sleep, 15 a word it does not know),
// 12-15 the same wishes made by a finger, for example in an app. A word is reported once, for one tick.
// Recognizers run on their own core or task; this only collects their latest answer.
uint32_t hal_read(void);
void hal_legs(int8_t percent);      // H-bridge; negative is backwards, 0 must brake at once
void hal_snout(uint8_t percent);
void hal_clip(uint8_t clip);        // start a sound now, cutting the last; codes are in body.blood
void hal_ears(bool on);             // microphone wanted
void hal_eyes(bool on);             // camera wanted
void hal_light(bool on);            // collar light: waiting for a command
void hal_power_off(void);           // motors, speaker and camera off until the collar button or a low-power
                                    // ear that knows "Dendi" and "wstawaj"; keeps the pig's memory
void hal_wait_tick(void);           // returns every 10 ms and feeds the watchdog
