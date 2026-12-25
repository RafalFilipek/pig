# pig

Sterownik świnki-zabawki w Blood (pre-alpha, przypięte 0.0.22: `sh install.sh --version 0.0.22`). Opis i decyzje: `README.md`. Rozmawiaj z autorem po polsku.

- Rdzeń (`*.blood` poza `main` i testami) zostaje czysty: bez sterty, zegara i usług. Czas to liczba wywołań `Pig.tick`.
- Nowe zachowanie: nastrój w `brain.blood`, ruch w `body.blood`, test w `manual_tests.blood`. Prawa w `law_tests.blood` mają dalej przechodzić.
- Po zmianie: `blood check`, `blood test`, `blood lint`, a na koniec `build.sh`.
- Następny etap: sprzęt, czyli implementacja `mcu/hal.h` na wybranej płytce.
