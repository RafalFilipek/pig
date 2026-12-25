# pig

Sterownik interaktywnej świnki, napisany w [Blood](https://github.com/anomalyco/blood). Najpierw oprogramowanie, potem płytka i silniki.

```
czujniki ──► Skin ──► Brain ──► Act ──► silniki, głośnik
 (bity)     drgania   nastrój   choreografia
```

Co 10 ms sprzęt woła jedną funkcję: `pig_tick(świnka, czujniki) -> rozkazy`. W środku nie ma zegara, sterty ani losowości, więc to samo wejście zawsze daje to samo wyjście.

| Plik | Co robi |
|---|---|
| `senses.blood` | bity z czujników, usuwanie drgań styków (30 ms) |
| `brain.blood` | nastroje i przejścia, czasy dla domu i sklepu (`HOME`, `SHOP`) |
| `body.blood` | ruch silników i dźwięki w każdym nastroju |
| `pig.blood` | złożenie całości i funkcje eksportowane dla sprzętu |
| `mcu/hal.h` | sześć funkcji do napisania dla prawdziwej płytki |
| `web/index.html` | symulator |

## Uruchomienie

```sh
blood test     # instrukcja obsługi jako testy + prawa sprawdzone w pkg/verify
blood run      # popołudnie ze świnką w terminalu
WASI=/ścieżka/wasi-sdk ./build.sh   # symulator, kod na Cortex-M33 i porównanie obu
```

`build.sh` potrzebuje Blood 0.0.22, wasi-sdk 25, `wabt`, `arm-none-eabi-gcc`, `qemu-system-arm` i Node.

## Blood na mikrokontrolerze

Blood nie kompiluje się bezpośrednio na mikrokontrolery. Droga jest taka: Blood → WebAssembly → C (`wasm2c`) → `arm-none-eabi-gcc`. Wynik to około 10 KB kodu, 64 KB RAM i 1100 instrukcji na krok. Sprawdzone na emulowanym Cortex-M33, nie na prawdziwym układzie.

## Prawa

Mózg jest sprawdzony we wszystkich osiągalnych stanach i dla każdej kombinacji czujników, na skróconych czasach (`TINY`):

- zablokowane nóżki stają w następnym kroku (z usuwaniem drgań: 30 ms),
- nóżki ruszają się tylko w spacerze i tańcu,
- ze snu budzi tylko przycisk na obroży,
- cokolwiek jest wciśnięte na stałe, świnka w końcu zasypia i oddaje baterię.

Dwie celowo zepsute wersje mózgu muszą te prawa złamać, inaczej test nie przechodzi.

## Decyzje tam, gdzie instrukcja milczy

- Nosek ma jeden czujnik, a trzy reakcje. „Przy nosku” to zbliżenie (wącha, po 3 s kicha), „dotykaj” to dotyk (po 2 s buziak). Potrzebna jest elektroda pojemnościowa z dwoma progami.
- Reaguje na początek dotyku, nie na jego trwanie.
- Po zablokowaniu nóżek trzeba klepnąć jeszcze raz.
- Przycisk na obroży śpiącą świnkę tylko budzi, a trybu nie zmienia.
- W trybie TRY ME wszystko trwa krócej, a budzi każdy dotyk.
