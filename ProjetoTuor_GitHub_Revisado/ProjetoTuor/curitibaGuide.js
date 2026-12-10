(() => {
    const LS_KEY = "cg_lang";
    let currentLang = localStorage.getItem(LS_KEY) || "pt";
    let currentCategory = "all";
    let searchQuery = "";
    let DATA = null;
    let HOTEIS_DATA = null;

    const IDHOTEL = 1; // ID do hotel para destaque

    const $ = sel => document.querySelector(sel);
    const $$ = sel => document.querySelectorAll(sel);

    const I18N = {
        hero_title: { pt: "Bem-vindo a", en: "Welcome to", es: "Bienvenido a" },
        hero_subtitle: { pt: "Descubra os melhores lugares da cidade", en: "Discover the best places in the city", es: "Descubre los mejores lugares de la ciudad" },
        btn_maps: { pt: "Abrir no Maps", en: "Open in Maps", es: "Abrir en Maps" },
        btn_copy: { pt: "Copiar Endereço", en: "Copy Address", es: "Copiar Dirección" },
        btn_copied: { pt: "Copiado!", en: "Copied!", es: "¡Copiado!" },
        search_placeholder: { pt: "Buscar locais...", en: "Search places...", es: "Buscar lugares..." },
        no_results: { pt: "Nenhum resultado encontrado.", en: "No results found.", es: "Sin resultados." },
        all_categories: { pt: "Todos", en: "All", es: "Todos" },
        loading: { pt: "Carregando locais...", en: "Loading places...", es: "Cargando lugares..." },
        footer_text: { pt: "Guia oficial para visitantes e congressistas", en: "Official guide for visitors and convention-goers", es: "Guía oficial para visitantes y congresistas" },
        cat_parques: { pt: "Parques", en: "Parks", es: "Parques" },
        cat_zoologico: { pt: "Zoológico", en: "Zoo", es: "Zoológico" },
        cat_shoppings: { pt: "Shoppings", en: "Shopping Malls", es: "Centros Comerciales" },
        cat_agencia_viagem: { pt: "Agência de Viagem", en: "Travel Agency", es: "Agencia de Viajes" },
        cat_farmacia: { pt: "Farmácias", en: "Pharmacies", es: "Farmacias" },
        cat_outro: { pt: "Outro", en: "Other", es: "Otro" },
        cat_restaurantes: { pt: "Restaurantes", en: "Restaurants", es: "Restaurantes" },
        results_count: {
            pt: (n) => `${n} local${n !== 1 ? "is" : ""} encontrado${n !== 1 ? "s" : ""}`,
            en: (n) => `${n} place${n !== 1 ? "s" : ""} found`,
            es: (n) => `${n} lugar${n !== 1 ? "es" : ""} encontrado${n !== 1 ? "s" : ""}`,
        },
    };

    function t(key) {
        const entry = I18N[key];
        if (!entry) return key;
        const val = entry[currentLang] || entry["pt"] || key;
        return typeof val === "function" ? val : val;
    }

    function localName(obj) {
        if (!obj) return "";
        return obj[currentLang] || obj["pt"] || "";
    }

    function getCategoryLabel(catKey) {
        const normalizedKey = catKey.toLowerCase();
        const translated = t("cat_" + normalizedKey);
        return translated !== "cat_" + normalizedKey ? translated : catKey;
    }

    // ── Language Switcher ──
    function buildLangSwitcher() {
        $$(".lang-btn").forEach(btn => {
            const lang = btn.dataset.lang;
            btn.classList.toggle("active", lang === currentLang);
            btn.onclick = () => {
                currentLang = lang;
                localStorage.setItem(LS_KEY, lang);
                buildLangSwitcher();
                renderAll();
            };
        });
    }

    // ── Category Pills ──
    function buildCategoryPills() {
        if (!DATA) return;
        const container = $("#categoryPills");
        container.innerHTML = "";

        const allBtn = makePill("all", "✨", t("all_categories"));
        container.appendChild(allBtn);

        Object.entries(DATA).forEach(([catKey, cat]) => {
            const label = getCategoryLabel(catKey);
            container.appendChild(makePill(catKey, cat.icon, label));
        });
    }

    function makePill(key, icon, label) {
        const btn = document.createElement("button");
        btn.className = "pill" + (key === currentCategory ? " active" : "");
        btn.innerHTML = `${icon} ${label}`;
        btn.addEventListener("click", () => {
            currentCategory = key;
            searchQuery = "";
            $("#searchInput").value = "";
            buildCategoryPills();
            renderCards();
        });
        return btn;
    }

    // ── Cards ──
    function getAllPlaces() {
        if (!DATA) return [];
        const places = [];
        Object.entries(DATA).forEach(([catKey, cat]) => {
            cat.places.forEach(place => {
                places.push({ ...place, catKey, catIcon: cat.icon });
            });
        });
        return places;
    }

    function renderCards() {
        const grid = $("#cardsGrid");
        const countEl = $("#resultsCount");
        grid.innerHTML = "";

        const q = searchQuery.toLowerCase().trim();

        let places = getAllPlaces();

        if (currentCategory !== "all") {
            places = places.filter(p => p.catKey === currentCategory);
        }

        if (q) {
            places = places.filter(p => {
                const name = localName(p.name).toLowerCase();
                const desc = localName(p.description).toLowerCase();
                const addr = (p.address || "").toLowerCase();
                return name.includes(q) || desc.includes(q) || addr.includes(q);
            });
        }

        const countFn = I18N.results_count[currentLang] || I18N.results_count["pt"];
        countEl.textContent = countFn(places.length);

        if (!places.length) {
            grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔍</div><p>${t("no_results")}</p></div>`;
            return;
        }

        places.forEach((place, i) => {
            grid.appendChild(buildCard(place, i));
        });
    }

    function buildCard(place, idx) {
        const card = document.createElement("div");
        card.className = "card";
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", localName(place.name));

        const catLabel = getCategoryLabel(place.catKey);
        const photo = (place.photos && place.photos[0]) || null;

        const imageHtml = photo
            ? `<div class="card-image-wrap"><img src="${photo}" alt="${localName(place.name)}" loading="lazy" /><span class="card-category-tag">${place.catIcon} ${catLabel}</span></div>`
            : `<div class="card-image-wrap"><div class="card-emoji-fallback">${place.catIcon}</div><span class="card-category-tag">${catLabel}</span></div>`;

        card.innerHTML = `
            ${imageHtml}
            <div class="card-body">
                <h3 class="card-name">${localName(place.name)}</h3>
                <p class="card-address">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span>${place.address}</span>
                </p>
            </div>`;

        card.addEventListener("click", () => openModal(place));
        card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") openModal(place); });

        return card;
    }

    // ── Modal ──
    function openModal(place) {
        const backdrop = $("#modalBackdrop");
        const catLabel = getCategoryLabel(place.catKey);

        $("#modalCategory").textContent = `${place.catIcon} ${catLabel}`;
        $("#modalTitle").textContent = localName(place.name);
        $("#modalAddressText").textContent = place.address;
        $("#modalDescription").textContent = localName(place.description);

        const hoursEl = $("#modalHours");
        hoursEl.innerHTML = "";

        const btnMaps = $("#btnMaps");
        btnMaps.onclick = () => window.open(place.mapsUrl, "_blank", "noopener,noreferrer");
        btnMaps.querySelector("[data-i18n='modal.openMaps']").textContent = t("btn_maps");

        const btnCopy = $("#btnCopy");
        const copySpan = btnCopy.querySelector("[data-i18n='modal.copyAddress']");
        copySpan.textContent = t("btn_copy");
        btnCopy.classList.remove("copied");
        btnCopy.onclick = () => {
            navigator.clipboard.writeText(place.address).then(() => {
                copySpan.textContent = t("btn_copied");
                btnCopy.classList.add("copied");
                showToast(t("btn_copied"));
                setTimeout(() => {
                    copySpan.textContent = t("btn_copy");
                    btnCopy.classList.remove("copied");
                }, 2000);
            });
        };

        backdrop.classList.add("open");
        document.body.style.overflow = "hidden";

        setTimeout(() => backdrop.querySelector(".modal-card")?.focus(), 50);
    }

    function closeModal() {
        const backdrop = $("#modalBackdrop");
        backdrop.classList.remove("open");
        document.body.style.overflow = "";
    }

    function setupModal() {
        const backdrop = $("#modalBackdrop");
        const closeBtn = $("#modalClose");

        closeBtn.addEventListener("click", closeModal);

        backdrop.addEventListener("click", e => {
            if (e.target === backdrop) closeModal();
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") closeModal();
        });
    }

    // ── Toast ──
    function showToast(msg) {
        const toast = $("#toast");
        toast.textContent = msg;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2200);
    }

    // ── Search ──
    function setupSearch() {
        const input = $("#searchInput");
        input.placeholder = t("search_placeholder");
        input.addEventListener("input", e => {
            searchQuery = e.target.value;
            renderCards();
        });
    }

    function renderAll() {
        const heroTitle = $(".hero-title");
        if (heroTitle) heroTitle.innerHTML = `${t("hero_title")} <br> Curitiba`;

        const subtitle = $("[data-i18n='hero.subtitle']");
        if (subtitle) subtitle.textContent = t("hero_subtitle");

        const searchInput = $("#searchInput");
        if (searchInput) searchInput.placeholder = t("search_placeholder");

        const footer = $("[data-i18n='footer.text']");
        if (footer) footer.textContent = t("footer_text");

        buildCategoryPills();
        renderCards();
        if (HOTEIS_DATA) setupHeroHotel(HOTEIS_DATA);
    }

    // ── Hero Hotel ──
    function setupHeroHotel(hoteisData) {
        if (!hoteisData || !hoteisData.hoteis) return;
        const hotel = hoteisData.hoteis.places.find(h => String(h.id) === String(IDHOTEL));
        if (!hotel) return;

        const heroSection = $("#heroSection");
        const photo = (hotel.photos && hotel.photos[0]) || null;
        if (photo) {
            heroSection.style.backgroundImage = `url("${photo}")`;
        }

        const btnMaps = $("#heroBtnMaps");
        if (btnMaps) {
            btnMaps.querySelector("[data-i18n='modal.openMaps']").textContent = t("btn_maps");
            btnMaps.onclick = () => window.open(hotel.mapsUrl, "_blank", "noopener,noreferrer");
        }

        const btnCopy = $("#heroBtnCopy");
        if (btnCopy) {
            const copySpan = btnCopy.querySelector("[data-i18n='modal.copyAddress']");
            copySpan.textContent = t("btn_copy");
            btnCopy.classList.remove("copied");
            btnCopy.onclick = () => {
                navigator.clipboard.writeText(hotel.address).then(() => {
                    copySpan.textContent = t("btn_copied");
                    btnCopy.classList.add("copied");
                    showToast(t("btn_copied"));
                    setTimeout(() => {
                        copySpan.textContent = t("btn_copy");
                        btnCopy.classList.remove("copied");
                    }, 2000);
                });
            };
        }
    }

    // ── Filters Pin Toggle ──
    function setupFiltersToggle() {
        const section = $(".filters-section");
        const toggle = $("#pillsToggle");
        if (!section || !toggle) return;

        toggle.addEventListener("click", () => {
            const pinned = section.classList.toggle("pinned");
            toggle.classList.toggle("active", pinned);
            toggle.setAttribute("aria-pressed", pinned ? "true" : "false");
        });
    }

    // ── Init ──
    async function init() {
        setupModal();
        buildLangSwitcher();
        setupSearch();
        setupFiltersToggle();

        try {
            const res = await fetch("Dados.json");
            DATA = await res.json();
        } catch {
            const grid = $("#cardsGrid");
            grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><p>Erro ao carregar os dados.</p></div>`;
            return;
        }

        try {
            const hRes = await fetch("Hoteis.json");
            const hoteisData = await hRes.json();
            HOTEIS_DATA = hoteisData;
            setupHeroHotel(hoteisData);
        } catch {
            // hero hotel optional, fail silently
        }

        renderAll();
    }

    document.addEventListener("DOMContentLoaded", init);
})();