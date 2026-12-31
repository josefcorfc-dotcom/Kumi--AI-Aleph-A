import { IpAssetRecord, LfppiArticle, LfppiCategory } from '../types';

export const LFPPI_METADATA = {
  title: 'Ley Federal de Protección a la Propiedad Industrial (LFPPI)',
  published: 'DOF 01 de julio de 2020',
  lastReform: 'DOF 15 de enero de 2026',
  authority: 'Instituto Mexicano de la Propiedad Industrial (IMPI)',
  sourceNote:
    'Síntesis de referencia basada en el texto vigente de 99 páginas adjunto por el usuario. No constituye dictamen jurídico, registro oficial ni certificación institucional.',
};

export const PROPONENT_PROFILE = {
  fullName: 'José Francisco Cantoriano Leyva',
  orcid: '0009-0007-6963-1205',
  orcidUrl: 'https://orcid.org/0009-0007-6963-1205',
  rfc: 'CALF8712186T5',
  taxDocStatus: 'Cédula de Identificación Fiscal (SAT — SHCP) aportada por el proponente',
  taxRedactionNote: 'idCIF y código QR fiscal omitidos en la aplicación y en las exportaciones por minimización de datos.',
  networkProvider: 'Telmex Infinitum (enlace residencial de referencia)',
  networkRedactionNote: 'SSID, contraseña WPA y código QR de la red omitidos del código fuente por seguridad.',
  verificationNote: 'Información declarada para fines documentales; no validada en línea contra el SAT ni el IMPI desde esta aplicación.',
};

export const LFPPI_CATEGORIES: Array<{ id: LfppiCategory | 'todas'; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'patentes', label: 'Patentes y Diseños' },
  { id: 'secretos', label: 'Secretos Industriales' },
  { id: 'marcas', label: 'Marcas y Franquicias' },
  { id: 'denominaciones', label: 'Denominaciones' },
  { id: 'sanciones', label: 'Sanciones y Daños' },
  { id: 'reformas', label: 'Reformas 2025–2026' },
];

