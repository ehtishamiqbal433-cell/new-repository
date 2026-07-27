async function loadThreatFeed() {
    const cisaContainer = document.getElementById('cisa-feed-container') || document.getElementById('threat-feed-container');
    const nvdContainer = document.getElementById('nvd-feed-container');

    // 1. Fetch CISA Known Exploited Vulnerabilities
    if (cisaContainer) {
        try {
            const response = await fetch('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json');
            const data = await response.json();
            const vulnerabilities = data.vulnerabilities.slice(0, 5); // Get top 5 recent

            cisaContainer.innerHTML = vulnerabilities.map(vuln => `
                <div class="threat-card p-3 mb-2 bg-dark border border-secondary rounded">
                    <span class="badge bg-danger">${vuln.cveID}</span>
                    <span class="badge bg-warning text-dark ms-2">CVSS: ${vuln.cvssScore || 'N/A'}</span>
                    <h6 class="text-light mt-2 mb-1">${vuln.vulnerabilityName}</h6>
                    <p class="text-muted small mb-0">${vuln.shortDescription.substring(0, 120)}...</p>
                </div>
            `).join('');
        } catch (error) {
            cisaContainer.innerHTML = '<p class="text-muted">CISA feed currently unavailable.</p>';
        }
    }

    // 2. Fetch Recent CVEs (using CIRCL CVE API)
    if (nvdContainer) {
        try {
            const response = await fetch('https://cve.circl.lu/api/last');
            const cves = await response.json();

            nvdContainer.innerHTML = cves.slice(0, 5).map(cve => `
                <div class="threat-card p-3 mb-2 bg-dark border border-secondary rounded">
                    <span class="badge bg-info text-dark">${cve.id}</span>
                    <p class="text-light small mt-2 mb-0">${cve.summary ? cve.summary.substring(0, 120) : 'No summary available'}...</p>
                </div>
            `).join('');
        } catch (error) {
            nvdContainer.innerHTML = '<p class="text-muted">NVD feed currently unavailable.</p>';
        }
    }
}

document.addEventListener('DOMContentLoaded', loadThreatFeed);
