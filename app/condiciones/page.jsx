import { TRIAL_DAYS, PRICE_LABEL } from '../../lib/plan';
export const metadata = { title: 'Condiciones · Life RPG', description: 'Condiciones de uso, prueba gratuita, suscripción y cancelación de Life RPG.' };

export default function Condiciones() {
  return (
    <main className="wrap legal" style={{ maxWidth: 720, paddingBlock: 32 }}>
      <a href="/" className="small">← Volver a Life RPG</a>
      <h1 className="g" style={{ fontSize: 'clamp(28px,5vw,40px)', margin: '16px 0 8px' }}>Condiciones de uso</h1>
      <p className="small">Última actualización: 31 de diciembre de 2026. Texto pendiente de revisión por un profesional legal antes de cobrar.</p>

      <h2>Qué es Life RPG</h2>
      <p>Un juego que convierte tus objetivos en misiones. Es una herramienta de organización personal: no sustituye el consejo de profesionales de la salud, las finanzas ni ningún otro ámbito, y no garantiza resultados.</p>

      <h2>Prueba gratuita</h2>
      <p>Al crear tu cuenta tienes {TRIAL_DAYS} días de prueba gratis con todas las funciones. No pedimos tarjeta para la prueba. Una sola prueba por persona.</p>

      <h2>Suscripción</h2>
      <ul>
        <li>Precio: {PRICE_LABEL || 'el que se indica junto al botón de suscripción antes de pagar'}. Se cobra por adelantado cada mes y se renueva automáticamente.</li>
        <li>Si te suscribes durante la prueba, el primer cobro se hace el día en que termina la prueba. Antes de pagar ves siempre la fecha y el importe.</li>
        <li>El pago lo gestiona Stripe. Tu tarjeta no pasa por nuestros servidores.</li>
        <li>Si cambiamos el precio, te avisaremos con al menos 30 días de antelación y podrás cancelar antes de que se aplique.</li>
      </ul>

      <h2>Cancelación</h2>
      <p>Puedes cancelar cuando quieras desde el menú, en «Gestionar o cancelar suscripción», sin escribirnos y sin permanencia. Sigues teniendo acceso hasta el final del periodo ya pagado y no se te vuelve a cobrar.</p>

      <h2>Derecho de desistimiento</h2>
      <p>Tienes 14 días desde que contratas para desistir. Al empezar a usar el servicio de pago durante ese plazo aceptas que comience de inmediato; si desistes, te devolveremos la parte proporcional no disfrutada. Escríbenos al email de la página de Privacidad.</p>

      <h2>Pagos fallidos</h2>
      <p>Si un cobro falla te avisaremos y tendrás unos días para actualizar la tarjeta. Si no se resuelve, se pausa el acceso de pago, pero no borramos tus partidas: puedes descargarlas o borrarlas cuando quieras.</p>

      <h2>Tus datos</h2>
      <p>Lo explicamos en <a href="/privacidad">Privacidad</a>.</p>
    </main>
  );
}
