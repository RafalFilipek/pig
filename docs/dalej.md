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

## 1. Rękawiczka przechodzi przez Dendi (najpilniejsze, tylko zmierzone przyczyny i projekt, kodu jeszcze nie ma)

Autor: „Co z tym przenikaniem?” i „to musi działać zawsze w 3d myszką czy śledzeniem ręki”. Dłoń na ryjku od przodu: palce wchodzą w ryjek i wystają za nim, biel widać w dziurkach nosa.

Przyczyna: `hand()` w `web/dendi3d.js` sprawdza tylko dwa promienie (środek dłoni, nadgarstek) i tylko z niewidocznymi elipsoidami `touch`. Palców nie sprawdza nikt, a głębokość dostaje jedną wartość `deep` dla całej dłoni. Poza dłoni liczy się przed `her.pose()`, więc nie zna ruchu Dendi z tej klatki.

Projekt:
1. Nowy plik (np. `web/touch.js`, dopisać do `mcu/web.sh` i `index.html`), jeden dla myszki i kamery. Wejście daje tylko cel: miejsce, 21 punktów, prawa czy lewa. `hand()` zapamiętuje cel, a układanie i `Glove.bend` dzieją się w `draw()` po `her.pose()`, w każdej klatce.
2. Pole głębokości z prawdziwej skóry: z siatek w `her.root` wybrać raz rzadsze punkty (ok. co 0,05), co klatkę policzyć ich miejsca (kości i kształty ust), dodać oczy, język, jabłko, lampkę i ziemię, wrzucić do siatki w układzie kamery (perspektywicznie, komórka ok. 0,05). To samo pole mówi, co widać zza czego, więc „przed polem” znaczy zarazem „nic nie wystaje zza ryjka”.
3. Pole wygładzić obwiednią o ograniczonym nachyleniu (ok. 1,2-1,5): krawędzie głowy stają się zboczami, dłoń zjeżdża po nich płynnie i nigdy nie skacze za Dendi. Podłoga pola poza Dendi ok. z = 0,6.
4. Kule wzdłuż wszystkich kości dłoni, na końcach palców i na mankiecie (promienie jak w `glove.js`, mankiet ok. 0,225) mają leżeć przed polem. Kolejność: przechylić dłoń do powierzchni, odsunąć całą do kamery, ugiąć palce w granicach stawów, a resztę dołożyć jako odsunięcie całości. Ten ostatni krok zawsze ma rozwiązanie.
5. Wygładzać cel i pozę, nie zakaz przenikania. Na ryjku z myszką: dłoń niżej, dotykają jeden lub dwa palce, oczy odsłonięte. Przy saltach, skokach i obrocie w tańcu dłoń odsuwa się do kamery. Zgubiona dłoń z kamery: chwilę zostaje, potem znika płynnie.
6. Nie zmieniać `at`, `s` i `nose`, które zwraca `hand()`: z nich `hand.blood` robi głaskanie, kichnięcie i buziaka (2 s na nosie).
7. Test w Node na wzór `model/check.mjs`: wszystkie wierzchołki rękawiczki i mankietu wobec pełnej siatki, gęsta siatka miejsc, 22 nastroje w kilku fazach, obie dłonie, osobno myszka i sztuczne pozy z kamery (otwarta, pięść, wskazująca, bokiem, szum, szybki ruch, wciskanie w ryjek). Najpierw zmierzyć stary kod, potem nowy. Cel: zero poza małą tolerancją. Prawdziwa kamera nie była sprawdzana.
8. Sprawdzić też: czy dziurki nosa mają dno (siatka `head` ma otwarte krawędzie), motyla na nosie, ptaszka na głowie, jabłko i usta, uszy i chmurkę, kopytka i trawę.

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
