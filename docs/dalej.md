# Praca bez komputera autora: stan i jak ruszyć

Stan z 25.12.2026. Gałąź robocza: `claude/project-thread-4bqtfu`. `main` jest dużo starszy.

## Przygotowanie (Linux)

| co | wersja | po co |
|---|---|---|
| Blood | 0.0.23, `sh install.sh --version 0.0.23` | rdzeń i testy |
| clang i wasm-ld | sprawdzone z 23.1 | `out/pig.wasm`; `WASI=/ścieżka/do/wasi-sdk` zamiast systemowych |
| Node | 22 lub nowszy (sprawdzone z 26) | budowanie i narzędzia; `cdp.mjs` potrzebuje wbudowanego `WebSocket` |
| ffmpeg, python3 | dowolne | nagrania do testów, serwer plików |
| Chrome lub Chromium | dowolny świeży | testy strony; `CHROME=/ścieżka`, w kontenerze `CHROME_FLAGS=--no-sandbox` |
| Baku | 0.7.5 (`ba`), https://github.com/anomalyco/baku | tylko przebudowa modelu Dendi; gotowy `web/dendi.glb` jest w repo |
| wabt, arm-none-eabi-gcc, qemu-system-arm | - | tylko część ARM w `build.sh`; na komputerze autora ich nie było, więc nie była uruchamiana |

```sh
blood check && blood test && blood lint          # rdzeń
BLOOD=blood mcu/web.sh                           # strona w out/
python3 -m http.server 8137 --bind 127.0.0.1 --directory out
```

Strona ładuje three.js 0.160.0 i czcionkę z jsdelivr, więc przeglądarka testowa potrzebuje sieci (albo podmiany adresu na lokalny plik).

## Narzędzia

- `tools/run.sh node play.mjs 390,844,phone`: świeża kopia `out/` z udawanym mikrofonem na porcie 8138 i jeden test. Inne: `lesson`, `live`, `glove2 75 105`, `rest 75`, `hold`, `ev3 1280,900,x day 3`, `scene ADRES nazwa`, `cost ADRES`, `keep`, `pics3d`. Zrzuty trafiają do `tools/shots/`.
- Słuch bez przeglądarki (z katalogu `tools/`, najpierw `./clips16.sh`): `node hear.mjs`, `node start.mjs [pig.wasm]`, `node mus4.mjs`.
- `tools/words/` to syntetyczny głos Dendi z `web/clips` z inną wysokością i tempem, nie nagrania ludzi.
- `node model/check.mjs /pełna/ścieżka/three.min.js`: wszystkie nastroje bez ekranu i pomiar, czy części Dendi się nie przenikają. Plik: https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js
- `model/build.sh`: model w Blenderze przez Baku, potem `pack.mjs`. `clay/`: odrzucona próba z plasteliny, tylko na pamiątkę.
- `tools/film/`: zdjęcia i filmy modelu; oczekują strony na porcie 8152.
- Jedna przeglądarka naraz, zawsze headless i z osobnym profilem (`cdp.mjs` robi to sam), bez Vulkana. Headless zwalnia `requestAnimationFrame`, testy podmieniają go na zegar.
- Złącze strony z modelem: `docs/dendi-model.md`.

## 1. Rękawiczka nie przechodzi przez Dendi (zrobione)

`web/touch.js` układa dłoń tak samo dla myszki i dla kamery. `hand()` w `web/dendi3d.js` podaje tylko cel, a układanie dzieje się w `draw()` po `her.pose()`. Z prawdziwej skóry powstaje pole wysokości w stronę kamery; kule wzdłuż dłoni, palców i mankietu muszą leżeć nad nim. Wygładzany jest cel i poza, nigdy zakaz przenikania. Zwierzątka z `surprises.js` też są twarde (`D.solid`), krople deszczu nie (`userData.thin`).

`node model/touch.mjs /pełna/ścieżka/three.min.js` mierzy to na kodzie strony: 9 sposobów ruchu, 22 nastroje, pełne siatki; każdy sposób osobno trwa ok. pół minuty. `WEB=/inny/web` mierzy inną wersję. Stary kod: dłoń za skórą na 122 z 235 zdjęć myszką, nowy: 0 w każdym sposobie. Zdjęcia do obejrzenia: `tools/run.sh node hands.mjs`. Prawdziwa kamera nie była sprawdzana.

Bez karty graficznej: `MUTE=1 EV_MS=60000 CHROME_FLAGS="--no-sandbox --enable-unsafe-swiftshader"` (`MUTE` zna `glove2.mjs`). Test praw w Blood potrzebuje tam limitu ok. 100 s zamiast domyślnego.

## 2. „Dendi” przerywa od pierwszej chwili tańca (zmierzone, niewgrane)

`tools/start.mjs`, 10 zawołań na punkt: ucho zawodzi tylko wtedy, gdy imię nakłada się na jej zdanie na początku tańca (pierwsze 1,2-1,6 s). Bez zdania (`start0.mjs`, stary rdzeń) jest 9-10 na 10 od zera, przy każdym poziomie echa. Najprościej: na starcie tańca nie mówić nic albo dać krótki dźwięk bez mowy; potem `mus4.mjs` (fałszywe wołania) i `live.mjs`.
`tools/ear-learn.diff` to próba nauki echa tylko z głośnych dźwięków: przy progu 10 pomogła od 0,8 s, ale tylko w uchu działającym od 1 s, a w działającym od 8 s nie; przy progu 100 od 0,8 s w obu, jeśli echo jest ciche. Przy głośnym echu nie pomogła. Od zera nie wystarcza. Niezastosowana. To samo nakładanie dotyczy pewnie też innych jej zdań.

## 3. Obrazki z nowej Dendi

`tools/pics3d.mjs` robi 13 przezroczystych obrazków. Do poprawy kadr (salto, uszy przy buzi, głaskaniu, nosie i buziaku), łóżko w dziennym świetle, taniec z otwartymi oczami. Potem włożyć je do `web/pics.js` zamiast rysunków, zostawiając znaczki (nutki, strzałki, serca, dłoń).

## 4. Zwierzątka i rekwizyty

`web/surprises.js` i `web/clay.js`: dopasować do gładkiego wykończenia Dendi, nie do plasteliny.

## Dalej

Czy spadająca gwiazda (wydarzenie 7) jest widoczna na nowym tle; sprzęt: `mcu/hal.h`.

Zasady: bez zlecenia autora nie wgrywać strony na telefon i nie ruszać `main`; w repo publicznym żadnych prywatnych danych ani nagrań rodziny; po polsku; interfejs dla dziecka, które nie czyta.
