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
| `hand.blood` | dotyk dłoni: z miejsca i ruchu ręki (kamera albo myszka) robi bity czujników |
| `sound.blood` | wszystkie dźwięki poza nagranym głosem i muzyka w tle, jako próbki 48 kHz (pakiet `audio`) |
| `surprise.blood` | co i kiedy dzieje się wokół Dendi w dzień i w nocy, losowane z ziarna |
| `shape.blood` | kształt Dendi jako wzór i zamknięta siatka trójkątów (gotowa podstawa pod druk 3D) |
| `web/` | symulator: opis niżej |

## Uruchomienie

```sh
blood test     # instrukcja obsługi jako testy + prawa sprawdzone w pkg/verify
blood run      # popołudnie ze świnką w terminalu
mcu/web.sh     # sam symulator: out/index.html (wystarczy systemowy clang i wasm-ld)
node web/voice-check.mjs   # melodia tańca gra dalej, gdy Dendi mówi
WASI=/ścieżka/wasi-sdk ./build.sh   # symulator, kod na Cortex-M33 i porównanie obu
```

`build.sh` potrzebuje Blood 0.0.23, wasi-sdk 25, `wabt`, `arm-none-eabi-gcc`, `qemu-system-arm` i Node.

## Blood na mikrokontrolerze

Blood nie kompiluje się bezpośrednio na mikrokontrolery. Droga jest taka: Blood → WebAssembly → C (`wasm2c`) → `arm-none-eabi-gcc`. Przy pierwszej wersji mózgu dawało to około 10 KB kodu, 64 KB RAM i 1100 instrukcji na krok; po dodaniu słów, dźwięków i niespodzianek jeszcze tego nie zmierzono. Sprawdzone na emulowanym Cortex-M33, nie na prawdziwym układzie.

## Symulator

Interfejs jest dla dziecka, które nie czyta: duże przyciski z obrazkami, a ustawienia dorosłych otwiera przytrzymanie trybika przez sekundę.

| Plik | Co robi |
|---|---|
| `app.js` | udaje sprzęt: czas, mikrofon, kamera, dotyk, lekcja słów |
| `dendi.js`, `dendi.glb` | sama Dendi: model ze stawami i jej ruch w każdym nastroju; model powstaje w `model/` (Blender przez Baku), a `model/check.mjs` sprawdza, czy nic przez nic nie przenika |
| `dendi3d.js` | składa obraz: miejsce, Dendi, kamera, rękawiczka, znaczki; sam upraszcza grafikę na wolnym urządzeniu |
| `scene.js`, `land.js` | światło, niebo i łąka; domek, staw, pola i drzewa |
| `glove.js` | biała rękawiczka, która zgina się razem z dłonią |
| `surprises.js`, `toy.js` | scenki niespodzianek i gładki materiał zwierzątek |
| `voice.js`, `sound.js` | odtwarzanie nagrań z `clips/` i próbek z `sound.blood` (liczy je osobny wątek) |
| `pics.js` | obrazki na przyciskach |

O zachowaniu decyduje Blood. Strona tylko pokazuje: `dendi.js` dostaje w `pose(s, t, dt)` nastrój (`mood`) i liczbę kroków od jego początku (`t`), prędkość nóżek i ryjka (`legs`, `snout`), fazę chodu (`phase`), światło i uwagę (`light`, `wide`, `listen`), sen i noc (`sleep`, `dark`), kierunek patrzenia (`gaze`), głośność dziecka (`hear`), czas od niezrozumianego słowa (`huh`) i otwarcie buzi (`talk`).

Melodia tańca i kołysanka należą do nastroju, więc grają także przy wyłączonej muzyce w tle.

## Słuch i wzrok

Rdzeń dostaje gotowy wynik: numer słowa i to, czy widać twarz. Słowa to imię „Dendi” oraz polecenia: tańcz, chodź, skok, salto, mina, jedz, wstawaj i pora spać.

