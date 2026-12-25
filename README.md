# pig

Sterownik świnki Dendi, interaktywnej zabawki, napisany w [Blood](https://github.com/anomalyco/blood). Najpierw oprogramowanie, potem płytka i silniki.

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
| `ear.blood` | słuch: uczenie się i rozpoznawanie słów |
| `pig.blood` | złożenie całości i funkcje eksportowane dla sprzętu |
| `mcu/hal.h` | dziewięć funkcji do napisania dla prawdziwej płytki |
| `eye.blood` | wzrok: czy widać twarz i gdzie |
| `shape.blood` | kształt Dendi jako wzór i zamknięta siatka trójkątów (gotowa podstawa pod druk 3D) |
| `web/` | symulator: `app.js` udaje sprzęt, `dendi3d.js` rysuje |

## Uruchomienie

```sh
blood test     # instrukcja obsługi jako testy + prawa sprawdzone w pkg/verify
blood run      # popołudnie ze świnką w terminalu
WASI=/ścieżka/wasi-sdk ./build.sh   # symulator, kod na Cortex-M33 i porównanie obu
```

`build.sh` potrzebuje Blood 0.0.22, wasi-sdk 25, `wabt`, `arm-none-eabi-gcc`, `qemu-system-arm` i Node.

## Blood na mikrokontrolerze

Blood nie kompiluje się bezpośrednio na mikrokontrolery. Droga jest taka: Blood → WebAssembly → C (`wasm2c`) → `arm-none-eabi-gcc`. Wynik to około 10 KB kodu, 64 KB RAM i 1100 instrukcji na krok. Sprawdzone na emulowanym Cortex-M33, nie na prawdziwym układzie.

## Słuch i wzrok

Rdzeń dostaje gotowy wynik: słowo (`Dendi`, `tańcz`, `chodź`) i to, czy widać twarz.

Słowa rozpoznaje `ear.blood`. Każde uczy się z trzech przykładów jednej osoby (miejsce na dwie: dorosły i dziecko) i porównuje kształt głosu (cechy mel-cepstralne i DTW), więc nie potrzebuje internetu, treningu ani modelu języka. Między słowami musi być krótka przerwa. Pamięć: 150 KB, cała w strukturze `Ear`. Na mikrokontrolerze jeszcze niesprawdzone.

`node web/ear-check.mjs out/pig.wasm` mierzy to na syntetycznych polskich głosach (potrzebne `espeak-ng` i `ffmpeg`). Twarz znajduje `eye.blood` metodą PICO na danych `data/facefinder` (licencja MIT w `data/facefinder.txt`). Na mikrokontrolerze jeszcze niesprawdzone.

- Najpierw imię, potem polecenie. Po „Dendi” świeci obroża i przez 5 s czeka na „tańcz” albo „chodź”. Bez polecenia po prostu się cieszy. Dzięki temu telewizor nie uruchomi nóżek.
- Rdzeń sam mówi, kiedy mikrofon i kamera są potrzebne. Mikrofon milczy, gdy gra muzyka, pracują nóżki albo Dendi się odzywa. Kamera działa 5 s po zabawie i podczas marudzenia.
- Radość jest jedna na wizytę. Ktoś musi zniknąć na 3 s, żeby przywitać go znowu, więc portret na ścianie jej nie zapętli.
- Śpiąca Dendi nie słucha i nie patrzy. Budzi ją przycisk, tak jak w instrukcji.

## Prawa

Mózg jest sprawdzony we wszystkich osiągalnych stanach i dla każdej kombinacji czujników, na skróconych czasach (`TINY`):

- zablokowane nóżki stają w następnym kroku (z usuwaniem drgań: 30 ms),
- nóżki ruszają się tylko w spacerze i tańcu,
- ze snu budzi tylko przycisk na obroży,
- głos uruchamia nóżki dopiero po imieniu, a przy wyłączonym mikrofonie słowa nic nie zmieniają,
- cokolwiek jest wciśnięte na stałe, świnka w końcu zasypia i oddaje baterię.

Trzy celowo zepsute wersje mózgu muszą te prawa złamać, inaczej test nie przechodzi.

## Decyzje tam, gdzie instrukcja milczy

- Nosek ma jeden czujnik, a trzy reakcje. „Przy nosku” to zbliżenie (wącha, po 3 s kicha), „dotykaj” to dotyk (po 2 s buziak). Potrzebna jest elektroda pojemnościowa z dwoma progami.
- Reaguje na początek dotyku, nie na jego trwanie.
- Po zablokowaniu nóżek trzeba klepnąć jeszcze raz.
- Przycisk na obroży śpiącą świnkę tylko budzi, a trybu nie zmienia.
- W trybie TRY ME wszystko trwa krócej, a budzi każdy dotyk.