export const LFPPI_ARTICLES: LfppiArticle[] = [
  {
    id: 'art-1-5',
    articles: 'Arts. 1, 2 y 5 fracc. I',
    title: 'Objeto de la ley y facultad del IMPI para inscribir licencias',
    category: 'patentes',
    summary:
      'La LFPPI es de orden público y observancia general en México; su aplicación administrativa corresponde al IMPI, facultado para inscribir renovaciones, transmisiones y licencias de uso y explotación.',
    keyRules: [
      'Aplica sin perjuicio de los Tratados Internacionales suscritos por México (Art. 1).',
      'Comprende patentes, modelos de utilidad, diseños industriales, esquemas de trazado, marcas, avisos/nombres comerciales, denominaciones de origen, indicaciones geográficas y secretos industriales (Art. 2).',
      'El IMPI tramita e inscribe licencias de uso y explotación y mantiene el registro público (Art. 5 fracc. I y XVIII).',
    ],
    neurobinNote:
      'Cualquier licencia de propiedad industrial de NeuroBIN en México requiere distinguir primero si existe un derecho susceptible de registro ante el IMPI.',
    reformTag: 'Párrafo adicionado en Art. 2 y reformas Art. 5 (DOF 15-01-2026)',
  },
  {
    id: 'art-47',
    articles: 'Art. 47 fracc. I, II, V y VI',
    title: 'Exclusiones de invención: teorías, matemáticas y software',
    category: 'patentes',
    summary:
      'Establece expresamente que ciertas creaciones intelectuales no se consideran invenciones cuando se reclaman exclusivamente como tales en sí mismas.',
    keyRules: [
      'No son invenciones los descubrimientos, las teorías científicas o sus principios (fracc. I).',
      'No son invenciones los métodos matemáticos (fracc. II).',
      'No son invenciones los programas de computación (fracc. V) ni las formas de presentar información (fracc. VI).',
      'Tampoco la yuxtaposición de invenciones conocidas sin modificación funcional no obvia (fracc. VIII).',
    ],
    neurobinNote:
      'Fundamental para NeuroBIN: el postulado conceptual «∞ − n = NeuroBIN», la construcción finita de Cantor y el código fuente en sí mismos quedan fuera de patente como tales; el software se protege por derechos de autor y se licencia bajo esquemas como Apache 2.0.',
  },
  {
    id: 'art-137-140',
    articles: 'Arts. 137–140',
    title: 'Transmisión, gravamen e inscripción de licencias de patentes y registros',
    category: 'patentes',
    summary:
      'Los derechos de una patente, registro (modelo de utilidad, diseño industrial, circuito integrado) o solicitud en trámite pueden transmitirse o licenciarse en términos de la legislación común.',
    keyRules: [
      'Para surtir efectos en perjuicio de terceros, la transmisión o gravamen debe inscribirse en el IMPI (Art. 137).',
      'El titular o el licenciatario pueden inscribir la licencia; pueden agruparse dos o más derechos en una sola promoción si coinciden las partes (Art. 138).',
      'Basta formular la petición conforme al Reglamento (Art. 139). El beneficiario de un gravamen inscrito puede pagar anualidades o renovaciones (Art. 140).',
    ],
    neurobinNote:
      'Si un desarrollo derivado con aplicación industrial concreta fuera patentado en el futuro, la inscripción ante el IMPI da oponibilidad frente a terceros.',
  },
  {
    id: 'art-141-145',
    articles: 'Arts. 141–145',
    title: 'Reglas de vigencia, no exclusividad, defensa y cancelación de licencias',
    category: 'patentes',
    summary:
      'Regula la duración máxima inscribible, el carácter supletoriamente no exclusivo y la legitimación del licenciatario para defender el derecho.',
    keyRules: [
      'Cancelación procede por solicitud conjunta, nulidad/caducidad, término de vigencia u orden judicial (Art. 141).',
      'No se inscribe una licencia si el derecho caducó o si su duración excede la vigencia legal del título (Art. 142).',
      'Salvo pacto en contrario, toda licencia es no exclusiva: el titular conserva el derecho de explotar y otorgar otras licencias (Art. 143).',
      'Salvo estipulación en contrario, el licenciatario puede ejercer acciones legales de protección y su explotación cuenta como del titular (Arts. 144–145).',
    ],
    neurobinNote:
      'Al redactar convenios futuros de piloto o transferencia tecnológica, debe precisarse expresamente exclusividad, territorio, vigencia y facultades procesales.',
  },
  {
    id: 'art-146-153',
    articles: 'Arts. 146–153',
    title: 'Licencias obligatorias y de utilidad pública',
    category: 'patentes',
    summary:
      'Mecanismos no voluntarios de explotación de invenciones patentadas por falta de explotación o por emergencia/seguridad nacional.',
    keyRules: [
      'Licencia obligatoria procedente tras 3 años del otorgamiento o 4 años de la solicitud (lo que ocurra más tarde) sin explotación ni causa justificada; no procede si hubo importación (Art. 146).',
      'Requiere capacidad técnica y económica (Art. 147). El titular tiene 1 año de oportunidad para explotar antes de la primera concesión (Art. 148).',
      'No es exclusiva ni libremente transmisible (Art. 152) y puede revocarse si no se inicia explotación en 2 años (Art. 151).',
      'Licencias de utilidad pública aplican por emergencia, seguridad nacional o enfermedades graves prioritarias; plazo máximo de resolución de 90 días (Art. 153).',
    ],
    neurobinNote:
      'Referencia normativa aplicable únicamente si existiera patente otorgada en México.',
  },
  {
    id: 'art-163-169',
    articles: 'Arts. 163–169',
    title: 'Secretos industriales: confidencialidad y autorización de uso',
    category: 'secretos',
    summary:
      'Protege información de aplicación industrial o comercial confidencial que otorgue ventaja competitiva, siempre que se mantengan medidas suficientes para preservar su acceso restringido.',
    keyRules: [
      'No es secreto industrial la información de dominio público, de fácil acceso en el sector o divulgada por ley/orden judicial (Art. 163 fracc. I).',
      'No hay apropiación indebida en descubrimiento independiente, observación/desmontaje lícito de producto público sin confidencialidad o adquisición legítima (Art. 164).',
      'El controlante legal puede transmitirlo o autorizar su uso a terceros con obligación de no divulgación y cláusulas de confidencialidad específicas (Art. 165).',
      'Quienes tengan acceso por empleo, cargo o asesoría deben guardar reserva (Art. 166). Autoridades deben proteger secretos en procedimientos (Art. 169).',
    ],
    neurobinNote:
      'Aplica a documentación técnica privada o parámetros internos que no se publiquen en código abierto; nunca debe confundirse información pública (como este repositorio o la nota conceptual) con secreto industrial.',
  },
  {
    id: 'art-182-187',
    articles: 'Arts. 182 y 187',
    title: 'Marcas colectivas y de certificación: prohibición de licencia',
    category: 'marcas',
    summary:
      'A diferencia de las marcas individuales, las marcas colectivas y de certificación no admiten licenciamiento ni transmisión libre.',
    keyRules: [
      'La marca colectiva no será objeto de licencia ni transmisible a terceros; su uso se reserva a los miembros de la asociación o sociedad titular (Art. 182).',
      'La marca de certificación no será objeto de licencia; su uso se reserva a personas cuyos productos o servicios cumplan las reglas de uso verificadas por el titular (Art. 187).',
    ],
    neurobinNote:
      'Evita usar el término «licencia de certificación» para referirse a signos distintivos colectivos o certificadores.',
  },
  {
    id: 'art-239-244',
    articles: 'Arts. 239–244 y 257',
    title: 'Licencias de uso de marcas registradas o en trámite',
    category: 'marcas',
    summary:
      'Permite al titular autorizar el uso de una marca a una o más personas para todos o parte de los productos/servicios amparados, mediante convenio.',
    keyRules: [
      'Puede inscribirse ante el IMPI en una sola promoción si coinciden licenciante y licenciatario en múltiples registros (Art. 240).',
      'Los productos o servicios del usuario licenciatario deben tener la misma calidad que los del titular e indicar el nombre del usuario (Art. 242).',
      'El uso por el licenciatario acredita el uso para el titular (Art. 244) y puede defender legalmente el derecho salvo pacto en contrario (Art. 243).',
      'No se inscribe licencia ni transmisión si el registro de marca no se encuentra vigente (Art. 257).',
    ],
    neurobinNote:
      'Antes de licenciar el signo «NeuroBIN» como marca, se requiere realizar búsqueda de anterioridades y verificar si existe registro vigente ante el IMPI.',
  },
  {
    id: 'art-245-249',
    articles: 'Arts. 245–249',
    title: 'Franquicias: licencia de marca con transferencia de conocimientos',
    category: 'marcas',
    summary:
      'Existe franquicia cuando la licencia de uso de marca por escrito se acompaña de transmisión de conocimientos técnicos o asistencia técnica para operación uniforme.',
    keyRules: [
      'El franquiciante debe entregar información sobre el estado de su empresa al menos 30 días previos a la firma del contrato (Art. 245).',
      'El contrato escrito debe cubrir zona geográfica, inversión, inventarios/publicidad, contraprestaciones, capacitación, supervisión, subfranquicia y terminación (Art. 246).',
      'Obligación de confidencialidad durante y después del contrato (Art. 248); prohibición de terminación unilateral sin causa justa o plazo indefinido (Art. 249).',
    ],
    neurobinNote:
      'No aplica mientras no exista una marca registrada y una red comercial estandarizada de operación.',
  },
  {
    id: 'art-268-308',
    articles: 'Arts. 268 y 298–308',
    title: 'Denominaciones de origen e indicaciones geográficas',
    category: 'denominaciones',
    summary:
      'Son bienes nacionales cuyo uso solo se autoriza por el IMPI a quienes acrediten extracción/producción en la zona geográfica y cumplimiento normativo.',
    keyRules: [
      'Vigencia de autorización de uso: 10 años renovables (Art. 301).',
      'El usuario autorizado puede permitir su uso mediante convenio inscrito únicamente a quienes distribuyan o vendan los productos de sus marcas (Art. 308).',
      'Debe incluir las leyendas «Denominación de Origen Protegida» (D.O.P.) o «Indicación Geográfica Protegida» (I.G.P.) (Art. 302).',
    ],
    neurobinNote:
      'Referencia incluida para completitud normativa del Título Quinto; no aplicable directamente al software NeuroBIN.',
  },
  {
    id: 'art-386-409',
    articles: 'Arts. 386, 388, 396–397 y 409',
    title: 'Infracciones por falta de licencia, sanciones y cuantificación de daños',
    category: 'sanciones',
    summary:
      'Tipifica conductas que inducen a error sobre licencias o usan derechos protegidos sin consentimiento ni licencia, y fija parámetros mínimos de indemnización.',
    keyRules: [
      'Infracción administrativa: hacer creer infundadamente que se opera bajo licencia o usar patente, modelo, diseño o marca sin licencia (Art. 386 fracc. II, V–XI, XXI).',
      'Multas hasta 250,000 UMA por conducta, hasta 1,000 UMA adicionales por día que persista y clausura hasta 90 días o definitiva (Art. 388).',
      'Indemnización no inferior al 40% del indicador de valor legítimo; incluye el precio que se hubiera pagado por una licencia (Arts. 396 y 397 fracc. IV).',
      'Para reclamar daños y acciones civiles/mercantiles/penales se requiere haber aplicado las leyendas de protección aplicables o hecho del conocimiento público la protección (Art. 409).',
    ],
    neurobinNote:
      'Respalda la regla de rigor de este proyecto: nunca declarar patentes, registros o licencias institucionales inexistentes en la interfaz o documentación.',
  },
  {
    id: 'reformas-2025-2026',
    articles: 'Arts. 2, 3, 5 y 400 (Transitorios)',
    title: 'Reformas recientes integradas en el texto (2025–2026)',
    category: 'reformas',
    summary:
      'Recoge los dos decretos de reforma más recientes publicados en el PDF adjunto sobre homologación procesal civil e igualdad sustantiva.',
    keyRules: [
      'DOF 14-11-2025 (Arts. 3 y 400): supletoriedad del Código Nacional de Procedimientos Civiles y Familiares (entrada automática el 1 de abril de 2027 a falta de declaratoria previa).',
      'DOF 15-01-2026 (Art. 2 fracc. I párrafo 2.°): autoridades deben garantizar igualdad sustantiva y promover participación efectiva de las mujeres en creación, registro y ejercicio de derechos.',
      'DOF 15-01-2026 (Art. 5 fracc. XVI, XX d/e/f, XXI y XXXII): perspectiva de género en difusión, convenios, programas de transferencia de tecnología y formación especializada.',
    ],
    neurobinNote:
      'Los protocolos de revisión, transferencia de tecnología y licenciamiento futuro deben contemplar accesibilidad e igualdad sustantiva conforme al decreto de enero de 2026.',
    reformTag: 'DOF 14-11-2025 · DOF 15-01-2026',
  },
];

