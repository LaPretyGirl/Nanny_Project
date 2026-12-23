/* =========================================================
   TEXTOS LEGALES: PRIVACIDAD Y CONDICIONES DE USO
   Van aparte de las traducciones porque son largos.
   Están en español, catalán e inglés; en francés, italiano
   y alemán se muestra el inglés con un aviso.

   ⚠️ ANTES DE ABRIR CANGUR AL PÚBLICO:
   1. Rellenar los huecos [ENTRE CORCHETES] (están en DATOS_RESPONSABLE).
   2. Que un abogado o gestor revise estos textos.
   ========================================================= */

/** Rellenar con los datos reales de quien es responsable de Cangur */
export const DATOS_RESPONSABLE = {
  nombre: '[NOMBRE Y APELLIDOS O EMPRESA]',
  nif: '[NIF]',
  direccion: '[DIRECCIÓN POSTAL], Menorca',
  email: '[EMAIL DE CONTACTO]',
};

export const FECHA_ACTUALIZACION_LEGAL = '2026-12-23';

/** Idiomas con texto propio; el resto usa IDIOMA_LEGAL_POR_DEFECTO */
export const IDIOMAS_CON_TEXTO_LEGAL = ['es', 'ca', 'en'];
export const IDIOMA_LEGAL_POR_DEFECTO = 'en';

/* Cada documento: lista de [título del apartado, párrafos[]].
   {nombre}, {nif}, {direccion} y {email} se cambian por DATOS_RESPONSABLE. */

