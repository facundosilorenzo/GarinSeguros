// Formato: código país + 9 + área + número, sin + ni espacios
const WHATSAPP_NUMBER = '5491157001501';
const waLink = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// ===================================================================
// SEGUROS (se dibujan desde esta lista)
// ===================================================================
const ICONS = {
  auto: '<path d="M3 13l1.6-4.8A2 2 0 0 1 6.5 7h11a2 2 0 0 1 1.9 1.2L21 13"/><rect x="2.5" y="13" width="19" height="5" rx="1.5"/><circle cx="7" cy="18.3" r="1.4"/><circle cx="17" cy="18.3" r="1.4"/>',
  moto: '<circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M8 17.5h5l3-6h3M13 11.5 10.5 8H7"/><path d="M4.5 14.5 8 11.5"/>',
  hogar: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9"/><path d="M9.5 20v-6h5v6"/>',
  comercio: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h1.6M13.4 7H15M9 11h1.6M13.4 11H15M9 15h1.6M13.4 15H15"/>',
  accidentes: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  art: '<rect x="6" y="4" width="12" height="17" rx="1.5"/><path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1"/><path d="M9 11h6M9 15h6M9 8h3"/>',
  consorcios: '<rect x="6" y="2.5" width="12" height="19" rx="1"/><path d="M9 6.5h1.4M13.6 6.5H15M9 10h1.4M13.6 10H15M9 13.5h1.4M13.6 13.5H15M9 17h1.4M13.6 17H15"/>',
  rc: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>'
};
const PRODUCTS = [
  { icon: 'auto', title: 'Auto', text: 'Terceros completo, todo riesgo y coberturas intermedias.', wizard: 'auto' },
  { icon: 'moto', title: 'Moto', text: 'Coberturas para uso particular o comercial.', wizard: 'moto' },
  { icon: 'hogar', title: 'Hogar', text: 'Incendio, robo, responsabilidad civil y contenidos.', msg: 'Hola! Quiero consultar por un seguro de HOGAR.' },
  { icon: 'comercio', title: 'Integral de Comercio', text: 'Protección integral para locales, oficinas y negocios.', msg: 'Hola! Quiero consultar por un seguro Integral de Comercio.' },
  { icon: 'accidentes', title: 'Accidentes personales', text: 'Protección económica ante accidentes dentro y fuera del trabajo.', msg: 'Hola! Quiero consultar por un seguro de ACCIDENTES PERSONALES.' },
  { icon: 'art', title: 'ART / Caución', text: 'Riesgos del trabajo y garantías para empresas.', msg: 'Hola! Quiero consultar por ART / Caución.' },
  { icon: 'consorcios', title: 'Consorcios', text: 'Cobertura integral de edificios y espacios comunes.', msg: 'Hola! Quiero consultar por un seguro de CONSORCIO.' },
  { icon: 'rc', title: 'Responsabilidad Civil', text: 'Daños a terceros por su actividad, negocio o propiedad.', msg: 'Hola! Quiero consultar por un seguro de RESPONSABILIDAD CIVIL.' }
];
const grid = document.getElementById('productGrid');
if (grid) {
  grid.innerHTML = PRODUCTS.map(p => {
    const attrs = p.wizard ? `href="#" data-open-wizard="${p.wizard}"` : `href="#" data-wa-msg="${p.msg}"`;
    const tag = p.wizard ? 'Cotizar online →' : 'Consultar por WhatsApp →';
    return `<a class="product-card" ${attrs} data-in><span class="product-icon"><svg viewBox="0 0 24 24">${ICONS[p.icon]}</svg></span><h3>${p.title}</h3><p>${p.text}</p><span class="tag">${tag}</span></a>`;
  }).join('');
}

// Todo elemento con data-wa-msg se convierte en un link a WhatsApp.
document.querySelectorAll('[data-wa-msg]').forEach(el => {
  el.setAttribute('href', waLink(el.getAttribute('data-wa-msg')));
  el.setAttribute('target', '_blank');
  el.setAttribute('rel', 'noopener');
});

