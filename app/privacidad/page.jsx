export const metadata = { title: 'Privacidad · Life RPG', description: 'Qué datos guarda Life RPG, para qué y cómo borrarlos.' };

export default function Privacidad() {
  return (
    <main className="wrap legal" style={{ maxWidth: 720, paddingBlock: 32 }}>
      <a href="/" className="small">← Volver a Life RPG</a>
      <h1 className="g" style={{ fontSize: 'clamp(28px,5vw,40px)', margin: '16px 0 8px' }}>Privacidad</h1>
      <p className="small">Última actualización: 31 de diciembre de 2026. Life RPG está en fase de pruebas.</p>

      <h2>Quién es el responsable</h2>
      <p>Roberto Navarro Mercado, creador de Life RPG. Para cualquier duda o para ejercer tus derechos, escribe a <b>robernavarrotraiding@gmail.com</b>.</p>

      <h2>Qué datos guardamos</h2>
      <ul>
        <li>Tu email, para que puedas entrar en tu cuenta.</li>
        <li>Tus partidas: objetivos, misiones, hábitos, notas del diario y, si las introduces, cifras de finanzas personales.</li>
        <li>Datos de uso básicos (por ejemplo, qué día entras o cuándo completas una misión), para saber si el juego ayuda a la gente a volver y mejorarlo.</li>
      </ul>

      <h2>Para qué y con qué base legal</h2>
      <ul>
        <li>Darte el servicio que pides (cuenta, partidas, Maestro): ejecución del acuerdo de uso que aceptas al registrarte.</li>
        <li>Medir el uso de forma básica para mejorar el juego: interés legítimo en saber si funciona. Puedes oponerte escribiéndonos.</li>
      </ul>

      <h2>Quién puede verlos</h2>
      <p>Otros jugadores no pueden ver tus partidas. El responsable puede acceder a la base de datos para mantener el servicio, y no vende ni cede tus datos a terceros con fines comerciales.</p>

      <h2>Proveedores que intervienen</h2>
      <ul>
        <li><b>Supabase</b>: guarda tu cuenta y tus partidas.</li>
        <li><b>Vercel</b>: aloja la web y mide visitas de forma agregada, sin cookies de publicidad.</li>
        <li><b>Google Fonts</b>: sirve los tipos de letra; tu navegador le pide los archivos, como en la mayoría de webs.</li>
        <li><b>Stripe</b>: solo si te suscribes. Gestiona el pago; tu tarjeta nunca pasa por nuestros servidores.</li>
        <li><b>Anthropic</b>: solo si usas el Maestro. Lo que le escribes se envía para generar la respuesta.</li>
      </ul>

      <h2>Transferencias fuera de la UE</h2>
      <p>Algunos de estos proveedores son empresas de Estados Unidos o pueden tratar datos allí. Lo hacen con las garantías que prevé el RGPD, como las cláusulas contractuales tipo de la Comisión Europea o el Marco de Privacidad de Datos UE-EE. UU.</p>

      <h2>Cuánto tiempo los guardamos</h2>
      <p>Mientras tengas cuenta. Si eliminas tus partidas desaparecen de inmediato; si pides borrar la cuenta, eliminamos también tu email en un plazo máximo de 30 días.</p>

      <h2>Tus derechos</h2>
      <p>Si al entrar desmarcas «Recordar este dispositivo», tu partida no se queda guardada en el navegador al cerrarlo. Puedes descargar una copia de cada partida y eliminarla desde el menú, y borrar todas tus partidas desde Perfil. Para acceder, corregir u oponerte al uso de tus datos, o para borrar la cuenta por completo, escríbenos al email de arriba. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
    </main>
  );
}
