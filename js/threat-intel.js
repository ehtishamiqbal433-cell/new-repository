// CISA publishes the KEV catalog at cisa.gov, but that endpoint doesn't
// send CORS headers, so browsers block direct fetches from it. CISA's
// own GitHub mirror (cisagov/kev-data) has the identical data and stays
// in sync within minutes -- served through jsDelivr's CDN, which does
// support CORS.
const KEV_URL = 'https://cdn.jsdelivr.net/gh/cisagov/kev-data@develop/known_exploited_vulnerabilities.json';
const NVD_URL = 'https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=8';

async function loadKEV() {
  const container = document.getElementById('kevList');
  if (!container) return;
  try {
    const res = await fetch(KEV_URL);
    const data = await res.json();
    const recent = data.vulnerabilities.slice(0, 8);

    container.innerHTML = '';
    recent.forEach(v => {
      const div = document.createElement('div');
      div.className = 'feed-item';
      div.innerHTML = `
        <a href="https://nvd.nist.gov/vuln/detail/${v.cveID}" target="_blank">${v.cveID} — ${v.vulnerabilityName}</a>
        <div class="meta">${v.vendorProject} / ${v.product} · Added to KEV: ${v.dateAdded}</div>
      `;
      container.appendChild(div);
    });
  } catch (err) {
    container.innerHTML = '<p>Could not load live KEV data right now. <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank">View directly on CISA.gov</a></p>';
  }
}

async function loadNVD() {
  const container = document.getElementById('cveList');
  if (!container) return;
  try {
    const res = await fetch(NVD_URL);
    const data = await res.json();

    container.innerHTML = '';
    data.vulnerabilities.forEach(item => {
      const cve = item.cve;
      const desc = cve.descriptions.find(d => d.lang === 'en')?.value || '';
      const div = document.createElement('div');
      div.className = 'feed-item';
      div.innerHTML = `
        <a href="https://nvd.nist.gov/vuln/detail/${cve.id}" target="_blank">${cve.id}</a>
        <div class="meta">${desc.slice(0, 160)}${desc.length > 160 ? '…' : ''}</div>
      `;
      container.appendChild(div);
    });
  } catch (err) {
    container.innerHTML = '<p>Could not load live NVD data right now. <a href="https://nvd.nist.gov/vuln" target="_blank">View directly on NVD</a></p>';
  }
}

loadKEV();
loadNVD();