// Escalonado de entrada: cada [data-in] recibe su orden dentro de su vista
document.querySelectorAll('.view').forEach(view => {
  view.querySelectorAll('[data-in]').forEach((el, i) => el.style.setProperty('--i', i));
});

// ===================================================================
// VISTAS: cada sección del menú es una pantalla propia (sin scroll largo)
// ===================================================================
const views = Array.from(document.querySelectorAll('.view'));
const ORDER = views.map(v => v.dataset.view);
const LABELS = { inicio: 'Inicio', cotizar: 'Cotizar', aseguradoras: 'Compañías', nosotros: 'Nosotros', seguros: 'Seguros', contacto: 'Contacto' };
const navLinks = Array.from(document.querySelectorAll('.main-nav a[data-go]'));
const indicator = document.querySelector('.nav-indicator');
const nextHint = document.getElementById('nextHint');
let current = null;
let leaveTimer = null;

function moveIndicator() {
  const active = navLinks.find(a => a.dataset.go === current);
  if (!indicator || !active) return;
  const nav = active.parentElement.getBoundingClientRect();
  const r = active.getBoundingClientRect();
  const mobile = window.matchMedia('(max-width: 860px)').matches;
  const w = mobile ? r.width * 0.5 : r.width - 28;
  const x = r.left - nav.left + (r.width - w) / 2;
  indicator.style.width = `${w}px`;
  indicator.style.transform = `translateX(${x}px)`;
}

