# ShiftLog

Aplikacja do zliczania godzin pracy w okresie rozliczeniowym, robiona głównie pod telefon. Działa w całości w przeglądarce, bez backendu i kont, a hostowana jest na GitHub Pages.

> Projekt w budowie. Na razie gotowy jest szkielet: build, testy i workflow deployu.

## Uruchomienie

Potrzebny jest tylko Docker.

```sh
docker compose up --build
```

Aplikacja działa pod http://localhost:8080/ShiftLog/ i odświeża się po zmianie kodu. Na telefonie w tej samej sieci otwórz `http://<IP komputera>:8080/ShiftLog/`.

Po dodaniu nowej paczki uruchom kontener ponownie, a sam ją doinstaluje.

## Skrypty

Przy działającym kontenerze uruchamiaj je przez `docker compose exec app`, np. `docker compose exec app bun run test`.

| Skrypt               | Co robi                                              |
| -------------------- | ---------------------------------------------------- |
| `bun run test`       | testy, jednorazowo                                   |
| `bun run test:watch` | testy przy każdej zmianie                            |
| `bun run typecheck`  | sprawdzenie typów                                    |
| `bun run lint`       | ESLint                                               |
| `bun run format`     | formatowanie Prettierem                              |
| `bun run build`      | build produkcyjny do `dist/`                         |
| `bun run check`      | typy, lint, formatowanie, testy i build (to co w CI) |

Testy uruchamiaj przez `bun run test`. Samo `bun test` włącza wbudowany runner Buna zamiast Vitesta.

Podpowiedzi typów w edytorze wymagają paczek na hoście: `bun install`. Skrypty działają wtedy też bez kontenera, jeśli masz Node.js 24.

## Struktura

```
src/      kod aplikacji (alias "@" wskazuje na ten katalog)
tests/    testy (Vitest i React Testing Library)
public/   pliki statyczne
.github/  workflow: sprawdzenie i deploy
```

## Deploy

Push do `main` uruchamia typy, lint, formatowanie, testy i build. Jeśli wszystko przejdzie, aplikacja trafia na GitHub Pages. Czerwone testy blokują deploy.

Jednorazowo trzeba ustawić w repo na GitHubie: **Settings → Pages → Source: GitHub Actions**.

Repo musi nazywać się `ShiftLog`. Przy innej nazwie zmień `base` w `vite.config.ts`.
