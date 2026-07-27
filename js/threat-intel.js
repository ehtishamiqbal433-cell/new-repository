async function loadThreatFeed() {
    const container = document.getElementById('threat-feed-container');
    if (!container) return;

    try {
        // Example using a public threat intelligence or advisory API
        const response = await fetch('https://cve.circl.lu/api/last');
        const data = await response.json();

        container.innerHTML = data.slice(0, 5).map(cve => `
            <div class="threat-card p-3 mb-2 bg-dark border border-secondary rounded">
                <span class="badge bg-danger">${cve.id}</span>
                <p class="text-light small mt-1 mb-0">${cve.summary.substring(0, 100)}...</p>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = '<p class="text-muted">Threat telemetry feed offline.</p>';
    }
}
document.addEventListener('DOMContentLoaded', loadThreatFeed);
