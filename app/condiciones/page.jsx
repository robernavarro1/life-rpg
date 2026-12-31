import { TRIAL_DAYS, PRICE_LABEL, MARKETING_BILLING } from '../../lib/plan';
export const metadata = { title: 'Condiciones · Life RPG', description: 'Condiciones de uso de Life RPG: prueba gratuita, suscripción, cancelación y desistimiento.' };

const SELLER = process.env.NEXT_PUBLIC_SELLER_NAME || 'Roberto Navarro Mercado';
const NIF = process.env.NEXT_PUBLIC_SELLER_NIF || '';
const ADDRESS = process.env.NEXT_PUBLIC_SELLER_ADDRESS || '';
const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'robernavarrotraiding@gmail.com';

export default function Condiciones() {
  const paid = MARKETING_BILLING && PRICE_LABEL;
  return (
    <main className="wrap legal" style={{ maxWidth: 720, paddingBlock: 32 }}>
      <a href="/" className="small">← Volver a Life RPG</a>
      <h1 className="g" style={{ fontSize: 'clamp(28px,5vw,40px)', margin: '16px 0 8px' }}>Condiciones de uso</h1>
      <p className="small">Última actualización: 31 de diciembre de 2026.</p>

      <h2>Quién presta el servicio</h2>
      <p>{SELLER}{NIF ? `, NIF ${NIF}` : ''}{ADDRESS ? `, ${ADDRESS}` : ''}. Contacto: <b>{EMAIL}</b>.</p>

      <h2>Qué es Life RPG</h2>
      <p>Un juego que convierte tus objetivos en misiones. Es una herramienta de organización personal: no sustituye el consejo de profesionales de la salud, las finanzas ni ningún otro ámbito, y no garantiza resultados.</p>

      {!paid ? <>
        <h2>Precio</h2>
        <p>Ahora mismo Life RPG es gratis porque está en fase de pruebas. Si en el futuro pasa a ser de pago, te avisaremos con antelación, verás el precio antes de pagar nada y nunca se te cobrará sin que te suscribas tú.</p>
      </> : <>
        <h2>Prueba gratuita</h2>
        <p>Al crear tu cuenta tienes {TRIAL_DAYS} días de prueba gratis con todas las funciones, sin tarjeta. Una sola prueba por persona.</p>

        <h2>Suscripción</h2>
        <ul>
          <li>Precio: {PRICE_LABEL}. Se cobra por adelantado cada mes y se renueva automáticamente hasta que canceles.</li>
          <li>Si te suscribes con más de dos días de prueba por delante, el primer cobro se hace el día en que termina la prueba. Si quedan menos, el cobro es inmediato. Antes de pagar ves siempre la fecha y el importe.</li>
          <li>El pago lo gestiona Stripe. Tu tarjeta no pasa por nuestros servidores.</li>
          <li>Si cambiamos el precio, te avisaremos con al menos 30 días de antelación y podrás cancelar antes de que se aplique.</li>
        </ul>

        <h2>Cancelación</h2>
        <p>Cancelas cuando quieras desde el menú, en «Gestionar o cancelar suscripción», sin escribirnos y sin permanencia. Mantienes el acceso hasta el final del periodo pagado y no se te vuelve a cobrar. Borrar tus partidas o tu cuenta no cancela la suscripción: cancélala antes.</p>

        <h2>Derecho de desistimiento</h2>
        <p>Tienes 14 días naturales desde la contratación para desistir sin dar motivos. Al suscribirte marcas una casilla con la que pides expresamente que el servicio de pago empiece antes de que acabe ese plazo; si desistes después, te devolvemos el importe de la parte no disfrutada. Para desistir, escríbenos a {EMAIL} o usa este modelo:</p>
        <blockquote className="small">A la atención de {SELLER}{ADDRESS ? `, ${ADDRESS}` : ''}, {EMAIL}: por la presente le comunico que desisto de mi contrato de suscripción a Life RPG, contratado el día ___. Nombre del consumidor: ___. Email de la cuenta: ___. Fecha: ___.</blockquote>

        <h2>Pagos fallidos</h2>
        <p>Si un cobro falla te avisaremos y tendrás unos días para actualizar la tarjeta. Si no se resuelve, se pausa el acceso de pago, pero no borramos tus partidas: puedes verlas, descargarlas o borrarlas cuando quieras.</p>
      </>}

      <h2>Tus datos</h2>
      <p>Lo explicamos en <a href="/privacidad">Privacidad</a>.</p>
    </main>
  );
}