export const DEFAULT_IP_ASSETS: IpAssetRecord[] = [
  {
    id: 'asset-web-code',
    assetName: 'Código fuente del simulador NeuroBIN (Web / Android)',
    assetType: 'Software / Código fuente',
    licenseKind: 'software_apache2',
    licenseLabel: 'Apache License 2.0',
    holder: 'José Francisco Cantoriano Leyva',
    orcidOrRef: 'ORCID 0009-0007-6963-1205',
    lfppiBasis: 'Art. 47 fracc. V LFPPI (no patente como tal; protegido por derechos de autor)',
    status: 'declarado_local',
    termNote: 'Licencia de software abierta y no exclusiva',
    notes: 'Incluye archivos LICENSE y NOTICE integrados en el proyecto. Permite uso, reproducción y distribución bajo los términos Apache-2.0.',
    updatedAt: '2026-12-30',
  },
  {
    id: 'asset-concept',
    assetName: 'Propuesta conceptual «∞ − n = NeuroBIN»',
    assetType: 'Postulado / Marco conceptual',
    licenseKind: 'concept_draft',
    licenseLabel: 'Atribución de autoría / En revisión independiente',
    holder: 'José Francisco Cantoriano Leyva',
    orcidOrRef: 'ORCID 0009-0007-6963-1205',
    lfppiBasis: 'Art. 47 fracc. I y II LFPPI (teorías científicas y métodos matemáticos excluidos de patente)',
    status: 'borrador_revision',
    termNote: 'No constituye identidad demostrada ni derecho de patente otorgado',
    notes: 'Borrador de solicitud de revisión científica y técnica independiente preparado el 12-12-2026; pendiente de destinatario y envío.',
    updatedAt: '2026-12-12',
  },
  {
    id: 'asset-cantor-spec',
    assetName: 'Reconstrucción finita de Cantor y cotas de Hamming (β = 1 − d/m)',
    assetType: 'Especificación matemática',
    licenseKind: 'math_spec',
    licenseLabel: 'Documentación abierta (Apache-2.0 para implementación)',
    holder: 'José Francisco Cantoriano Leyva',
    orcidOrRef: 'ORCID 0009-0007-6963-1205',
    lfppiBasis: 'Art. 47 fracc. II y VI LFPPI',
    status: 'en_evaluacion',
    termNote: 'Requiere especificación versionada y validación reproducible',
    notes: 'Umbrales de referencia H = 0.9998 (⌊m/5000⌋) y ε = 0.9940 (⌊3m/500⌋). Primera diferenciación en m = 167.',
    updatedAt: '2026-12-12',
  },
  {
    id: 'asset-brand',
    assetName: 'Denominación «NeuroBIN»',
    assetType: 'Posible signo distintivo / Marca',
    licenseKind: 'trademark_pending',
    licenseLabel: 'Sin licencia de marca inscrita',
    holder: 'Por verificar titularidad y disponibilidad',
    orcidOrRef: 'IMPI — Búsqueda de anterioridades pendiente',
    lfppiBasis: 'Arts. 170–178, 239–244 y 257 LFPPI',
    status: 'pendiente_busqueda_impi',
    termNote: 'No debe exhibirse ® ni M.R. sin registro otorgado (Arts. 236 y 386 fracc. XVI)',
    notes: 'Requiere búsqueda fonética y figurativa previa para descartar colisiones con marcas homónimas en otros sectores.',
    updatedAt: '2026-12-30',
  },
  {
    id: 'asset-nda-docs',
    assetName: 'Expediente técnico de piloto e información confidencial',
    assetType: 'Documentación reservada / Posible secreto industrial',
    licenseKind: 'trade_secret',
    licenseLabel: 'Reserva de confidencialidad (Arts. 163–166 LFPPI)',
    holder: 'José Francisco Cantoriano Leyva',
    orcidOrRef: 'Control interno — Sin secretos en este repositorio',
    lfppiBasis: 'Arts. 163–169 LFPPI',
    status: 'no_registrado',
    termNote: 'Vigente mientras conserve confidencialidad y medidas de acceso restringido',
    notes: 'Los datos personales y secretos deben excluirse de registros, capturas, exportaciones CSV/JSON y envíos no autorizados.',
    updatedAt: '2026-12-30',
  },
];

