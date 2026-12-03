
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTLƏR
    const cards = document.querySelectorAll(".network-card");
    const searchInput = document.getElementById("searchInput");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const emptyMessage = document.getElementById("emptyMessage");

    const themeToggle = document.getElementById("themeToggle");

    const totalPlatforms = document.getElementById("totalPlatforms");
    const favoriteCount = document.getElementById("favoriteCount");
    const visibleCount = document.getElementById("visibleCount");
    const heroPlatformCount = document.getElementById("heroPlatformCount");

    // FAVORITLƏRİ YADDA SAXLAMA
    let favorites = [];

    try {
        favorites = JSON.parse(
            localStorage.getItem("socialLinkFavorites") || "[]"
        );

        if (!Array.isArray(favorites)) {
            favorites = [];
        }
    } catch {
        favorites = [];
    }

    let activeFilter = "all";


    // STATİSTİKA
    function updateStatistics(visible = 0) {

        totalPlatforms.textContent = cards.length;
        favoriteCount.textContent = favorites.length;
        visibleCount.textContent = visible;

        heroPlatformCount.textContent =
            String(cards.length).padStart(2, "0") + "+";
    }


    // FAVORİTLƏRİN GÖRÜNÜŞÜ
    function updateFavoriteButtons() {

        cards.forEach(card => {

            const name = card.dataset.name;
            const button = card.querySelector(".favorite-btn");
            const icon = button.querySelector("i");

            const isFavorite = favorites.includes(name);

            button.classList.toggle("is-favorite", isFavorite);

            icon.className = isFavorite
                ? "fa-solid fa-heart"
                : "fa-regular fa-heart";

            button.setAttribute(
                "aria-label",
                isFavorite
                    ? name + " favoritlərdən sil"
                    : name + " favoritlərə əlavə et"
            );
        });

        try {
            localStorage.setItem(
                "socialLinkFavorites",
                JSON.stringify(favorites)
            );
        } catch (error) {
            console.warn("Favoritlər yadda saxlanılmadı.", error);
        }

        updateStatistics(
            [...cards].filter(card => !card.hidden).length
        );
    }


    // FAVORİT DÜYMƏLƏRİ
    cards.forEach(card => {

        const button = card.querySelector(".favorite-btn");

        button.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            const name = card.dataset.name;

            if (favorites.includes(name)) {

                favorites = favorites.filter(
                    item => item !== name
                );

            } else {

                favorites.push(name);

            }

            updateFavoriteButtons();
            filterNetworks();

        });

    });


    // AXTARIŞ VƏ FİLTRLƏMƏ
    function filterNetworks() {

        const searchValue = searchInput.value
            .toLowerCase()
            .trim();

        let visible = 0;

        cards.forEach(card => {

            const name = card.dataset.name.toLowerCase();

            const description = card
                .querySelector("p")
                .textContent.toLowerCase();

            const category = card.dataset.category;

            const matchesSearch =
                name.includes(searchValue) ||
                description.includes(searchValue);

            const matchesCategory =
                activeFilter === "all" ||
                category === activeFilter ||
                (
                    activeFilter === "favorites" &&
                    favorites.includes(card.dataset.name)
                );

            const show = matchesSearch && matchesCategory;

            card.hidden = !show;

            if (show) {
                visible++;
            }

        });

        emptyMessage.hidden = visible !== 0;

        updateStatistics(visible);
    }


    // AXTARIŞ
    searchInput.addEventListener("input", filterNetworks);


    // KATEQORİYA DÜYMƏLƏRİ
    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            activeFilter = button.dataset.filter;

            filterNetworks();

        });

    });


    // DARK / LIGHT REJİM
    function applyTheme(theme) {

        document.body.classList.toggle(
            "dark-mode",
            theme === "dark"
        );

        const icon = themeToggle.querySelector("i");

        icon.className = theme === "dark"
            ? "fa-solid fa-sun"
            : "fa-solid fa-moon";

        themeToggle.setAttribute(
            "aria-label",
            theme === "dark"
                ? "Açıq rejimə keç"
                : "Tünd rejimə keç"
        );
    }


    // ƏVVƏLKİ REJİMİ BƏRPA ET
    let savedTheme = "light";

    try {
        savedTheme =
            localStorage.getItem("socialLinkTheme") || "light";
    } catch {
        savedTheme = "light";
    }

    applyTheme(savedTheme);


    // REJİMİ DƏYİŞ
    themeToggle.addEventListener("click", () => {

        const newTheme = document.body.classList.contains("dark-mode")
            ? "light"
            : "dark";

        applyTheme(newTheme);

        try {
            localStorage.setItem("socialLinkTheme", newTheme);
        } catch (error) {
            console.warn("Rejim yadda saxlanılmadı.", error);
        }

    });


    // NAVİQASİYA
    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const target = document.querySelector(
                link.getAttribute("href")
            );

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });


    // İLK YÜKLƏNMƏ
    updateFavoriteButtons();
    filterNetworks();

});