export const TEXTOS_LEGALES = {
  es: {
    privacidad: [
      ['Quién es responsable de tus datos', [
        'Responsable: {nombre} (NIF {nif}), {direccion}. Contacto: {email}.',
      ]],
      ['Qué datos guardamos', [
        'Cuenta: email y contraseña (la contraseña se guarda cifrada; nadie puede leerla).',
        'Perfil: nombre, edad, género, pueblo, foto, idiomas, descripción y, si eres canguro, experiencia, zonas, horarios, vehículo y precios. Si eres familia, las edades de tus hijos e hijas (nunca nombres ni fotos de menores).',
        'Uso de la app: mensajes de los chats, peticiones de canguro (día, horas, número de niños y notas), reseñas, favoritas, bloqueos y denuncias.',
        'Certificado de delitos de naturaleza sexual: solo si eres canguro y decides subirlo. Se guarda en una carpeta privada que solo ves tú y quien lo revisa, y se borra al revisarlo: solo queda si es válido y la fecha. Al subirlo, un programa comprueba la firma digital del Ministerio y que el nombre coincide; si no puede confirmarlo, lo revisa una persona, y nunca se rechaza a nadie de forma automática.',
        'No guardamos datos de pago: el dinero se acuerda fuera de Cangur.',
      ]],
      ['Para qué los usamos', [
        'Para que funcione la app: crear tu cuenta, mostrar tu perfil a otras personas registradas, buscar canguros, chatear, pedir y aceptar servicios y dejar reseñas.',
        'Para la seguridad de los niños y de las personas usuarias: revisar certificados, atender denuncias y bloquear cuentas que incumplan las condiciones.',
        'No vendemos tus datos ni los usamos para publicidad.',
      ]],
      ['Base legal', [
        'Ejecutar el contrato de uso de Cangur que aceptas al crear la cuenta (art. 6.1.b RGPD).',
        'Tu consentimiento para los datos opcionales, como la foto o el certificado (art. 6.1.a RGPD). Puedes retirarlo borrándolos.',
        'El interés legítimo en mantener la plataforma segura, para revisar denuncias (art. 6.1.f RGPD).',
      ]],
      ['Quién puede verlos', [
        'Tu perfil y tus reseñas solo los ven personas con cuenta en Cangur. Tu email no lo ve nadie más.',
        'Los mensajes y las peticiones solo los veis las dos personas implicadas.',
        'Si activas los avisos en el móvil, el servicio de Apple, Google, Mozilla o Microsoft los hace llegar. Van cifrados y no llevan el texto de los mensajes. Puedes quitarlos en Ajustes.',
        'Proveedores que guardan los datos por nosotros: Supabase (base de datos y archivos) y Vercel (alojamiento de la web). Pueden estar fuera de la Unión Europea, siempre con las garantías del RGPD (cláusulas contractuales tipo).',
        'Autoridades, solo si la ley lo exige.',
      ]],
      ['Cuánto tiempo', [
        'Puedes borrar tus mensajes: su texto se elimina para las dos personas. Si borras un chat, la otra persona lo conserva.',
        'Mientras tengas la cuenta. Si la borras (Ajustes → Eliminar cuenta), se borran tu perfil, foto, certificado, chats, peticiones y reseñas. Las denuncias pueden guardarse hasta 1 año más por seguridad.',
      ]],
      ['Tus derechos', [
        'Puedes pedir ver, corregir, borrar o llevarte tus datos, y oponerte o limitar su uso, escribiendo a {email}. Gran parte puedes hacerlo tú desde la app (editar perfil, eliminar cuenta).',
        'Si crees que no lo hacemos bien, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).',
      ]],
      ['Menores', [
        'Cangur solo es para mayores de 18 años. No pedimos datos que identifiquen a los niños.',
      ]],
      ['Cookies', [
        'Solo usamos el almacenamiento del navegador para recordar tu sesión y tu idioma. No usamos cookies de publicidad ni de análisis.',
      ]],
    ],
    condiciones: [
      ['Qué es Cangur', [
        'Cangur es una plataforma de Menorca para poner en contacto a familias con canguros. Cangur no es una empresa de canguros, no contrata a nadie y no es parte de los acuerdos entre familias y canguros.',
        'Titular: {nombre} (NIF {nif}), {direccion}. Contacto: {email}.',
      ]],
      ['Quién puede usarla', [
        'Solo personas mayores de 18 años. Al crear la cuenta confirmas que lo eres y que los datos de tu perfil son verdaderos.',
        'Cada persona tiene una sola cuenta y es responsable de lo que se haga con ella.',
      ]],
      ['Pedir canguro y pagos', [
        'Desde la app una familia puede pedir un día y unas horas a una canguro, y la canguro puede aceptar o rechazar. Cualquiera de las dos puede cancelar antes del servicio.',
        'Cangur no cobra, no gestiona pagos y no fija precios. El precio y la forma de pago se acuerdan directamente entre la familia y la canguro, fuera de la app. Los precios del perfil son orientativos.',
        'La familia y la canguro son responsables de cumplir sus obligaciones legales (por ejemplo, laborales o fiscales) cuando corresponda.',
      ]],
      ['Seguridad y certificado', [
        'En España, quien trabaja con menores debe tener el certificado negativo del Registro Central de Delincuentes Sexuales. Las canguros pueden subirlo a Cangur; si lo revisamos y es correcto, su perfil muestra la insignia «verificado».',
        'La insignia solo indica que se presentó un certificado aparentemente válido en esa fecha. No es una garantía: las familias deben conocer a la canguro antes y tomar sus propias precauciones.',
      ]],
      ['Reseñas', [
        'Solo puede dejar una reseña la familia que ha contratado a esa canguro desde la app y cuando el servicio ya ha terminado. Las reseñas deben ser sinceras y respetuosas.',
      ]],
      ['Qué no está permitido', [
        'Mentir sobre tu identidad, edad o experiencia; acosar, insultar o discriminar; publicar contenido sexual, violento o ilegal; usar la app para algo distinto de cuidar niños; enviar publicidad o spam.',
        'Puedes denunciar y bloquear a cualquier persona. Revisamos las denuncias y podemos suspender o borrar cuentas que incumplan estas condiciones. Si hay peligro para un niño, llama al 112.',
      ]],
      ['Responsabilidad', [
        'Cangur pone los medios para que la plataforma funcione y sea segura, pero no responde de lo que ocurra durante los servicios acordados entre familias y canguros, ni de la veracidad de lo que cada persona escribe en su perfil.',
      ]],
      ['Cambios y ley aplicable', [
        'Si cambiamos estas condiciones, lo avisaremos en la app. Se aplica la ley española.',
      ]],
    ],
  },

  ca: {
    privacidad: [
      ['Qui és responsable de les teves dades', [
        'Responsable: {nombre} (NIF {nif}), {direccion}. Contacte: {email}.',
      ]],
      ['Quines dades guardam', [
        'Compte: email i contrasenya (la contrasenya es guarda xifrada; ningú no la pot llegir).',
        'Perfil: nom, edat, gènere, poble, foto, idiomes, descripció i, si ets cangur, experiència, zones, horaris, vehicle i preus. Si ets família, les edats dels teus fills i filles (mai noms ni fotos de menors).',
        'Ús de l\'app: missatges dels xats, peticions de cangur (dia, hores, nombre d\'infants i notes), ressenyes, preferides, bloquejos i denúncies.',
        'Certificat de delictes de naturalesa sexual: només si ets cangur i decideixes pujar-lo. Es guarda en una carpeta privada que només veus tu i qui el revisa, i s\'esborra en revisar-lo: només queda si és vàlid i la data. En pujar-lo, un programa comprova la firma digital del Ministeri i que el nom coincideix; si no ho pot confirmar, el revisa una persona, i mai es rebutja ningú de manera automàtica.',
        'No guardam dades de pagament: els doblers s\'acorden fora de Cangur.',
      ]],
      ['Per a què les feim servir', [
        'Perquè funcioni l\'app: crear el teu compte, mostrar el teu perfil a altres persones registrades, cercar cangurs, xatejar, demanar i acceptar serveis i deixar ressenyes.',
        'Per a la seguretat dels infants i de les persones usuàries: revisar certificats, atendre denúncies i bloquejar comptes que incompleixin les condicions.',
        'No venem les teves dades ni les feim servir per a publicitat.',
      ]],
      ['Base legal', [
        'Executar el contracte d\'ús de Cangur que acceptes en crear el compte (art. 6.1.b RGPD).',
        'El teu consentiment per a les dades opcionals, com la foto o el certificat (art. 6.1.a RGPD). El pots retirar esborrant-les.',
        'L\'interès legítim a mantenir la plataforma segura, per revisar denúncies (art. 6.1.f RGPD).',
      ]],
      ['Qui les pot veure', [
        'El teu perfil i les teves ressenyes només els veuen persones amb compte a Cangur. El teu email no el veu ningú més.',
        'Els missatges i les peticions només els veieu les dues persones implicades.',
        'Si actives els avisos al mòbil, el servei d\'Apple, Google, Mozilla o Microsoft els fa arribar. Van xifrats i no duen el text dels missatges. Els pots llevar a Ajustos.',
        'Proveïdors que guarden les dades per nosaltres: Supabase (base de dades i arxius) i Vercel (allotjament de la web). Poden ser fora de la Unió Europea, sempre amb les garanties del RGPD (clàusules contractuals tipus).',
        'Autoritats, només si la llei ho exigeix.',
      ]],
      ['Quant de temps', [
        'Pots esborrar els teus missatges: el text s\'elimina per a les dues persones. Si esborres un xat, l\'altra persona el conserva.',
        'Mentre tenguis el compte. Si l\'esborres (Ajustos → Eliminar compte), s\'esborren el teu perfil, foto, certificat, xats, peticions i ressenyes. Les denúncies es poden guardar fins a 1 any més per seguretat.',
      ]],
      ['Els teus drets', [
        'Pots demanar veure, corregir, esborrar o endur-te les teves dades, i oposar-t\'hi o limitar-ne l\'ús, escrivint a {email}. Gran part ho pots fer tu des de l\'app (editar perfil, eliminar compte).',
        'Si creus que no ho feim bé, pots reclamar davant l\'Agència Espanyola de Protecció de Dades (www.aepd.es).',
      ]],
      ['Menors', [
        'Cangur només és per a majors de 18 anys. No demanam dades que identifiquin els infants.',
      ]],
      ['Galetes', [
        'Només feim servir l\'emmagatzematge del navegador per recordar la sessió i l\'idioma. No feim servir galetes de publicitat ni d\'anàlisi.',
      ]],
    ],
    condiciones: [
      ['Què és Cangur', [
        'Cangur és una plataforma de Menorca per posar en contacte famílies amb cangurs. Cangur no és una empresa de cangurs, no contracta ningú i no és part dels acords entre famílies i cangurs.',
        'Titular: {nombre} (NIF {nif}), {direccion}. Contacte: {email}.',
      ]],
      ['Qui la pot fer servir', [
        'Només persones majors de 18 anys. En crear el compte confirmes que ho ets i que les dades del teu perfil són vertaderes.',
        'Cada persona té un sol compte i és responsable del que s\'hi faci.',
      ]],
      ['Demanar cangur i pagaments', [
        'Des de l\'app una família pot demanar un dia i unes hores a un cangur, i el cangur pot acceptar o rebutjar. Qualsevol dels dos pot cancel·lar abans del servei.',
        'Cangur no cobra, no gestiona pagaments i no fixa preus. El preu i la forma de pagament s\'acorden directament entre la família i el cangur, fora de l\'app. Els preus del perfil són orientatius.',
        'La família i el cangur són responsables de complir les seves obligacions legals (per exemple, laborals o fiscals) quan correspongui.',
      ]],
      ['Seguretat i certificat', [
        'A Espanya, qui treballa amb menors ha de tenir el certificat negatiu del Registre Central de Delinqüents Sexuals. Els cangurs el poden pujar a Cangur; si el revisam i és correcte, el seu perfil mostra la insígnia «verificat».',
        'La insígnia només indica que es va presentar un certificat aparentment vàlid en aquella data. No és una garantia: les famílies han de conèixer el cangur abans i prendre les seves pròpies precaucions.',
      ]],
      ['Ressenyes', [
        'Només pot deixar una ressenya la família que ha contractat aquell cangur des de l\'app i quan el servei ja ha acabat. Les ressenyes han de ser sinceres i respectuoses.',
      ]],
      ['Què no està permès', [
        'Mentir sobre la teva identitat, edat o experiència; assetjar, insultar o discriminar; publicar contingut sexual, violent o il·legal; fer servir l\'app per a una altra cosa que no sigui tenir cura d\'infants; enviar publicitat o correu brossa.',
        'Pots denunciar i bloquejar qualsevol persona. Revisam les denúncies i podem suspendre o esborrar comptes que incompleixin aquestes condicions. Si hi ha perill per a un infant, telefona al 112.',
      ]],
      ['Responsabilitat', [
        'Cangur posa els mitjans perquè la plataforma funcioni i sigui segura, però no respon del que passi durant els serveis acordats entre famílies i cangurs, ni de la veracitat del que cada persona escriu al seu perfil.',
      ]],
      ['Canvis i llei aplicable', [
        'Si canviam aquestes condicions, ho avisarem a l\'app. S\'aplica la llei espanyola.',
      ]],
    ],
  },

  en: {
    privacidad: [
      ['Who is responsible for your data', [
        'Data controller: {nombre} (Tax ID {nif}), {direccion}. Contact: {email}.',
      ]],
      ['What data we keep', [
        'Account: email and password (the password is stored encrypted; nobody can read it).',
        'Profile: name, age, gender, town, photo, languages, description and, if you are a babysitter, experience, areas, availability, vehicle and rates. If you are a family, your children\'s ages (never names or photos of children).',
        'App use: chat messages, babysitting requests (day, hours, number of children and notes), reviews, favourites, blocks and reports.',
        'Sexual offences certificate: only if you are a babysitter and choose to upload it. It is kept in a private folder that only you and the reviewer can see, and deleted once reviewed: only the result and date are kept. On upload, a program checks the Ministry\'s digital signature and that the name matches; if it cannot confirm it, a person reviews it, and nobody is ever rejected automatically.',
        'We do not keep payment data: money is arranged outside Cangur.',
      ]],
      ['What we use it for', [
        'To make the app work: create your account, show your profile to other registered people, search for babysitters, chat, request and accept services and leave reviews.',
        'For the safety of children and users: reviewing certificates, handling reports and blocking accounts that break the terms.',
        'We do not sell your data or use it for advertising.',
      ]],
      ['Legal basis', [
        'Performing the Cangur terms of use you accept when creating your account (art. 6.1.b GDPR).',
        'Your consent for optional data, such as your photo or certificate (art. 6.1.a GDPR). You can withdraw it by deleting them.',
        'Our legitimate interest in keeping the platform safe, to review reports (art. 6.1.f GDPR).',
      ]],
      ['Who can see it', [
        'Your profile and reviews are only visible to people with a Cangur account. Nobody else sees your email.',
        'Messages and requests are only visible to the two people involved.',
        'If you turn on phone notifications, Apple, Google, Mozilla or Microsoft deliver them. They are encrypted and never include message text. You can turn them off in Settings.',
        'Providers that store data on our behalf: Supabase (database and files) and Vercel (website hosting). They may be outside the European Union, always with GDPR safeguards (standard contractual clauses).',
        'Authorities, only when required by law.',
      ]],
      ['How long', [
        'You can delete your messages: their text is removed for both people. If you delete a chat, the other person keeps it.',
        'While you have an account. If you delete it (Settings → Delete account), your profile, photo, certificate, chats, requests and reviews are deleted. Reports may be kept for up to 1 more year for safety.',
      ]],
      ['Your rights', [
        'You can ask to access, correct, delete or take your data, and to object to or restrict its use, by writing to {email}. Much of this you can do yourself in the app (edit profile, delete account).',
        'If you think we are not doing it right, you can complain to the Spanish Data Protection Agency (www.aepd.es).',
      ]],
      ['Children', [
        'Cangur is only for people aged 18 or over. We do not ask for data that identifies children.',
      ]],
      ['Cookies', [
        'We only use browser storage to remember your session and language. We do not use advertising or analytics cookies.',
      ]],
    ],
    condiciones: [
      ['What Cangur is', [
        'Cangur is a Menorca platform that puts families in touch with babysitters. Cangur is not a babysitting agency, does not employ anyone and is not a party to agreements between families and babysitters.',
        'Owner: {nombre} (Tax ID {nif}), {direccion}. Contact: {email}.',
      ]],
      ['Who can use it', [
        'Only people aged 18 or over. By creating an account you confirm you are, and that your profile details are true.',
        'Each person has a single account and is responsible for what is done with it.',
      ]],
      ['Booking a babysitter and payments', [
        'In the app a family can request a day and hours from a babysitter, and the babysitter can accept or decline. Either of them can cancel before the service.',
        'Cangur does not charge, handle payments or set prices. The price and payment method are agreed directly between the family and the babysitter, outside the app. Rates on profiles are a guide.',
        'The family and the babysitter are responsible for meeting their own legal obligations (for example employment or tax) where applicable.',
      ]],
      ['Safety and certificate', [
        'In Spain, anyone working with children must hold a clear certificate from the Central Sex Offender Register. Babysitters can upload it to Cangur; if we review it and it is correct, their profile shows the "verified" badge.',
        'The badge only means an apparently valid certificate was presented on that date. It is not a guarantee: families should meet the babysitter beforehand and take their own precautions.',
      ]],
      ['Reviews', [
        'Only a family that has booked that babysitter through the app can leave a review, and only once the service has ended. Reviews must be honest and respectful.',
      ]],
      ['What is not allowed', [
        'Lying about your identity, age or experience; harassing, insulting or discriminating; posting sexual, violent or illegal content; using the app for anything other than childcare; sending advertising or spam.',
        'You can report and block anyone. We review reports and may suspend or delete accounts that break these terms. If a child is in danger, call 112.',
      ]],
      ['Liability', [
        'Cangur takes reasonable steps to keep the platform working and safe, but is not liable for what happens during services agreed between families and babysitters, nor for the accuracy of what each person writes on their profile.',
      ]],
      ['Changes and governing law', [
        'If we change these terms, we will announce it in the app. Spanish law applies.',
      ]],
    ],
  },
};
