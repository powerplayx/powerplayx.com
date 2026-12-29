(function () {
    "use strict";

    const form = document.getElementById("import-form");
    if (!form) return;

    const input = document.getElementById("import-images");
    const preview = document.getElementById("import-preview");
    const submit = document.getElementById("import-submit");
    const errorBox = document.getElementById("import-client-error");
    const categorySelect = document.getElementById("category_id");
    const targetPath = document.getElementById("target-path");
    const maxFiles = Number(form.dataset.maxFiles) || 20;
    const maxBytes = Number(form.dataset.maxBytes) || 2097152;
    const shopCode = form.dataset.shopCode || "shop";

    let selectedFiles = [];
    let hasClientError = false;

    function formatMoney(value) {
        return (
            (window.PowerPOS.currency || "฿") +
            Number(value).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })
        );
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function categorySlug() {
        const option = categorySelect ? categorySelect.options[categorySelect.selectedIndex] : null;
        return option ? option.dataset.slug || "category" : "category";
    }

    function updateTarget() {
        if (targetPath) {
            targetPath.textContent = `store/${shopCode}/${categorySlug()}/`;
        }
    }

    function parseFilename(filename) {
        const result = { ok: false, error: "", barcode: "", description: "", qty: 0, unit: "", price1: 0, price2: 0, price3: 0 };
        const clean = String(filename || "").split(/[\\/]/).pop();
        if (!/\.(jpe?g)$/i.test(clean)) {
            result.error = "Not a JPG file";
            return result;
        }
        const base = clean.replace(/\.(jpe?g)$/i, "");
        const parts = base.split("_");
        if (parts.length !== 6 && parts.length !== 7) {
            result.error = "Use 6 or 7 underscore fields — spaces, not underscores, in the description";
            return result;
        }

        const barcode = (parts[0] || "").trim();
        const description = (parts[1] || "").replace(/\s+/g, " ").trim();
        if (!/^[A-Za-z0-9][A-Za-z0-9.-]{0,63}$/.test(barcode)) {
            result.error = "Invalid barcode";
            return result;
        }
        if (!description) {
            result.error = "Missing description";
            return result;
        }

        const qtyRaw = parts[2];
        const unit = parts.length === 7 ? (parts[3] || "").trim() : "";
        const priceOffset = parts.length === 7 ? 4 : 3;
        const readNumber = (value) => {
            const cleaned = String(value == null ? "" : value).replace(/,/g, "").trim();
            return cleaned === "" ? NaN : Number(cleaned);
        };
        const qty = readNumber(qtyRaw);
        const prices = [parts[priceOffset], parts[priceOffset + 1], parts[priceOffset + 2]].map(readNumber);

        if (!Number.isFinite(qty) || qty < -99999999 || qty > 99999999) {
            result.error = "Invalid quantity";
            return result;
        }
        if (prices.some((value) => !Number.isFinite(value) || value < 0)) {
            result.error = "Invalid price";
            return result;
        }

        result.ok = true;
        result.barcode = barcode;
        result.description = description;
        result.qty = qty;
        result.unit = unit;
        result.price1 = prices[0];
        result.price2 = prices[1];
        result.price3 = prices[2];
        return result;
    }

    function setClientError(message) {
        hasClientError = Boolean(message);
        if (!errorBox) return;
        errorBox.querySelector("span").textContent = message || "";
        errorBox.classList.toggle("is-hidden", !message);
        if (submit) submit.disabled = Boolean(message);
    }

    function renderPreview() {
        updateTarget();
        if (!selectedFiles.length) {
            preview.innerHTML = "";
            preview.classList.add("is-hidden");
            setClientError("");
            return;
        }

        let firstError = "";
        if (selectedFiles.length > maxFiles) {
            firstError = `Choose up to ${maxFiles} images at once.`;
        }

        const rows = selectedFiles.map((file) => {
            const parsed = parseFilename(file.name);
            let error = parsed.error;
            if (!error && file.size > maxBytes) {
                error = `Larger than ${(maxBytes / 1048576).toFixed(1)} MB`;
            }
            if (!firstError && error) firstError = `${file.name}: ${error}`;
            const size = (file.size / 1024).toFixed(0);
            const target = `store/${shopCode}/${categorySlug()}/${file.name}`;

            return `
                <div class="import-file">
                    <span class="import-file-icon"><svg class="icon" aria-hidden="true"><use href="#i-image"></use></svg></span>
                    <span class="import-file-copy">
                        <strong>${escapeHtml(file.name)}</strong>
                        <small>${
                            parsed.ok
                                ? `${escapeHtml(parsed.barcode)} · ${escapeHtml(parsed.description)} · ${parsed.qty}${parsed.unit ? ' ' + escapeHtml(parsed.unit) : ''} · ${formatMoney(parsed.price1)}`
                                : escapeHtml(error)
                        }</small>
                        <small class="mono">${escapeHtml(target)}</small>
                    </span>
                    <span class="import-file-status">
                        <span class="badge ${parsed.ok && !error ? "badge-green" : "badge-red"}">${
                            parsed.ok && !error ? `${size} KB` : "Check"
                        }</span>
                    </span>
                </div>`;
        });

        preview.innerHTML = rows.join("");
        preview.classList.remove("is-hidden");
        setClientError(firstError);
    }

    function acceptFiles(fileList) {
        selectedFiles = Array.from(fileList || []);
        renderPreview();
    }

    if (input) {
        input.addEventListener("change", () => acceptFiles(input.files));
    }

    if (categorySelect) {
        categorySelect.addEventListener("change", () => {
            updateTarget();
            if (selectedFiles.length) renderPreview();
        });
    }

    if (form) {
        form.addEventListener("submit", (event) => {
            if (hasClientError) {
                event.preventDefault();
                if (errorBox) errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    }

    updateTarget();
})();
