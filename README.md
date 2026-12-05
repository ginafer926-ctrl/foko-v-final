# FoKo — Gestor Personal de Tareas, Hábitos y Productividad (Versión Final v2.0.0)

Aplicación móvil híbrida y multiplataforma desarrollada con **Ionic 8**, **Angular 19 Standalone** y **Capacitor 7**, bajo una arquitectura **local-first (offline-first)** con almacenamiento independiente en el dispositivo (`localStorage`) y programación reactiva mediante **Angular Signals**.

## Características principales
- **Tablero Ejecutivo (`/dashboard`):** Cálculo en tiempo real del porcentaje de avance diario consolidado (tareas + hábitos), indicadores KPI, checklist rápido, carga de datos de demostración y exportación de respaldo en JSON.
- **Gestión de Tareas (`/tareas`):** Registro y edición de tareas con prioridad (`Alta`, `Media`, `Baja`), categoría (`Trabajo`, `Estudio`, `Personal`, `Urgente`), fecha límite y descripción; filtros combinados por estado y prioridad, búsqueda instantánea y eliminación con confirmación.
- **Hábitos y Rachas (`/habitos`):** Registro de hábitos por categoría (`Salud`, `Mente`, `Productividad`, `Bienestar`) con plantillas rápidas, seguimiento de racha actual y récord histórico, y reinicio diario automático por fecha (`YYYY-MM-DD`).
- **Experiencia de producto:** Soporte para **Modo Claro y Modo Oscuro** (`foko_prefs_v1`), navegación híbrida (`ion-split-pane` en escritorio y barra inferior en móvil) y funcionamiento sin conexión a internet.

## Compilación y despliegues (GitHub Actions)
- **APK Android:** Configurado en `.github/workflows/main.yml` (compila `android/app/build/outputs/apk/debug/app-debug.apk` y lo publica como artefacto `FoKo-APK`).
- **Aplicación Web (GitHub Pages):** Configurado en `.github/workflows/deploy-pages.yml` (`npx ng build --base-href /foko-ionic-app/`). Ajusta `--base-href` si publicas el repositorio bajo un nombre distinto.

## Ejecución local
```bash
npm install --legacy-peer-deps
npx ng build
npx cap sync android
```
