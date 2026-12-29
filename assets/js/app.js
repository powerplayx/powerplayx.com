(function () {
    "use strict";

    const shell = document.querySelector(".app-shell");

    function closeNav() {
        if (!shell) return;
        shell.classList.remove("nav-open");
        document.body.classList.remove("nav-open");
        const toggle = document.querySelector("[data-toggle-nav]");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
    }

    const navToggle = document.querySelector("[data-toggle-nav]");
    if (navToggle && shell) {
        navToggle.addEventListener("click", () => {
            const isOpen = shell.classList.toggle("nav-open");
            document.body.classList.toggle("nav-open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    document.querySelectorAll("[data-close-nav]").forEach((button) => {
        button.addEventListener("click", closeNav);
    });

    document.querySelectorAll(".nav-item, .brand").forEach((link) => {
        link.addEventListener("click", closeNav);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 980) closeNav();
    });

    // Auto-submit filter/select controls.
    document.querySelectorAll("[data-auto-submit]").forEach((control) => {
        control.addEventListener("change", () => {
            if (control.form) control.form.submit();
        });
    });

    // Flash messages
    document.querySelectorAll("[data-dismiss-flash]").forEach((button) => {
        button.addEventListener("click", () => removeFlash(button.closest("[data-flash]")));
    });

    function removeFlash(element) {
        if (!element) return;
        element.style.transition = "opacity .2s ease, transform .2s ease";
        element.style.opacity = "0";
        element.style.transform = "translateY(-4px)";
        window.setTimeout(() => element.remove(), 200);
    }

    window.setTimeout(() => {
        document.querySelectorAll("[data-flash]").forEach(removeFlash);
    }, 7000);

    // Account menu closes when clicking outside or pressing Escape.
    document.addEventListener("click", (event) => {
        document.querySelectorAll("details.account-menu[open]").forEach((menu) => {
            if (!menu.contains(event.target)) menu.removeAttribute("open");
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        document.querySelectorAll("details.account-menu[open]").forEach((menu) => menu.removeAttribute("open"));
    });

    // Password visibility buttons
    document.querySelectorAll("[data-toggle-password]").forEach((button) => {
        button.addEventListener("click", () => {
            const targetId = button.getAttribute("data-toggle-password");
            const input = document.getElementById(targetId);
            if (!input) return;
            const show = input.type === "password";
            input.type = show ? "text" : "password";
            button.setAttribute("aria-label", show ? "Hide password" : "Show password");
            button.classList.toggle("is-revealed", show);
            const use = button.querySelector("use");
            if (use) use.setAttribute("href", show ? "#i-eye-off" : "#i-eye");
        });
    });

    // Destructive action confirmations
    document.querySelectorAll("[data-confirm]").forEach((control) => {
        control.addEventListener("click", (event) => {
            const message = control.getAttribute("data-confirm") || "Are you sure?";
            if (!window.confirm(message)) {
                event.preventDefault();
                event.stopPropagation();
            }
        });
    });

    // Generic image preview.
    document.querySelectorAll("[data-image-input]").forEach((input) => {
        const previewId = input.getAttribute("data-image-input");
        const preview = document.getElementById(previewId);
        input.addEventListener("change", () => {
            const file = input.files && input.files[0];
            if (!file || !preview) return;
            if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
                if (window.PowerPOSToast) window.PowerPOSToast("Please choose a JPG, PNG or WebP image.", "error");
                input.value = "";
                return;
            }
            const url = URL.createObjectURL(file);
            preview.innerHTML = "";
            const image = document.createElement("img");
            image.src = url;
            image.alt = "Selected product image preview";
            preview.appendChild(image);
            preview.classList.add("has-image");
        });
    });

    // Add the dragging state to drop targets.
    document.querySelectorAll("[data-dropzone]").forEach((zone) => {
        ["dragenter", "dragover"].forEach((eventName) => {
            zone.addEventListener(eventName, (event) => {
                event.preventDefault();
                zone.classList.add("is-dragging");
            });
        });
        ["dragleave", "drop"].forEach((eventName) => {
            zone.addEventListener(eventName, (event) => {
                event.preventDefault();
                zone.classList.remove("is-dragging");
            });
        });
    });

    // Color preset swatches.
    document.querySelectorAll("[data-color-form]").forEach((form) => {
        const colorInput = form.querySelector('input[type="color"]');
        form.querySelectorAll("[data-color-preset]").forEach((button) => {
            button.addEventListener("click", () => {
                const color = button.getAttribute("data-color-preset");
                if (!colorInput || !color) return;
                colorInput.value = color;
                form.querySelectorAll("[data-color-preset]").forEach((item) => {
                    item.classList.toggle("is-selected", item === button);
                });
            });
        });
        if (colorInput) {
            colorInput.addEventListener("input", () => {
                form.querySelectorAll("[data-color-preset]").forEach((item) => item.classList.remove("is-selected"));
            });
        }
    });

    // Add a small "saving" state to forms that opt in.
    document.querySelectorAll("form[data-busy-form]").forEach((form) => {
        form.addEventListener("submit", () => {
            const button = form.querySelector('button[type="submit"]');
            if (!button || button.disabled) return;
            window.setTimeout(() => {
                button.disabled = true;
                button.dataset.originalLabel = button.innerHTML;
                button.innerHTML = '<span class="btn-spinner"></span> Saving…';
            }, 0);
        });
    });

    // Toast helper
    window.PowerPOSToast = function (message, type) {
        const stack = document.getElementById("toast-stack");
        if (!stack) return;
        const toast = document.createElement("div");
        toast.className = "toast is-" + (type || "info");
        const iconName = type === "success" ? "check" : type === "error" ? "alert" : "info";
        toast.innerHTML =
            '<svg class="icon" aria-hidden="true"><use href="#i-' +
            iconName +
            '"></use></svg><span></span>';
        toast.querySelector("span").textContent = message;
        stack.appendChild(toast);
        window.setTimeout(() => {
            toast.classList.add("is-leaving");
            window.setTimeout(() => toast.remove(), 220);
        }, 4200);
    };

    // Demo credential filler on the sign-in screen.
    const fillDemo = document.querySelector("[data-fill-demo]");
    if (fillDemo) {
        fillDemo.addEventListener("click", () => {
            const username = document.getElementById("username");
            const password = document.getElementById("password");
            if (username) username.value = fillDemo.getAttribute("data-username") || "";
            if (password) password.value = fillDemo.getAttribute("data-password") || "";
            if (password) password.focus();
        });
    }
})();


(function () {
    var button = document.getElementById("app-theme-toggle");
    if (!button) return;
    var themes = ["light", "dark", "blue"];
    function apply(theme) {
        if (themes.indexOf(theme) === -1) theme = "light";
        document.documentElement.dataset.theme = theme;
        button.textContent = theme.charAt(0).toUpperCase() + theme.slice(1);
        button.setAttribute("aria-label", "Theme: " + theme + ". Click to change.");
        try { localStorage.setItem("powerpos-theme", theme); } catch (error) {}
    }
    apply(document.documentElement.dataset.theme || "light");
    button.addEventListener("click", function () {
        var current = document.documentElement.dataset.theme || "light";
        apply(themes[(themes.indexOf(current) + 1) % themes.length]);
    });
})();


(function () {
    var button = document.getElementById("app-lang-toggle");
    if (!button) return;
    function getLang() { return (document.cookie.match(/(?:^|;\s*)powerpos_lang=([^;]+)/) || [])[1] || "en"; }
    function update() { button.textContent = getLang() === "th" ? "EN" : "TH"; }
    update();
    button.addEventListener("click", function () {
        var next = getLang() === "th" ? "en" : "th";
        document.cookie = "powerpos_lang=" + next + ";path=/;max-age=31536000;SameSite=Lax";
        window.location.reload();
    });
})();

(function () {
    var button = document.getElementById("app-fullscreen-toggle");
    if (!button) return;
    if (!document.documentElement.requestFullscreen) {
        button.hidden = true;
        return;
    }
    var use = button.querySelector("use");

    function sync() {
        var active = Boolean(document.fullscreenElement);
        button.setAttribute("aria-label", active ? "Exit fullscreen" : "Enter fullscreen");
        button.setAttribute("title", active ? "Exit fullscreen" : "Fullscreen");
        if (use) use.setAttribute("href", active ? "#i-fullscreen-exit" : "#i-fullscreen");
    }

    button.addEventListener("click", function () {
        if (!document.fullscreenElement) {
            var request = document.documentElement.requestFullscreen();
            if (request && request.catch) request.catch(function () {});
        } else if (document.exitFullscreen) {
            var exit = document.exitFullscreen();
            if (exit && exit.catch) exit.catch(function () {});
        }
    });

    document.addEventListener("fullscreenchange", sync);
    sync();
})();