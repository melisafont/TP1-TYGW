/* ─────────────────────────────────────────────
  FRASES
───────────────────────────────────────────── */
const quotes = [
  {
    text: '"El único sistema verdaderamente seguro es aquel que está apagado, encerrado en cemento y sellado en una habitación con guardias armados." — Gene Spafford',
    style: 'style-1'
  },
  {
    text: '"En ciberseguridad, la pregunta no es si serás atacado, sino cuándo." — Robert Mueller',
    style: 'style-2'
  },
  {
    text: '"Conoce al enemigo y conócete a ti mismo; en cien batallas no correrás peligro." — Sun Tzu',
    style: 'style-3'
  }
];

function showRandomQuote() {
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  const el = document.getElementById('quote-display');
  if (!el) return;
  el.textContent = q.text;
  el.className = 'quote-text ' + q.style;
}

/* ─────────────────────────────────────────────
    TOGGLE
───────────────────────────────────────────── */
function showSection(name, anchor) {
  document.querySelectorAll('main > section').forEach(section => {
    section.style.display = 'none';
  });

  document.querySelectorAll('nav a').forEach(a => {
    a.classList.remove('active');
  });

  const target = document.getElementById('section-' + name);
  if (target) {
    target.style.display = 'block';
  }

  if (anchor) {
    anchor.classList.add('active');
  }

  if (name === 'api2') {
    loadAPI2();
  }
}


document.addEventListener('DOMContentLoaded', () => {

  showRandomQuote();

  const input = document.getElementById('vulners-input');
  if (input) {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        loadAPI1();
      }
    });
  }

});

/* ─────────────────────────────────────────────
   CVSS 
───────────────────────────────────────────── */
function scoreColor(score) {
  if (score >= 9) return '#ff2244';
  if (score >= 7) return '#ff6600';
  if (score >= 4) return '#ffaa00';
  if (score > 0)  return '#39ff14';
  return '#888';
}

function scoreLabel(score) {
  if (score >= 9) return 'CRITICO';
  if (score >= 7) return 'ALTO';
  if (score >= 4) return 'MEDIO';
  if (score > 0)  return 'BAJO';
  return 'N/A';
}
/* ─────────────────────────────────────────────
   API 1 
───────────────────────────────────────────── */
async function loadAPI1() {

  const queryInput =
    document.getElementById('vulners-input');

  const container =
    document.getElementById('api1-content');

  if (!queryInput || !container) return;

  const query = queryInput.value.trim();

  if (!query) return;

  container.innerHTML = `
    <div class="loading-box">
      <div class="spinner"></div>
      Buscando vulnerabilidades...
    </div>
  `;

  try {

    const response = await fetch(
      `https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    renderNVDResults(
      container,
      data.vulnerabilities || []
    );

  } catch (error) {

    console.error(error);

    container.innerHTML = `
      <div class="err">
        Error consultando NVD<br><br>
        ${error.message}
      </div>
    `;
  }
}

function renderNVDResults(container, vulnerabilities) {

  if (!vulnerabilities.length) {

    container.innerHTML = `
      <div class="safe-box">
        No se encontraron resultados
      </div>
    `;

    return;
  }

  let html = `<div class="cards-grid">`;

  vulnerabilities.slice(0, 10).forEach(item => {

    const cve = item.cve;

    const id =
      cve?.id || 'N/A';

    const description =
      cve?.descriptions?.find(
        d => d.lang === 'en'
      )?.value || 'Sin descripción';

    const metrics =
      cve?.metrics?.cvssMetricV31?.[0] ||
      cve?.metrics?.cvssMetricV30?.[0];

    const score =
      metrics?.cvssData?.baseScore || 0;

    const color = scoreColor(score);
    const label = scoreLabel(score);

    html += `
      <div class="card">

        <h3 style="color:${color}">
          ${id}
        </h3>

        <p style="margin-top:1rem">
          ${description}
        </p>

        <p style="
          margin-top:1rem;
          color:${color};
          font-weight:bold;
        ">
          CVSS: ${score} (${label})
        </p>

      </div>
    `;
  });

  html += `</div>`;

  container.innerHTML = html;
}



/* ─────────────────────────────────────────────
   API 2
───────────────────────────────────────────── */

async function loadAPI2() {
  const container = document.getElementById('api2-content');
  if (!container) return;

  container.innerHTML = `
    <div class="loading-box">
      <div class="spinner"></div>
      Cargando noticias de ciberseguridad...
    </div>
  `;

  try {

    
    const response = await fetch(
      'https://api.rss2json.com/v1/api.json?rss_url=https://feeds.feedburner.com/TheHackersNews'
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    renderCyberNews(container, data.items);

  } catch (error) {

    console.error(error);

    container.innerHTML = `
      <div class="err">
        Error cargando noticias<br><br>
        ${error.message}
      </div>
    `;
  }
}

/* ─────────────────────────────────────────────
   RENDER CYBER NEWS
───────────────────────────────────────────── */

function renderCyberNews(container, news) {

  if (!news || news.length === 0) {

    container.innerHTML = `
      <div class="safe-box">
        No hay noticias disponibles
      </div>
    `;

    return;
  }

  let html = `<div class="cards-grid">`;

  news.slice(0, 10).forEach(article => {

    const title = article.title || 'Sin título';

    const date = article.pubDate
      ? new Date(article.pubDate).toLocaleString('es-AR')
      : '';

    const description = article.description
      ? article.description
          .replace(/<[^>]+>/g, '')
          .slice(0, 180) + '...'
      : 'Sin descripción';

    const link = article.link || '#';

    html += `
      <div class="card">

        <h3>
          <a href="${link}" target="_blank" style="color:#00ffe7">
            ${title}
          </a>
        </h3>

        <p style="margin-top:1rem">
          ${description}
        </p>

        <p style="
          margin-top:1rem;
          font-size:.85rem;
          color:#39ff14
        ">
          ${date}
        </p>

      </div>
    `;
  });

  html += `</div>`;

  container.innerHTML = html;
}

/* ─────────────────────────────────────────────
   AUTO REFRESH NEWS
───────────────────────────────────────────── */

setInterval(() => {

  const section = document.getElementById('section-api2');

  if (!section) return;

  if (section.style.display !== 'none') {
    loadAPI2();
  }

}, 60000);
