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

## Activar la prueba gratis y el cobro (Stripe)

Hasta completar estos pasos, todo el mundo juega gratis.

1. Supabase → SQL Editor: ejecuta `supabase/schema.sql` entero (se puede repetir sin problema).
2. Stripe en modo test: crea el producto mensual, configura el portal de clientes, el webhook a `/api/billing/webhook` (eventos `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`) y los emails de pago fallido.
3. Vercel → Environment Variables: `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_PRICE_LABEL`, `NEXT_PUBLIC_TRIAL_DAYS`, `NEXT_PUBLIC_SELLER_NIF`, `NEXT_PUBLIC_SELLER_ADDRESS` y, para los textos públicos, `NEXT_PUBLIC_BILLING=on`. Redespliega.
4. Supabase → Table Editor → `app_config`: pon `keys_ok = true` y después `billing_on = true`. En ese momento empieza a contar la prueba de quien ya tenía cuenta.
5. Haz un pago de prueba completo (tarjeta 4242…, rechazada 4000 0000 0000 0002, 3D Secure 4000 0027 6000 3184, cancelación desde el portal). Para pasar a real, repite el paso 2 en modo real y cambia las claves de Stripe en Vercel.