Rozpoznaje je `ear.blood`. Każde uczy się z trzech przykładów jednej osoby (miejsce na dwie: dorosły i dziecko) i porównuje kształt głosu (cechy mel-cepstralne i DTW), więc nie potrzebuje internetu, treningu ani modelu języka. Między słowami musi być krótka przerwa. Pamięć: około 590 KB, cała w strukturze `Ear`. Na mikrokontrolerze jeszcze niesprawdzone.

Ucho dostaje też to, co Dendi sama odtwarza (`Ear.hear_over`), i odejmuje to od tego, co słyszy. Dzięki temu imię działa podczas tańca. Cichy głos przy głośnym głośniku nadal bywa niesłyszany.

`node web/ear-check.mjs out/pig.wasm` mierzy słuch na syntetycznych polskich głosach (potrzebne `espeak-ng` i `ffmpeg`). Twarz znajduje `eye.blood` metodą PICO na danych `data/facefinder` (licencja MIT w `data/facefinder.txt`). Na mikrokontrolerze jeszcze niesprawdzone.

- Najpierw imię, potem polecenie. Imię przerywa każdą zabawę. Po „Dendi” świeci obroża i przez 5 s czeka na polecenie. Dzięki temu telewizor nie uruchomi nóżek. Palec na obrazku nie potrzebuje imienia.
- Radość jest jedna na wizytę. Ktoś musi zniknąć na 3 s, żeby przywitać go znowu, więc portret na ścianie jej nie zapętli.
- Śpiąca Dendi słucha tylko „wstawaj”, a na imię najwyżej uchyli oko. Obudzi ją też przycisk na obroży.

## Prawa

Mózg jest sprawdzony we wszystkich osiągalnych stanach i dla każdej kombinacji czujników, na skróconych czasach (`TINY`):

- zablokowane nóżki stają w następnym kroku (z usuwaniem drgań: 30 ms),
- nóżki ruszają się tylko w spacerze, tańcu, skoku i fikołku,
- ruch zaczyna się tylko od pogłaskania, polecenia po imieniu albo palca na obrazku,
- ze snu budzi tylko przycisk na obroży albo „wstawaj”,
- gdy Dendi sama odpowiada, słowa nic nie zmieniają; gdy jest zajęta, liczy się tylko imię,
- głaskanie przy jedzeniu cieszy ją raz i nie przerywa posiłku,
- cokolwiek jest wciśnięte na stałe, świnka w końcu zasypia i oddaje baterię.

Cztery celowo zepsute wersje mózgu (`NoMemory`, `NoStall`, `NoName`, `Busy`) muszą te prawa złamać, inaczej test nie przechodzi.

## Decyzje tam, gdzie instrukcja milczy

- Nosek ma jeden czujnik, a trzy reakcje. „Przy nosku” to zbliżenie (wącha, po 3 s kicha), „dotykaj” to dotyk (po 2 s buziak). Potrzebna jest elektroda pojemnościowa z dwoma progami.
- Reaguje na początek dotyku, nie na jego trwanie.
- Po zablokowaniu nóżek trzeba klepnąć jeszcze raz.
- Przycisk na obroży śpiącą świnkę tylko budzi, a trybu nie zmienia.
- W trybie TRY ME wszystko trwa krócej, a budzi każdy dotyk.

## Cudze części

- three.js 0.160.0 (MIT) i krój Baloo 2 (SIL Open Font License) strona pobiera z sieci.
- `web/hand/`: MediaPipe Hands (Apache 2.0), opis w `web/hand/README.txt`.
- `data/facefinder`: PICO (MIT), licencja w `data/facefinder.txt`.
- `web/clips/`: głos syntetyczny z ElevenLabs. Nie jest objęty licencjami powyżej.

Praca na innym komputerze lub w chmurze: `docs/dalej.md` (przygotowanie, narzędzia, co zostało).