function showView(id, { focus = false, instant = false } = {}) {
  if (!ORDER.includes(id)) id = 'inicio';
  if (id === current) return;
  const prevIndex = ORDER.indexOf(current);
  const nextIndex = ORDER.indexOf(id);
  const prev = views.find(v => v.dataset.view === current);
  const next = views.find(v => v.dataset.view === id);

  // vista saliente
  views.forEach(v => v.classList.remove('is-leaving'));
  clearTimeout(leaveTimer);
  if (prev && !instant) {
    prev.classList.remove('is-active', 'from-left', 'from-right');
    prev.classList.add('is-leaving');
    leaveTimer = setTimeout(() => prev.classList.remove('is-leaving'), 340);
  } else if (prev) {
    prev.classList.remove('is-active', 'from-left', 'from-right');
  }
  views.forEach(v => { if (v !== next) { v.inert = true; v.setAttribute('aria-hidden', 'true'); } });

  // vista entrante: entra desde el lado hacia el que se navega
  next.classList.remove('from-left', 'from-right');
  if (prevIndex !== -1) next.classList.add(nextIndex > prevIndex ? 'from-right' : 'from-left');
  next.inert = false;
  next.removeAttribute('aria-hidden');
  next.scrollTop = 0;
  // reinicia las animaciones de entrada
  next.classList.remove('is-active');
  void next.offsetWidth;
  next.classList.add('is-active');

  current = id;
  navLinks.forEach(a => {
    if (a.dataset.go === id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  moveIndicator();

  // "Siguiente" en la barra inferior
  if (nextHint) {
    const n = ORDER[nextIndex + 1];
    nextHint.innerHTML = n ? `<a href="#${n}" data-go="${n}">Siguiente: ${LABELS[n]} <span aria-hidden="true">→</span></a>` : '';
  }

  document.title = id === 'inicio' ? 'Garin Seguros — Productores de seguros' : `${LABELS[id]} — Garin Seguros`;
  if (focus) next.querySelector('h1, h2')?.focus({ preventScroll: true });
}

function go(id, focus = true) {
  if (location.hash !== `#${id}`) history.pushState({ view: id }, '', `#${id}`);
  showView(id, { focus });
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go]');
  if (!link) return;
  e.preventDefault();
  go(link.dataset.go);
});

window.addEventListener('popstate', () => {
  if (quoteModalOpen()) return;
  showView(location.hash.slice(1) || 'inicio', { focus: true });
});
window.addEventListener('hashchange', () => showView(location.hash.slice(1) || 'inicio'));
window.addEventListener('resize', moveIndicator);

// Flechas del teclado: cambiar de sección (si no se está escribiendo)
document.addEventListener('keydown', (e) => {
  if (quoteModalOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest('input, select, textarea')) return;
  const i = ORDER.indexOf(current);
  if (e.key === 'ArrowRight' && i < ORDER.length - 1) go(ORDER[i + 1], false);
  if (e.key === 'ArrowLeft' && i > 0) go(ORDER[i - 1], false);
});

// Vista inicial (sin animación de salida)
showView((location.hash.slice(1) || 'inicio').replace('sobre-nosotros', 'nosotros').replace('productos', 'seguros'), { instant: true });

// ===================================================================
// PANTALLA DE CARGA: 0 → 100 % según lo que realmente carga
// ===================================================================
(function loader() {
  const el = document.getElementById('loader');
  if (!el) { root.classList.remove('is-loading'); return; }
  const num = document.getElementById('loaderNum');
  const fill = document.getElementById('loaderFill');
  const MIN_MS = reduceMotion ? 700 : 2600;   // lo justo para ver la animación del logo
  const MAX_MS = 8000;                         // nunca tapa el sitio más de 8 s
  const start = performance.now();

  const assets = ['assets/fotos/proteccion.webp', 'assets/fotos/asesoramiento.webp', 'assets/fotos/contacto.webp',
    'assets/logos/rivadavia.webp', 'assets/logos/federacion-patronal.webp', 'assets/logos/sancor.webp', 'assets/logos/barbuss-risk.webp'];
  let done = 0;
  const total = assets.length + 1;
  const tick = () => { done++; };
  assets.forEach(src => { const i = new Image(); i.onload = i.onerror = tick; i.src = src; });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);

  let shown = 0;
  function frame(now) {
    const t = Math.min((now - start) / MIN_MS, 1);
    const timeP = 1 - Math.pow(1 - t, 2.2);
    const realP = done / total;
    const timedOut = now - start > MAX_MS;
    const target = timedOut ? 1 : Math.min(timeP, realP < 1 ? Math.min(realP + 0.15, 0.96) : 1);
    shown += (target - shown) * 0.12;
    if (target === 1 && 1 - shown < 0.004) shown = 1;
    const pct = Math.round(shown * 100);
    num.textContent = pct;
    fill.style.transform = `scaleX(${shown})`;
    el.setAttribute('aria-valuenow', pct);
    if (shown < 1) requestAnimationFrame(frame);
    else finish();
  }
  requestAnimationFrame(frame);

  function finish() {
    el.classList.add('is-done');
    setTimeout(() => {
      el.classList.add('is-leaving');
      // el sitio entra mientras la pantalla de carga sube
      setTimeout(() => {
        root.classList.remove('is-loading');
        const v = views.find(x => x.dataset.view === current);
        if (v) { v.classList.remove('is-active'); void v.offsetWidth; v.classList.add('is-active'); }
        moveIndicator();
      }, reduceMotion ? 0 : 250);
      setTimeout(() => { el.classList.add('is-gone'); }, reduceMotion ? 320 : 880);
    }, reduceMotion ? 100 : 420);
  }
})();

// ===================================================================
// BOTÓN FLOTANTE + COOKIES
// ===================================================================
const fabWhatsapp = document.getElementById('fabWhatsapp');
const setFabHidden = (hidden) => fabWhatsapp?.classList.toggle('is-hidden', hidden);

