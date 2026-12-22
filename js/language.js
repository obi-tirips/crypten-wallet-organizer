/*
 * Runs before the page is drawn and picks the visitor's language (docs/LANGUAGES.md, "The website"; Crypten's
 * theme.js without its theme or its memory): on the two English pages at the site's top, where a visitor arrives from
 * outside (marked data-detect by WebsitePages), the first of the browser's languages that the organizer has opens that
 * language's page instead. A page in a language's folder is never left by itself — English's en-US/ too, where the
 * menu leads to English —, so a language picked in the menu holds without anything kept in the browser: the site keeps
 * nothing there (website/README.md, "What it promises"). Also closes the language menu on a click elsewhere or Esc.
 */
(function () {
    "use strict";

    // languages:start (the codes of Language.java, in its order: written by WebsitePages, docs/LANGUAGES.md)
    const LANGUAGES = ["ar", "bn-BD", "zh-CN", "nl-NL", "en-US", "fi-FI", "fr-FR", "de-DE", "el-GR", "hi-IN", "hu-HU", "id-ID", "it-IT", "ja-JP", "ko-KR", "ar-LB", "nb-NO", "pl-PL", "pt-BR", "pt-PT", "ro-RO", "ru-RU", "es-ES", "sv-SE", "th-TH", "tr-TR", "ur-PK", "vi-VN"];
    // languages:end

    const root = document.documentElement;

    /** Language.match: the first of the browser's languages the organizer has, by code, else by language; else English. */
    function match(tags) {
        for (const raw of tags) {
            if (!raw) {
                continue;
            }
            const tag = String(raw).trim().replace(/_/g, "-");
            const exact = LANGUAGES.find((code) => code.toLowerCase() === tag.toLowerCase());
            if (exact) {
                return exact;
            }
            const parts = tag.split("-");
            const language = parts[0].toLowerCase();
            const part = parts.slice(1).find((p) => /^[A-Za-z]{2}$/.test(p));
            const region = part ? part.toUpperCase() : "";
            if (language === "pt") {
                return region === "" || region === "BR" ? "pt-BR" : "pt-PT";
            }
            if (language === "ar") {
                return region === "LB" ? "ar-LB" : "ar";
            }
            if (language === "no" || language === "nb" || language === "nn") {
                return "nb-NO";
            }
            const found = LANGUAGES.find((code) => code.split("-")[0] === language);
            if (found) {
                return found;
            }
        }
        return "en-US";
    }

    if (root.hasAttribute("data-detect")) {
        const wanted = match(navigator.languages && navigator.languages.length ? navigator.languages
            : [navigator.language]);
        if (wanted !== "en-US") {
            const page = location.pathname.endsWith("privacy.html") ? "privacy.html" : "";
            location.replace(new URL(wanted + "/" + page + location.hash, location.href).href);
        }
    }

    // A click elsewhere or Esc closes the language menu.
    document.addEventListener("click", (event) => {
        for (const menu of document.querySelectorAll("[data-language-menu][open]")) {
            if (!menu.contains(event.target)) {
                menu.open = false;
            }
        }
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            for (const menu of document.querySelectorAll("[data-language-menu][open]")) {
                menu.open = false;
                menu.querySelector("summary").focus();
            }
        }
    });
}());
