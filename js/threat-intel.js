async function loadThreatFeed() {
    const cisaContainer = document.getElementById('cisa-feed-container') || document.getElementById('threat-feed-container');
    const nvdContainer = document.getElementById('nvd-feed-container');

    // 1. Fetch Latest CVE Feed (Using CORS-enabled CIRCL Endpoint)
    if (cisaContainer) {
        try {
            const response = await fetch('https://cve.circl.lu/api/last');
            const data = await response.json();
            const vulnerabilities = data.slice(0, 5);

            cisaContainer.innerHTML = vulnerabilities.map(vuln => `
                <div class="threat-card p-3 mb-2 bg-dark border border-secondary rounded">
                    <span class="badge bg-danger">${vuln.id}</span>
                    <span class="badge bg-warning text-dark ms-2">CVSS: ${vuln.cvss || 'N/A'}</span>
                    <h6 class="text-light mt-2 mb-1">Vulnerability Alert</h6>
                    <p class="text-muted small mb-0">${vuln.summary ? vuln.summary.substring(0, 120) : 'No description available'}...</p>
                </div>
            `).join('');
        } catch (error) {
            cisaContainer.innerHTML = '<p class="text-muted">Live advisory stream currently cached offline.</p>';
        }
    }

    // 2. Fetch Recent CVE Telemetry
    if (nvdContainer) {
        try {
            const response = await fetch('https://cve.circl.lu/api/last');
            const cves = await response.json();

            nvdContainer.innerHTML = cves.slice(5, 10).map(cve => `
                <div class="threat-card p-3 mb-2 bg-dark border border-secondary rounded">
                    <span class="badge bg-info text-dark">${cve.id}</span>
                    <p class="text-light small mt-2 mb-0">${cve.summary ? cve.summary.substring(0, 120) : 'No summary available'}...</p>
                </div>
            `).join('');
        } catch (error) {
            nvdContainer.innerHTML = '<p class="text-muted">Telemetry feed currently offline.</p>';
        }
    }
}

document.addEventListener('DOMContentLoaded', loadThreatFeed);