const cookieBanner = document.getElementById('cookieBanner');
if (cookieBanner) {
  let consent = null;
  try { consent = localStorage.getItem('cookieConsent'); } catch (e) {}
  if (!consent) { cookieBanner.hidden = false; setFabHidden(true); }
  const decide = (value) => {
    try { localStorage.setItem('cookieConsent', value); } catch (e) {}
    cookieBanner.hidden = true;
    setFabHidden(false);
  };
  document.getElementById('cookieAccept')?.addEventListener('click', () => decide('accepted'));
  document.getElementById('cookieReject')?.addEventListener('click', () => decide('rejected'));
}

// Contador "+40 años"
function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = target; return; }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / 1200, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
new MutationObserver(() => {
  const v = views.find(x => x.dataset.view === 'nosotros');
  if (v && v.classList.contains('is-active') && !root.classList.contains('is-loading')) v.querySelectorAll('[data-count]').forEach(countUp);
}).observe(document.getElementById('nosotros'), { attributes: true, attributeFilter: ['class'] });

// ===================================================================
// COTIZADOR — wizard de Auto / Moto (3 pasos, termina en WhatsApp)
// ===================================================================
const BRANDS = {
  auto: ['Alfa Romeo', 'Audi', 'BMW', 'BYD', 'Changan', 'Chery', 'Chevrolet', 'Chrysler', 'Citroën', 'Dodge', 'DS', 'Fiat', 'Ford', 'Geely', 'GWM',
    'Haval', 'Honda', 'Hyundai', 'Isuzu', 'JAC', 'Jeep', 'JMC', 'Kia', 'Land Rover', 'Lifan', 'Mercedes-Benz', 'MINI', 'Mitsubishi', 'Nissan',
    'Peugeot', 'RAM', 'Renault', 'SsangYong', 'Subaru', 'Suzuki', 'Toyota', 'Volkswagen', 'Volvo'],
  moto: ['Bajaj', 'Benelli', 'Beta', 'BMW Motorrad', 'Corven', 'Ducati', 'Gilera', 'Guerrero', 'Harley-Davidson', 'Honda', 'Husqvarna', 'Kawasaki', 'Keeway',
    'KTM', 'Mondial', 'Motomel', 'Royal Enfield', 'Suzuki', 'TVS', 'Yamaha', 'Zanella']
};

