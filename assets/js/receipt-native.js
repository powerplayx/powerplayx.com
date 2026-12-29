(function () {
    "use strict";

    const button = document.getElementById("native-print-receipt");
    if (!button) return;

    const windowsClient = window.__POWERPOS_CLIENT__ === "windows";

    const invoke = (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === "function")
        ? window.__TAURI__.core.invoke.bind(window.__TAURI__.core)
        : (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === "function"
            ? window.__TAURI_INTERNALS__.invoke.bind(window.__TAURI_INTERNALS__)
            : (window.AndroidBridge && typeof window.AndroidBridge.invoke === "function"
                ? function (command, args) { window.AndroidBridge.invoke(command, JSON.stringify(args || {})); return Promise.resolve(); }
                : (window.__POWERPOS_CLIENT__ === "linux" ? function () { return Promise.resolve(); } : null)));
    if (!invoke && !windowsClient) return;

    button.hidden = false;
    function sendLocalPrint(link) {
        if (window.__POWERPOS_CLIENT__ === "windows" && window.chrome && window.chrome.webview &&
            typeof window.chrome.webview.postMessage === "function") {
            window.chrome.webview.postMessage({type: "localprint", url: link});
            return;
        }
        window.location.href = link;
    }

    button.addEventListener("click", async () => {
        const saleId = Number(button.dataset.saleId || 0);
        if (!saleId) return;
        button.disabled = true;
        try {
            const response = await fetch("api/native-print.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": window.PowerPOS.csrfToken
                },
                body: JSON.stringify({ shop_id: Number(button.dataset.shopId || window.PowerPOS.shopId), kind: "receipt", sale_id: saleId })
            });
            const data = await response.json().catch(() => null);
            if (!response.ok || !data || !data.ok) {
                throw new Error((data && data.message) || "The receipt could not be prepared for the printer.");
            }
            if (windowsClient) {
                const job = btoa(JSON.stringify({printers: data.printers || [], payload: data.payload}));
                sendLocalPrint("localprint://print?data=" + encodeURIComponent(job));
                window.PowerPOSToast("Receipt sent to " + (data.printers || []).length + " printer(s).", "success");
                return;
            }
            for (const printer of data.printers || []) {
                await invoke("print_raw", {
                    host: printer.host,
                    port: Number(printer.port),
                    data: data.payload
                });
            }
            window.PowerPOSToast("Receipt sent to " + (data.printers || []).length + " printer(s).", "success");
        } catch (error) {
            window.PowerPOSToast(error.message || "The receipt could not be printed.", "error");
        } finally {
            button.disabled = false;
        }
    });
})();
