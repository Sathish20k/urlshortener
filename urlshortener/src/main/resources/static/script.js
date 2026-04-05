const API_BASE = "http://localhost:8080";

// --- Shorten URL ---
async function shortenUrl() {
    const input = document.getElementById("urlInput");
    const errorEl = document.getElementById("error-msg");
    const resultEl = document.getElementById("result");
    const linkEl = document.getElementById("shortLink");
    const btn = document.getElementById("shortenBtn");

    const url = input.value.trim();

    // Reset UI
    errorEl.classList.add("hidden");
    resultEl.classList.add("hidden");

    if (!url) {
        showError(errorEl, "Please enter a URL.");
        return;
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        showError(errorEl, "URL must start with http:// or https://");
        return;
    }

    btn.textContent = "Shortening...";
    btn.disabled = true;

    try {
        const res = await fetch(`${API_BASE}/api/shorten`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ originalUrl: url }),
        });

        const data = await res.json();

        if (!res.ok) {
            showError(errorEl, data.error || "Something went wrong.");
            return;
        }

        linkEl.textContent = data.shortUrl;
        linkEl.href = data.shortUrl;
        resultEl.classList.remove("hidden");
        document.getElementById("copy-confirm").classList.add("hidden");
    } catch (err) {
        showError(errorEl, "Failed to reach the server. Is it running?");
    } finally {
        btn.textContent = "Shorten";
        btn.disabled = false;
    }
}

// --- Copy to clipboard ---
function copyToClipboard() {
    const url = document.getElementById("shortLink").textContent;
    navigator.clipboard.writeText(url).then(() => {
        const confirm = document.getElementById("copy-confirm");
        confirm.classList.remove("hidden");
        setTimeout(() => confirm.classList.add("hidden"), 2000);
    });
}

// --- Get Stats ---
async function getStats() {
    const input = document.getElementById("statsInput");
    const statsBox = document.getElementById("stats-result");
    const errorEl = document.getElementById("stats-error");

    const code = input.value.trim();

    statsBox.classList.add("hidden");
    errorEl.classList.add("hidden");

    if (!code) {
        showError(errorEl, "Please enter a short code.");
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/stats/${code}`);
        const data = await res.json();

        if (!res.ok) {
            showError(errorEl, data.error || "Short URL not found.");
            return;
        }

        document.getElementById("stat-original").textContent = truncate(data.originalUrl, 50);
        document.getElementById("stat-original").href = data.originalUrl;
        document.getElementById("stat-short").textContent = data.shortUrl;
        document.getElementById("stat-short").href = data.shortUrl;
        document.getElementById("stat-clicks").textContent = data.clickCount;
        document.getElementById("stat-created").textContent = formatDate(data.createdAt);

        statsBox.classList.remove("hidden");
    } catch (err) {
        showError(errorEl, "Failed to reach the server. Is it running?");
    }
}

// --- Enter key support ---
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("urlInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter") shortenUrl();
    });
    document.getElementById("statsInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter") getStats();
    });
});

// --- Helpers ---
function showError(el, msg) {
    el.textContent = msg;
    el.classList.remove("hidden");
}

function truncate(str, n) {
    return str.length > n ? str.slice(0, n) + "…" : str;
}

function formatDate(isoString) {
    if (!isoString) return "N/A";
    return new Date(isoString).toLocaleString();
}