// Modelos y versiones frecuentes por marca (dataset propio, no oficial).
const MODELS = {
  auto: {
    'Chevrolet': ['Onix LS 1.2', 'Onix LT 1.2', 'Onix LTZ 1.0 Turbo', 'Onix Premier 1.0 Turbo', 'Onix Plus LT', 'Onix Plus LTZ', 'Onix Plus Premier',
      'Cruze LT', 'Cruze Premier', 'Tracker LS', 'Tracker LT', 'Tracker LTZ', 'Tracker Premier', 'S10 LS', 'S10 LT', 'S10 LTZ', 'S10 High Country',
      'Spin LT', 'Spin Premier', 'Prisma LT', 'Prisma LTZ'],
    'Volkswagen': ['Gol Trend Trendline', 'Gol Trend Comfortline', 'Polo Trendline', 'Polo Comfortline', 'Polo Highline',
      'Virtus Trendline', 'Virtus Comfortline', 'Virtus Highline', 'Vento Trendline', 'Vento Highline',
      'T-Cross Trendline', 'T-Cross Comfortline', 'T-Cross Highline', 'Taos Trendline', 'Taos Highline',
      'Amarok Trendline', 'Amarok Comfortline', 'Amarok Highline', 'Amarok V6 Extreme', 'Nivus Comfortline', 'Nivus Highline'],
    'Ford': ['Ka S', 'Ka SE', 'Ka SEL', 'Fiesta S', 'Fiesta SE', 'EcoSport S', 'EcoSport SE', 'EcoSport Titanium', 'EcoSport Storm',
      'Ranger XL', 'Ranger XLS', 'Ranger XLT', 'Ranger Limited', 'Ranger Raptor', 'Territory SE', 'Territory Titanium'],
    'Fiat': ['Cronos Like', 'Cronos Drive', 'Cronos Precision', 'Argo Drive', 'Argo Trekking', 'Argo HGT', 'Mobi Easy', 'Mobi Like', 'Mobi Trekking',
      'Pulse Drive', 'Pulse Audace', 'Pulse Abarth', 'Toro Freedom', 'Toro Volcano', 'Toro Ranch', 'Toro Ultra', 'Strada Endurance', 'Strada Freedom', 'Strada Volcano'],
    'Toyota': ['Corolla XLI', 'Corolla XEI', 'Corolla SEG', 'Corolla Hybrid', 'Corolla Cross XLI', 'Corolla Cross XEI', 'Corolla Cross SEG', 'Corolla Cross Hybrid',
      'Etios X', 'Etios XLS', 'Hilux DX', 'Hilux SR', 'Hilux SRV', 'Hilux SRX', 'Hilux GR-Sport', 'SW4 SR', 'SW4 SRV', 'SW4 Diamond', 'Yaris XS', 'Yaris XLS'],
    'Renault': ['Sandero Life', 'Sandero Zen', 'Sandero Intens', 'Logan Life', 'Logan Zen', 'Kwid Life', 'Kwid Zen', 'Kwid Iconic',
      'Duster Iconic', 'Duster Techroad', 'Duster Iconic Plus', 'Alaskan Intens', 'Alaskan Iconic', 'Stepway Iconic', 'Oroch Iconic'],
    'Peugeot': ['208 Active', '208 Allure', '208 GT', '2008 Active', '2008 Allure', '2008 GT', '3008 Allure', '3008 GT', 'Partner Confort', '408 Allure', '408 GT'],
    'Honda': ['HR-V LX', 'HR-V EX', 'HR-V Touring', 'Civic EX', 'Civic Touring', 'City LX', 'City EX', 'CR-V EXL', 'Fit LX', 'WR-V LX', 'WR-V EX'],
    'Hyundai': ['HB20 Sense', 'HB20 Vision', 'HB20 Diamond', 'Creta Smart', 'Creta Style', 'Creta Prestige', 'Tucson', 'Santa Fe'],
    'Nissan': ['Versa Sense', 'Versa Advance', 'Versa Exclusive', 'Kicks Sense', 'Kicks Advance', 'Kicks Exclusive', 'Frontier S', 'Frontier LE'],
    'Jeep': ['Renegade Sport', 'Renegade Longitude', 'Renegade Trailhawk', 'Compass Longitude', 'Compass Limited', 'Compass Trailhawk', 'Commander Longitude', 'Commander Limited'],
    'Citroën': ['C3 Live', 'C3 Feel', 'C3 Shine', 'C3 Aircross', 'C4 Cactus Live', 'C4 Cactus Feel', 'Berlingo'],
    'Mercedes-Benz': ['Clase A 200', 'Clase A 250', 'Clase C 200', 'GLA 200', 'GLA 250', 'Sprinter', 'Vito'],
    'Mitsubishi': ['L200 GLS', 'L200 GLS-R', 'L200 Outdoor', 'ASX', 'Outlander', 'Eclipse Cross'],
    'Kia': ['Sportage LX', 'Sportage EX', 'Rio', 'Cerato', 'Seltos'],
    'Suzuki': ['Fronx', 'Swift', 'Vitara'],
    'Chery': ['Tiggo 2 Comfort', 'Tiggo 2 Luxury', 'Tiggo 4 Comfort', 'Tiggo 4 Luxury', 'Tiggo 7 Pro', 'Tiggo 8 Pro', 'Arrizo 5'],
    'Changan': ['CS35 Plus', 'CS55 Plus', 'Alsvin', 'Hunter'],
    'Haval': ['H6', 'Jolion', 'H2'],
    'GWM': ['Poer', 'Tank 300', 'Haval H6'],
    'Alfa Romeo': ['Giulia', 'Stelvio'],
    'Audi': ['A3', 'A4', 'Q3', 'Q5'],
    'BMW': ['Serie 1', 'Serie 3', 'X1', 'X3'],
    'BYD': ['Dolphin', 'Song Plus', 'Yuan Plus', 'Han'],
    'Chrysler': ['300C', 'Grand Caravan'],
    'Dodge': ['Journey'],
    'DS': ['DS3', 'DS4', 'DS7'],
    'Geely': ['Coolray', 'Emgrand', 'Azkarra'],
    'Isuzu': ['D-Max', 'MU-X'],
    'JAC': ['T40', 'T60', 'S2', 'e-JS4'],
    'JMC': ['Vigus Pro'],
    'Land Rover': ['Discovery Sport', 'Defender', 'Range Rover Evoque'],
    'Lifan': ['X60', 'Foison'],
    'MINI': ['Cooper', 'Countryman'],
    'RAM': ['1500', '2500', '700'],
    'SsangYong': ['Korando', 'Rexton', 'Musso'],
    'Subaru': ['Forester', 'XV', 'Outback'],
    'Volvo': ['XC40', 'XC60', 'XC90']
  },
  moto: {
    'Honda': ['Wave 110', 'CG 150 Titan', 'CB 190R', 'XR 150', 'Biz 125', 'CB 250 Twister', 'XRE 300'],
    'Yamaha': ['YBR 125', 'FZ 25', 'FZ-S', 'MT-03', 'Crypton', 'XTZ 150', 'XTZ 250 Ténéré'],
    'Zanella': ['ZB 110', 'RX 150', 'Styler 150', 'RX 200', 'ZR 250'],
    'Motomel': ['Blitz 110', 'Skua 200', 'Skua 250', 'S2 125', 'CG150'],
    'Bajaj': ['Rouser NS200', 'Rouser 180', 'Rouser 200', 'Dominar 400', 'Pulsar'],
    'Gilera': ['Smash 110', 'VC 150', 'SMX 200', 'YL 200'],
    'Guerrero': ['Trip 110', 'GXT 200', 'G110', 'TRIAX 150'],
    'Corven': ['Triax', 'Energy 110', 'Hunter 250'],
    'Kawasaki': ['Ninja 300', 'Ninja 400', 'Z400', 'Versys 650'],
    'Suzuki': ['Gixxer 150', 'Gixxer SF 250', 'V-Strom 250', 'Best 125'],
    'KTM': ['Duke 200', 'Duke 390', 'Adventure 390'],
    'Royal Enfield': ['Classic 350', 'Meteor 350', 'Hunter 350'],
    'TVS': ['Apache RTR 160', 'Apache RTR 200', 'Ntorq 125'],
    'Benelli': ['TRK 502', 'Leoncino 500', 'TNT 300'],
    'Beta': ['RR 300', 'Xtrainer'],
    'BMW Motorrad': ['G 310 R', 'F 850 GS'],
    'Ducati': ['Monster', 'Scrambler', 'Panigale'],
    'Harley-Davidson': ['Iron 883', 'Sportster S'],
    'Husqvarna': ['Svartpilen 401', 'Vitpilen 401'],
    'Keeway': ['TX 300', 'K-Light 200'],
    'Mondial': ['HG 200', 'RD 200']
  }
};

