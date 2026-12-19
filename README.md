# Life RPG

Convierte tu vida real en un juego de rol: modos de juego con identidad propia, misiones, jefes, niveles, pruebas de sabiduría y un Maestro (Claude) que te acompaña.

## Estructura

| Carpeta | Qué hay |
|---|---|
| `app/` | Pantallas (Next.js): inicio, nueva partida, partida, API del Maestro |
| `lib/modes.js` | **Registro de modos.** Añadir un modo = añadir un objeto aquí |
| `lib/starter.js` | Contenido inicial de una partida nueva |
| `lib/bridge.js` | Puente entre el motor del juego y Supabase / el Maestro |
| `public/engine.html` | Motor del juego (mapa, jefes, misiones, pasos, pruebas, foco, hábitos…) |
| `supabase/schema.sql` | Tablas y permisos de la base de datos |

Cada partida guarda dos cosas: `content` (el mundo y las misiones de ese jugador) y `docs` (su progreso).

## Puesta en marcha

1. Supabase → SQL Editor → pega `supabase/schema.sql` → Run.
2. Supabase → Authentication → URL Configuration → añade la URL de Vercel en *Site URL* y *Redirect URLs*.
3. Vercel → importa este repositorio → añade las variables de `.env.example`.
4. Deploy.

## Hoja de ruta

- [x] Fase 1 · Cimientos: partidas por jugador, guardado en Supabase, motor reutilizado
- [x] Fase 2 · Pantalla de inicio y 3 modos (paleta, mundo, guardianes, atributos, hábitos)
- [ ] Fase 2b · Escenario del mapa y avatar propios de cada modo
- [x] Recomendador inteligente de modos (puntuación ponderada, combinaciones, plan de sesión, comparador)
- [ ] Fase 3 · Cuestionario de descubrimiento + propuesta personalizada del Maestro
- [x] Fase 4a · Forja de misiones: crear, editar y eliminar misiones propias, con ayuda opcional del Maestro
- [x] Fase 4b · Asistente conversacional de misiones (preguntas de seguimiento y etapas)
- [x] Fase 5 (parcial) · Etapas que se desbloquean en orden y oportunidades sugeridas por el Maestro
- [ ] Fase 5 · Progresión dinámica (etapas y oportunidades)
