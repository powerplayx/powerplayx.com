(function () {
    "use strict";
    const button = document.getElementById("printer-native-test");
    if (!button) return;
    const invoke = window.__TAURI__ && window.__TAURI__.core;
    const windowsClient = window.__POWERPOS_CLIENT__ === "windows";
    if (!invoke && !windowsClient) return;
    button.hidden = false;
    const serverButton = button.closest('form') ? button.closest('form').querySelector('button[type=submit]') : null;
    if (serverButton) serverButton.hidden = true;
    function sendLocalPrint(link) {
        if (window.__POWERPOS_CLIENT__ === "windows" && window.chrome && window.chrome.webview &&
            typeof window.chrome.webview.postMessage === "function") {
            window.chrome.webview.postMessage({type: "localprint", url: link});
            return;
        }
        window.location.href = link;
    }

    button.addEventListener("click", async () => {
        if (button.disabled) return;
        button.disabled = true;
        try {
            const response = await fetch("api/native-kitchen.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {"Content-Type": "application/json", "Accept": "application/json", "X-CSRF-Token": window.PowerPOS.csrfToken},
                body: JSON.stringify({shop_id: Number(window.PowerPOS.shopId), kind: "test"})
            });
            const data = await response.json().catch(() => null);
            if (!response.ok || !data || !data.ok) throw new Error((data && data.message) || "The test ticket could not be prepared.");
            const link = "localprint://print?data=" + encodeURIComponent(btoa(JSON.stringify({printers: data.printers, payload: data.payload})));
            sendLocalPrint(link);
        } catch (error) {
            window.PowerPOSToast(error.message || "The test ticket could not be printed.", "error");
        } finally {
            button.disabled = false;
        }
    });
})();