export const RIGHT_TERM_LIMITS: Record<
  'patente' | 'modelo_utilidad' | 'diseno_industrial' | 'esquema_trazado' | 'marca' | 'marca_colectiva' | 'marca_certificacion',
  { label: string; years: number; renewable: boolean; maxTotalYears?: number; licensable: boolean; article: string }
> = {
  patente: {
    label: 'Patente de invención',
    years: 20,
    renewable: false,
    licensable: true,
    article: 'Arts. 53, 138 y 142',
  },
  modelo_utilidad: {
    label: 'Modelo de utilidad',
    years: 15,
    renewable: false,
    licensable: true,
    article: 'Arts. 62, 138 y 142',
  },
  diseno_industrial: {
    label: 'Diseño industrial',
    years: 5,
    renewable: true,
    maxTotalYears: 25,
    licensable: true,
    article: 'Arts. 78, 138 y 142',
  },
  esquema_trazado: {
    label: 'Esquema de trazado de circuito integrado',
    years: 10,
    renewable: false,
    licensable: true,
    article: 'Arts. 87, 138 y 142',
  },
  marca: {
    label: 'Marca individual',
    years: 10,
    renewable: true,
    licensable: true,
    article: 'Arts. 178, 239 y 257',
  },
  marca_colectiva: {
    label: 'Marca colectiva',
    years: 10,
    renewable: true,
    licensable: false,
    article: 'Art. 182 (no licenciatable)',
  },
  marca_certificacion: {
    label: 'Marca de certificación',
    years: 10,
    renewable: true,
    licensable: false,
    article: 'Art. 187 (no licenciatable)',
  },
};
