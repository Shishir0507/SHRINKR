
const form = document.getElementById("urlForm");
const result = document.getElementById("result");
const message = document.getElementById("message");
const linkList = document.getElementById("linkList");

let links = JSON.parse(localStorage.getItem("links")) || [];

function saveLinks() {
    localStorage.setItem("links", JSON.stringify(links));
}

function getShortUrl(code) {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("code", code);
    return url.href;
}

// Open original URL when a saved short link is visited
const code = new URLSearchParams(location.search).get("code");

if (code) {
    const link = links.find(item => item.shortCode === code);

    if (link) {
        link.clicks = (link.clicks || 0) + 1;
        saveLinks();
        location.replace(link.originalUrl);
    } else {
        message.textContent = "This demo link is not saved in this browser.";
    }
}

function loadLinks() {
    linkList.innerHTML = "";

    if (links.length === 0) {
        linkList.innerHTML = "<p>No links created yet.</p>";
        return;
    }

    links.forEach(link => {
        const item = document.createElement("div");
        item.className = "link-item";

        const anchor = document.createElement("a");
        anchor.href = getShortUrl(link.shortCode);
        anchor.textContent = getShortUrl(link.shortCode);

        const original = document.createElement("p");
        original.textContent = link.originalUrl;

        const clicks = document.createElement("p");
        clicks.textContent = `Clicks: ${link.clicks || 0}`;

        const copy = document.createElement("button");
        copy.textContent = "Copy Link";
        copy.style.marginTop = "12px";

        copy.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(getShortUrl(link.shortCode));
                copy.textContent = "Copied!";
                setTimeout(() => copy.textContent = "Copy Link", 1500);
            } catch {
                message.textContent = "Unable to copy link.";
            }
        });

        item.append(anchor, original, clicks, copy);
        linkList.appendChild(item);
    });
}

form.addEventListener("submit", (e) => {
    e.preventDefault();

    message.textContent = "";
    result.innerHTML = "";

    const originalUrl = document.getElementById("originalUrl").value.trim();
    const customCode = document.getElementById("customCode").value.trim();

    try {
        const url = new URL(originalUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error("Enter a valid URL.");
        }

        const shortCode = customCode || Math.random().toString(36).substring(2, 8);

        if (!/^[a-zA-Z0-9-]+$/.test(shortCode)) {
            throw new Error("Use only letters, numbers and hyphens.");
        }

        if (links.some(link => link.shortCode === shortCode)) {
            throw new Error("This short code already exists.");
        }

        const newLink = {
            originalUrl: url.href,
            shortCode,
            clicks: 0
        };

        links.unshift(newLink);
        saveLinks();
        loadLinks();

        const shortUrl = getShortUrl(shortCode);

        const heading = document.createElement("p");
        heading.textContent = "Your shortened link is ready!";

        const anchor = document.createElement("a");
        anchor.href = shortUrl;
        anchor.textContent = shortUrl;

        const copy = document.createElement("button");
        copy.textContent = "Copy Link";
        copy.style.marginTop = "12px";

        copy.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(shortUrl);
                copy.textContent = "Copied!";
                setTimeout(() => copy.textContent = "Copy Link", 1500);
            } catch {
                message.textContent = "Unable to copy link.";
            }
        });

        result.append(heading, anchor, copy);
        form.reset();

    } catch (err) {
        message.textContent = err.message || "Please enter a valid URL.";
    }
});

loadLinks();
