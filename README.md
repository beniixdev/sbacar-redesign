# SBA CAR – redesign (extrém verzió)

Az sbacar.hu főoldalának felturbózott, animált változata. Statikus HTML/CSS/JS, nincs build lépés.

**Élő oldal:** https://beniixdev.github.io/sbacar-redesign/

## Főbb elemek

- Fordulatszámmérős indító animáció
- Görgetésre összezáródó videós hero, betűnként beúszó cím
- Görgetési sebességre reagáló futószalag
- Európai útvonaltérkép (canvas) és műszerfal-órás statisztikák
- Dönthető kínálat kártyák
- Vízszintesen görgethető szolgáltatások
- Egymásra csúszó import lépések
- Havi részlet kalkulátor pörgő számjegyekkel
- Görgetésre begördülő bérautó flotta
- Élő nyitva/zárva jelző

## Futtatás helyben

```bash
python3 -m http.server 5173
```

Utána: http://localhost:5173

## Megjegyzés

A képek és a videó közvetlenül az sbacar.hu szerveréről töltődnek be. Az oldal `noindex` jelölést kapott, hogy keresőkben ne jelenjen meg a hivatalos oldal helyett.