const modal = document.getElementById('quoteModal');
let quoteModalOpen = () => false;

if (modal) {
  const panel = modal.querySelector('.quote-modal-panel');
  const modalVehicleType = document.getElementById('modalVehicleType');
  const wizardForm = document.getElementById('quoteWizardForm');
  const steps = Array.from(wizardForm.querySelectorAll('.wizard-step'));
  const stepCurrentEl = document.getElementById('stepCurrent');
  const progressFill = document.getElementById('progressFill');
  const backBtn = document.getElementById('wizardBack');
  const nextBtn = document.getElementById('wizardNext');
  const sendBtn = document.getElementById('wizardSend');
  const summaryEl = document.getElementById('wizardSummary');
  const TOTAL_STEPS = steps.length;
  const OTRA = '__otra__';
  const CURRENT_YEAR = new Date().getFullYear();

  const marcaSelect = document.getElementById('w-marca');
  const marcaOtraWrap = document.getElementById('w-marca-otra-wrap');
  const marcaOtraInput = document.getElementById('w-marca-otra');
  const modeloWrap = document.getElementById('w-modelo-wrap');
  const modeloSelect = document.getElementById('w-modelo');
  const modeloOtraWrap = document.getElementById('w-modelo-otra-wrap');
  const modeloOtraInput = document.getElementById('w-modelo-otra');
  const anioInput = document.getElementById('w-anio');
  const ceroKm = document.getElementById('w-0km');
  anioInput.max = CURRENT_YEAR + 1;

  let currentStep = 1;
  let vehicleType = 'auto';
  let lastTrigger = null;

  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fillOptions(select, values, placeholder) {
    select.innerHTML = `<option value="" disabled selected>${placeholder}</option>` +
      values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('') +
      `<option value="${OTRA}">Otra (no está en la lista)</option>`;
  }

  function resetVehicleFields() {
    fillOptions(marcaSelect, BRANDS[vehicleType], 'Seleccione la marca');
    marcaOtraWrap.hidden = true; marcaOtraInput.value = '';
    modeloWrap.hidden = true; modeloOtraWrap.hidden = true; modeloOtraInput.value = '';
    anioInput.disabled = false;
  }

  marcaSelect.addEventListener('change', () => {
    const marca = marcaSelect.value;
    marcaOtraWrap.hidden = marca !== OTRA;
    if (marca !== OTRA) marcaOtraInput.value = '';
    const models = MODELS[vehicleType][marca];
    if (marca === OTRA) { modeloWrap.hidden = true; modeloOtraWrap.hidden = false; }
    else if (models && models.length) {
      fillOptions(modeloSelect, models, 'Seleccione un modelo');
      modeloWrap.hidden = false; modeloOtraWrap.hidden = true; modeloOtraInput.value = '';
    } else { modeloWrap.hidden = true; modeloOtraWrap.hidden = false; }
  });

  modeloSelect.addEventListener('change', () => {
    modeloOtraWrap.hidden = modeloSelect.value !== OTRA;
    if (modeloSelect.value !== OTRA) modeloOtraInput.value = '';
  });

  // Si es 0 km, el año se completa solo
  ceroKm.addEventListener('change', () => {
    if (ceroKm.checked) { anioInput.value = CURRENT_YEAR; anioInput.disabled = true; }
    else { anioInput.disabled = false; anioInput.value = ''; anioInput.focus(); }
  });

  const getMarca = () => marcaSelect.value === OTRA ? (marcaOtraInput.value.trim() || 'A confirmar') : marcaSelect.value;
  const getModelo = () => (!modeloWrap.hidden && modeloSelect.value && modeloSelect.value !== OTRA) ? modeloSelect.value : (modeloOtraInput.value.trim() || '-');
  const getAnio = () => ceroKm.checked ? `${CURRENT_YEAR} (0 km)` : (anioInput.value || '-');

  function rows() {
    const d = new FormData(wizardForm);
    return [
      ['Vehículo', vehicleType === 'auto' ? 'Auto' : 'Moto'],
      ['Marca', getMarca()],
      ['Modelo', getModelo()],
      ['Año', getAnio()],
      ['Uso', d.get('uso')],
      ['Garage', d.get('garage') ? 'Sí' : 'No'],
      ['GNC', d.get('gnc') ? 'Sí' : 'No'],
      ['Rastreador satelital', d.get('rastreador') ? 'Sí' : 'No'],
      ['Localidad de guarda', d.get('localidad') || '-'],
      ['Nombre', d.get('nombre') || '-'],
      ['Celular', d.get('telefono') || '-'],
      ['Email', d.get('email') || '-']
    ];
  }

  function updateStepUI() {
    steps.forEach(s => { s.hidden = Number(s.dataset.step) !== currentStep; });
    stepCurrentEl.textContent = currentStep;
    progressFill.style.transform = `scaleX(${currentStep / TOTAL_STEPS})`;
    backBtn.hidden = currentStep === 1;
    const last = currentStep === TOTAL_STEPS;
    nextBtn.hidden = last;
    sendBtn.hidden = !last;
    panel.scrollTop = 0;
    if (last) {
      summaryEl.innerHTML = rows().map(([k, v]) => `<div class="summary-row"><span>${k}</span><strong>${esc(v)}</strong></div>`).join('');
      const msg = [`Hola! Quiero cotizar un seguro de ${vehicleType === 'auto' ? 'AUTO' : 'MOTO'}.`]
        .concat(rows().slice(1).filter(([, v]) => v !== '-').map(([k, v]) => `${k}: ${v}`)).join('\n');
      sendBtn.href = waLink(msg);
    }
    const first = steps[currentStep - 1].querySelector('input:not([type=checkbox]):not(:disabled), select');
    if (first && currentStep !== TOTAL_STEPS) first.focus({ preventScroll: true });
    else sendBtn.focus?.({ preventScroll: true });
  }

  function openWizard(type, trigger) {
    lastTrigger = trigger || document.activeElement;
    vehicleType = type;
    modalVehicleType.textContent = type === 'auto' ? 'auto' : 'moto';
    currentStep = 1;
    wizardForm.reset();
    resetVehicleFields();
    modal.hidden = false;
    modal.classList.remove('is-closing');
    document.getElementById('stage').inert = true;
    document.querySelector('.site-header').inert = true;
    setFabHidden(true);
    updateStepUI();
    history.pushState({ cotizador: true, view: current }, '');
  }

  function hideWizard() {
    if (modal.hidden) return;
    modal.classList.add('is-closing');
    document.getElementById('stage').inert = false;
    document.querySelector('.site-header').inert = false;
    setFabHidden(false);
    setTimeout(() => { modal.hidden = true; modal.classList.remove('is-closing'); }, reduceMotion ? 0 : 200);
    lastTrigger?.focus?.({ preventScroll: true });
  }

  function closeWizard() {
    if (modal.hidden) return;
    hideWizard();
    if (history.state?.cotizador) history.back();
  }

  quoteModalOpen = () => !modal.hidden && !modal.classList.contains('is-closing');
  window.addEventListener('popstate', () => { if (!modal.hidden) hideWizard(); });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-open-wizard]');
    if (!el) return;
    e.preventDefault();
    openWizard(el.getAttribute('data-open-wizard'), el);
  });
  modal.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeWizard));

  // Escape cierra; Tab queda dentro del cotizador
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') { closeWizard(); return; }
    if (e.key !== 'Tab') return;
    const f = Array.from(panel.querySelectorAll('button, a[href], input, select')).filter(x => !x.disabled && !x.closest('[hidden]') && x.offsetParent !== null);
    if (!f.length) return;
    const firstEl = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
  });

  backBtn.addEventListener('click', () => { currentStep = Math.max(1, currentStep - 1); updateStepUI(); });

  nextBtn.addEventListener('click', () => {
    const activeStep = steps[currentStep - 1];
    const inputs = Array.from(activeStep.querySelectorAll('input, select')).filter(el => !el.closest('[hidden]') && !el.disabled);
    for (const input of inputs) {
      if (input.type !== 'checkbox' && typeof input.value === 'string' && input.tagName === 'INPUT') input.value = input.value.trim();
      if (!input.checkValidity()) { input.reportValidity(); return; }
    }
    if (currentStep < TOTAL_STEPS) { currentStep++; updateStepUI(); }
  });

  sendBtn.addEventListener('click', () => setTimeout(closeWizard, 300));
}
