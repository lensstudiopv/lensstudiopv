
/* =========================================================
   LENS ESTUDIO
   Archivo: js/script.js
   JavaScript principal
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const body = document.body;

    // ELEMENTOS PRINCIPALES
    const preloader = document.getElementById("preloader");
    const header = document.getElementById("header");
    const navbar = document.getElementById("navbar");
    const menuToggle = document.getElementById("menuToggle");
    const scrollProgress = document.getElementById("scrollProgress");
    const backToTop = document.getElementById("backToTop");
    const heroImage = document.querySelector(".hero-image");

    const navLinks = document.querySelectorAll(".nav-link");
    const revealElements = document.querySelectorAll("[data-reveal]");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* =====================================================
       1. PRELOADER
    ===================================================== */

    let preloaderHidden = false;

    function hidePreloader() {
        if (!preloader || preloaderHidden) return;

        preloaderHidden = true;
        preloader.classList.add("hide");
        body.classList.remove("loading");

        window.setTimeout(() => {
            preloader.style.display = "none";
        }, 800);
    }

    window.addEventListener("load", hidePreloader);

    // Evita que se quede cargando indefinidamente.
    window.setTimeout(hidePreloader, 4000);


    /* =====================================================
       2. HEADER DINÁMICO
    ===================================================== */

    function updateHeader() {
        if (!header) return;

        header.classList.toggle("scrolled", window.scrollY > 50);
    }


    /* =====================================================
       3. BARRA DE PROGRESO
    ===================================================== */

    function updateScrollProgress() {
        if (!scrollProgress) return;

        const scrollTop = window.scrollY;

        const documentHeight =
            document.documentElement.scrollHeight -
            window.innerHeight;

        if (documentHeight <= 0) {
            scrollProgress.style.width = "0%";
            return;
        }

        const progress = Math.min(
            100,
            Math.max(0, (scrollTop / documentHeight) * 100)
        );

        scrollProgress.style.width = `${progress}%`;
    }


    /* =====================================================
       4. MENÚ MÓVIL
    ===================================================== */

    function openMenu() {
        if (!navbar || !menuToggle) return;

        navbar.classList.add("active");
        menuToggle.classList.add("active");

        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Cerrar menú");

        body.classList.add("menu-open");
    }

    function closeMenu() {
        if (!navbar || !menuToggle) return;

        navbar.classList.remove("active");
        menuToggle.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú");

        body.classList.remove("menu-open");
    }

    function toggleMenu() {
        if (!navbar || !menuToggle) return;

        if (navbar.classList.contains("active")) {
            closeMenu();
        } else {
            openMenu();
        }
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", toggleMenu);
    }

    // Cerrar al seleccionar un enlace.
    navLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    // Cerrar con Escape.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    // Cerrar al hacer clic fuera del menú.
    document.addEventListener("click", (event) => {
        if (!navbar || !menuToggle) return;

        const insideMenu = navbar.contains(event.target);
        const insideToggle = menuToggle.contains(event.target);

        if (
            navbar.classList.contains("active") &&
            !insideMenu &&
            !insideToggle
        ) {
            closeMenu();
        }
    });

    // Cerrar al cambiar a escritorio.
    window.addEventListener("resize", () => {
        if (window.innerWidth > 992) {
            closeMenu();
        }
    });


    /* =====================================================
       5. ANIMACIONES AL APARECER
    ===================================================== */

    if ("IntersectionObserver" in window && !prefersReducedMotion) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("revealed");
                        observer.unobserve(entry.target);
                    }
                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach((element) => {
            element.classList.add("revealed");
        });

    }


    /* =====================================================
       6. BOTÓN VOLVER ARRIBA
    ===================================================== */

    function updateBackToTop() {
        if (!backToTop) return;

        backToTop.classList.toggle("show", window.scrollY > 500);
    }

    if (backToTop) {
        backToTop.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });
    }


    /* =====================================================
       7. DESPLAZAMIENTO SUAVE
    ===================================================== */

    document.querySelectorAll('a[href^="#"]').forEach((link) => {

        link.addEventListener("click", (event) => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            let target;

            try {
                target = document.querySelector(targetId);
            } catch {
                return;
            }

            if (!target) return;

            event.preventDefault();
            closeMenu();

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

        });

    });


    /* =====================================================
       8. EFECTO PARALLAX DEL HERO
    ===================================================== */

    const canUseParallax =
        window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !prefersReducedMotion;

    if (heroImage && canUseParallax) {

        let ticking = false;

        function updateHeroParallax() {
            const movement = Math.min(window.scrollY * 0.18, 180);

            heroImage.style.transform =
                `translate3d(0, ${movement}px, 0) scale(1.05)`;

            ticking = false;
        }

        window.addEventListener("scroll", () => {

            if (!ticking) {
                window.requestAnimationFrame(updateHeroParallax);
                ticking = true;
            }

        }, { passive: true });

    }


    /* =====================================================
       9. AÑO AUTOMÁTICO
    ===================================================== */

    const currentYear = document.querySelector("[data-current-year]");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }


    /* =====================================================
       10. DETECCIÓN DE IMÁGENES CON ERROR
    ===================================================== */

    document.querySelectorAll("img").forEach((image) => {

        image.addEventListener("error", () => {
            image.classList.add("image-error");
        });

    });


    /* =====================================================
       11. ACTUALIZAR ELEMENTOS AL DESPLAZARSE
    ===================================================== */

    let scrollTicking = false;

    function handleScroll() {
        updateHeader();
        updateScrollProgress();
        updateBackToTop();

        scrollTicking = false;
    }

    window.addEventListener("scroll", () => {

        if (!scrollTicking) {
            window.requestAnimationFrame(handleScroll);
            scrollTicking = true;
        }

    }, { passive: true });


    /* =====================================================
       12. ESTADO INICIAL
    ===================================================== */

    updateHeader();
    updateScrollProgress();
    updateBackToTop();

    if (menuToggle) {
        menuToggle.setAttribute("aria-expanded", "false");
    }


    /* =====================================================
       13. MENSAJE DE INICIO
    ===================================================== */

    console.log(
        "%c LENS ESTUDIO ",
        "background:#111;color:#d6c5a3;padding:10px 16px;font-size:14px;font-weight:bold;"
    );

    console.log(
        "Fotografía, creatividad y experiencias visuales."
    );

});
