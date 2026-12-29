/*
 * What the page does beyond HTML: the drawn backdrop, the theme switch, the menu on a narrow screen, the tabs (the downloads, the
 * wallets, the contact topics' email templates), the donation QR codes, copying, and the example download links. The page is complete without it: every word, address and link is in the
 * HTML, and every tab's content shows in turn. It loads nothing and sends nothing anywhere. It holds no words of its
 * own: what it says comes from the page's attributes, in the page's language (docs/LANGUAGES.md, "The website").
 */
(function () {
    "use strict";

    const root = document.documentElement;
    root.classList.remove("no-js");
    root.classList.add("js");

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

    /* ---- A short message at the foot of the window, read out by screen readers ---- */

    const toast = $("[data-toast]");
    let toastTimer = 0;
    /* What the toast says, in the page's language: the toast's own attributes. */
    const words = {
        copied: toast ? toast.dataset.sayCopied : "",
        copiedLabel: toast ? toast.dataset.sayCopiedLabel : "",
        refused: toast ? toast.dataset.sayRefused : "",
        example: toast ? toast.dataset.sayExample : ""
    };

    function say(message) {
        if (!toast) {
            return;
        }
        toast.textContent = message;
        toast.classList.add("is-shown");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("is-shown"), 3200);
    }

    /*
     * ---- The theme: the system's (prefers-color-scheme), unless the switch at the bar's end chose the other for this
     * page (data-theme on the root, which the stylesheet's light-dark() colours follow). Nothing is kept in the
     * browser: the next page follows the system again (website/README.md, "What it promises"). ----
     */

    const systemLight = window.matchMedia("(prefers-color-scheme: light)");

    function light() {
        const chosen = root.dataset.theme;
        return chosen ? chosen === "light" : systemLight.matches;
    }

    /*
     * ---- The backdrop: the apps' (deep navy, lighter in the middle, the blue glow from the top right), with a slow
     * field of faint network nodes and the lines between near ones: the networks and wallets the organizer keeps. ----
     */

    const backdrop = (function () {
        const canvas = $("canvas.backdrop");
        const context = canvas && canvas.getContext ? canvas.getContext("2d") : null;
        if (!context) {
            return null;
        }
        const TONES = ["53, 194, 255", "77, 141, 255", "62, 224, 143", "255, 197, 61", "176, 124, 255"];
        /* The light theme's: pale blue paper, the same glow and nodes, a little fainter. */
        const PALETTES = {
            dark: { edge: "#050b1f", middle: "#0a1633", glow: "53, 194, 255", glowAlpha: 0.28, line: "90, 150, 255",
                lineAlpha: 0.16, nodeAlpha: 0.55 },
            light: { edge: "#e9f0fc", middle: "#f6f9ff", glow: "53, 150, 255", glowAlpha: 0.18, line: "30, 80, 170",
                lineAlpha: 0.12, nodeAlpha: 0.45 }
        };
        let width = 0;
        let height = 0;
        let nodes = [];
        let frame = 0;
        let last = 0;

        function seed() {
            const count = Math.round(Math.min(90, Math.max(28, width * height / 24000)));
            nodes = [];
            for (let i = 0; i < count; i++) {
                nodes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.012,
                    vy: (Math.random() - 0.5) * 0.012,
                    r: 1 + Math.random() * 1.6,
                    tone: i % 7 === 0 ? TONES[1 + i % 4] : TONES[0],
                });
            }
        }

        function resize() {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            seed();
        }

        function draw() {
            const colours = light() ? PALETTES.light : PALETTES.dark;
            const base = context.createLinearGradient(0, 0, 0, height);
            base.addColorStop(0, colours.edge);
            base.addColorStop(0.5, colours.middle);
            base.addColorStop(1, colours.edge);
            context.fillStyle = base;
            context.fillRect(0, 0, width, height);
            const reach = Math.max(width, height) * 0.9;
            const glow = context.createRadialGradient(width * 0.85, 0, 0, width * 0.85, 0, reach);
            glow.addColorStop(0, "rgba(" + colours.glow + ", " + colours.glowAlpha + ")");
            glow.addColorStop(1, "rgba(" + colours.glow + ", 0)");
            context.fillStyle = glow;
            context.fillRect(0, 0, width, height);

            const near = 150;
            context.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const d = Math.hypot(a.x - b.x, a.y - b.y);
                    if (d < near) {
                        context.strokeStyle = "rgba(" + colours.line + ", "
                            + (colours.lineAlpha * (1 - d / near)).toFixed(3) + ")";
                        context.beginPath();
                        context.moveTo(a.x, a.y);
                        context.lineTo(b.x, b.y);
                        context.stroke();
                    }
                }
            }
            for (const node of nodes) {
                context.fillStyle = "rgba(" + node.tone + ", " + colours.nodeAlpha + ")";
                context.beginPath();
                context.arc(node.x, node.y, node.r, 0, Math.PI * 2);
                context.fill();
            }
        }

        function step(time) {
            const passed = last ? Math.min(time - last, 64) : 16;
            last = time;
            for (const node of nodes) {
                node.x += node.vx * passed;
                node.y += node.vy * passed;
                if (node.x < -20) { node.x = width + 20; }
                if (node.x > width + 20) { node.x = -20; }
                if (node.y < -20) { node.y = height + 20; }
                if (node.y > height + 20) { node.y = -20; }
            }
            draw();
            frame = requestAnimationFrame(step);
        }

        function moving() {
            return motion.matches && !document.hidden;
        }

        function update() {
            cancelAnimationFrame(frame);
            frame = 0;
            last = 0;
            if (moving()) {
                frame = requestAnimationFrame(step);
            } else {
                draw();
            }
        }

        resize();
        update();
        let resizeTimer = 0;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                resize();
                update();
            }, 120);
        });
        document.addEventListener("visibilitychange", update);
        motion.addEventListener("change", update);
        return { update };
    })();

    /* ---- The theme switch: the sun while the page is dark, the moon while it is light; its words the page's ---- */

    const themeButton = $("[data-theme-toggle]");

    function showTheme() {
        if (!themeButton) {
            return;
        }
        const label = light() ? themeButton.dataset.labelDark : themeButton.dataset.labelLight;
        themeButton.classList.toggle("is-light", light());
        themeButton.setAttribute("aria-label", label);
        themeButton.title = label;
    }

    if (themeButton) {
        themeButton.hidden = false;
        themeButton.addEventListener("click", () => {
            root.dataset.theme = light() ? "dark" : "light";
            showTheme();
            if (backdrop) {
                backdrop.update();
            }
        });
    }
    systemLight.addEventListener("change", () => {
        showTheme();
        if (backdrop) {
            backdrop.update();
        }
    });
    showTheme();

    /* ---- The menu, folded behind a button on a narrow screen ---- */

    const menuButton = $("[data-menu-button]");
    const nav = $("#site-nav");

    function setMenu(open) {
        if (!menuButton || !nav) {
            return;
        }
        nav.classList.toggle("is-open", open);
        menuButton.setAttribute("aria-expanded", String(open));
    }

    if (menuButton && nav) {
        menuButton.hidden = false;
        menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
        $$("a", nav).forEach((link) => link.addEventListener("click", () => setMenu(false)));
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && nav.classList.contains("is-open")) {
                setMenu(false);
                menuButton.focus();
            }
        });
    }

    /* ---- Our apps: the browser opens and closes the panel (README.md, "Our apps"); a card pressed closes it too, so it
       is shut when the visitor comes back ---- */

    const appsPanel = $("[data-apps-panel]");
    if (appsPanel && appsPanel.hidePopover) {
        appsPanel.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                appsPanel.hidePopover();
            }
        });
    }

    /* ---- Tabs: the visitor's system among the downloads, the cryptocurrencies among the wallets ---- */

    function setupTabs(container, first) {
        const list = $('[role="tablist"]', container);
        const tabs = $$('[role="tab"]', list);
        const vertical = list.getAttribute("aria-orientation") === "vertical";
        const panelOf = (tab) => document.getElementById(tab.getAttribute("aria-controls"));

        function select(tab, focus) {
            tabs.forEach((other) => {
                const on = other === tab;
                other.setAttribute("aria-selected", String(on));
                other.tabIndex = on ? 0 : -1;
                panelOf(other).hidden = !on;
            });
            if (focus) {
                tab.focus();
            }
        }

        tabs.forEach((tab, index) => {
            tab.addEventListener("click", () => select(tab, false));
            tab.addEventListener("keydown", (event) => {
                const forward = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight"];
                const back = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft"];
                let to = -1;
                if (forward.includes(event.key)) {
                    to = (index + 1) % tabs.length;
                } else if (back.includes(event.key)) {
                    to = (index - 1 + tabs.length) % tabs.length;
                } else if (event.key === "Home") {
                    to = 0;
                } else if (event.key === "End") {
                    to = tabs.length - 1;
                }
                if (to >= 0) {
                    event.preventDefault();
                    select(tabs[to], true);
                }
            });
        });
        select(tabs.find((tab) => tab.id === first) || tabs[0], false);
    }

    /** The visitor's system, read here and never sent anywhere, to open its downloads first. */
    function visitorSystem() {
        const platform = navigator.userAgentData && navigator.userAgentData.platform || "";
        const agent = navigator.userAgent || "";
        if (/android/i.test(agent)) {
            return "tab-android";
        }
        if (/linux|x11|cros/i.test(platform) || /linux|x11|cros/i.test(agent) && !/windows/i.test(agent)) {
            return "tab-linux";
        }
        return "tab-windows";
    }

    const systems = $('[data-tabs="os"]');
    if (systems) {
        setupTabs(systems, visitorSystem());
    }
    const wallets = $('[data-tabs="wallet"]');
    if (wallets) {
        setupTabs(wallets, null);
    }

    /* The contact topics show their email template; on a narrow screen it is below them, so it comes into view. */
    const mail = $('[data-tabs="mail"]');
    if (mail) {
        setupTabs(mail, null);
        $$('[role="tab"]', mail).forEach((tab) => tab.addEventListener("click", () => {
            const panel = document.getElementById(tab.getAttribute("aria-controls"));
            const box = panel.getBoundingClientRect();
            if (box.top > window.innerHeight - 120 || box.bottom < 0) {
                panel.scrollIntoView({ block: "start", behavior: motion.matches ? "smooth" : "auto" });
            }
        }));
    }

    /* ---- Each wallet's QR code, made from the address shown beside it ---- */

    const walletMenu = $("[data-qr-label]");
    const qrLabel = walletMenu ? walletMenu.dataset.qrLabel : "{name}";
    if (window.OrganizerQr) {
        $$(".wallet").forEach((wallet) => {
            const holder = $("[data-qr]", wallet);
            const address = $(".wallet-address", wallet).textContent.trim();
            const name = $(".wallet-name", wallet).textContent.trim();
            try {
                holder.replaceChildren(window.OrganizerQr.svg(address, qrLabel.replace("{name}", name)));
            } catch (tooLong) {
                holder.hidden = true;
            }
        });
    }

    /* ---- Copying an address, a hash or a fingerprint ---- */

    async function copy(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (refused) {
            // Fall back to selecting it, below.
        }
        const buffer = document.createElement("textarea");
        buffer.value = text;
        buffer.setAttribute("readonly", "");
        buffer.className = "copy-buffer";
        document.body.append(buffer);
        buffer.select();
        let done;
        try {
            done = document.execCommand("copy");
        } catch (refused) {
            done = false;
        }
        buffer.remove();
        return done;
    }

    $$("[data-copy]").forEach((button) => {
        button.hidden = false;
        const label = $("span", button);
        const text = label ? label.textContent : "";
        let restore = 0;
        button.addEventListener("click", async () => {
            const source = $(button.dataset.copy);
            /* A hash shown in groups of eight is copied in one piece, as the hash tools print it. */
            const shown = source ? source.textContent.trim() : "";
            const value = button.hasAttribute("data-copy-joined") ? shown.replace(/\s+/g, "") : shown;
            if (!value) {
                return;
            }
            if (await copy(value)) {
                say(button.dataset.copied || words.copied);
                button.classList.add("is-done");
                if (label) {
                    label.textContent = words.copiedLabel;
                }
                clearTimeout(restore);
                restore = setTimeout(() => {
                    button.classList.remove("is-done");
                    if (label) {
                        label.textContent = text;
                    }
                }, 1800);
            } else {
                say(words.refused);
            }
        });
    });

    /* ---- The download links are examples until the first release ---- */

    $$("[data-example]").forEach((link) => link.addEventListener("click", (event) => {
        event.preventDefault();
        say(words.example);
    }));

    /* ---- The section in view, marked in the menu ---- */

    const links = $$("#site-nav > ul a[href^='#']");
    if ("IntersectionObserver" in window && links.length) {
        const byId = new Map(links.map((link) => [link.getAttribute("href").slice(1), link]));
        const watcher = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    const id = entry.target.dataset.nav || entry.target.id;
                    links.forEach((link) => link.removeAttribute("aria-current"));
                    const link = byId.get(id);
                    if (link) {
                        link.setAttribute("aria-current", "true");
                    }
                }
            }
        }, { rootMargin: "-45% 0px -50% 0px" });
        $$("main section[id]").forEach((section) => watcher.observe(section));
    }

    if (backdrop) {
        backdrop.update();
    }
})();
