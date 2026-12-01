
/* ============================================================
   LENS STUDIO PV — INTERACTIVE EXPERIENCE
   Archivo: js/script.js

   Funciones:
   - Navegación responsive y encabezado inteligente.
   - Preloader y barra de progreso.
   - Revelado de secciones al desplazarse.
   - Cursor personalizado y botones magnéticos.
   - Tarjetas con inclinación 3D.
   - Escena tridimensional de un lente fotográfico con Three.js.
   - Adaptación a pantallas táctiles y movimiento reducido.
============================================================ */

(() => {
    "use strict";

    const CONFIG = {
        threeVersion: "0.187.0",
        threeUrl: "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
        mobileBreakpoint: 780,
        headerScrollThreshold: 35,
        backToTopThreshold: 520,
        maxPixelRatio: 1.7
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const isFinePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const state = {
        menuOpen: false,
        scrollTicking: false,
        cursorFrame: null,
        threeScene: null,
        threeFailed: false
    };


    /* ========================================================
       01. PRELOADER
    ======================================================== */

    function setupPreloader() {
        const loader = $("#preloader");
        if (!loader) return;

        let hidden = false;

        const hide = () => {
            if (hidden) return;
            hidden = true;

            loader.classList.add("is-hidden");
            document.body.classList.remove("is-loading");

            window.setTimeout(() => {
                loader.remove();
            }, 950);
        };

        window.addEventListener("load", hide, { once: true });

        // El loader no depende de que una foto externa termine de cargar.
        window.setTimeout(hide, 1900);
    }


    /* ========================================================
       02. NAVEGACIÓN RESPONSIVE
    ======================================================== */

    function setupNavigation() {
        const header = $("#header");
        const nav = $("#navbar");
        const toggle = $("#menuToggle");
        const navLinks = $$(".nav-link");

        const closeMenu = () => {
            if (!nav || !toggle) return;

            state.menuOpen = false;
            nav.classList.remove("is-open");
            toggle.classList.remove("is-active");
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Abrir menú");

            document.body.classList.remove("menu-open");
        };

        const openMenu = () => {
            if (!nav || !toggle) return;

            state.menuOpen = true;
            nav.classList.add("is-open");
            toggle.classList.add("is-active");
            toggle.setAttribute("aria-expanded", "true");
            toggle.setAttribute("aria-label", "Cerrar menú");

            document.body.classList.add("menu-open");
        };

        if (toggle) {
            toggle.addEventListener("click", () => {
                state.menuOpen ? closeMenu() : openMenu();
            });
        }

        navLinks.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });

        document.addEventListener("click", (event) => {
            if (!state.menuOpen || !nav || !toggle) return;

            if (!nav.contains(event.target) && !toggle.contains(event.target)) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > CONFIG.mobileBreakpoint) closeMenu();
        });

        // Cerrar al seleccionar un enlace del menú.
        $$(".main-nav a").forEach((link) => {
            link.addEventListener("click", () => {
                if (link.getAttribute("href")?.startsWith("#")) {
                    closeMenu();
                }
            });
        });

        if (header) {
            header.dataset.ready = "true";
        }
    }


    /* ========================================================
       03. HEADER, PROGRESO Y BOTÓN SUPERIOR
    ======================================================== */

    function setupScrollInterface() {
        const header = $("#header");
        const progress = $("#scrollProgress");
        const backToTop = $("#backToTop");

        const update = () => {
            const scrollY =
                window.scrollY || document.documentElement.scrollTop;

            const maxScroll =
                document.documentElement.scrollHeight - window.innerHeight;

            if (header) {
                header.classList.toggle(
                    "is-scrolled",
                    scrollY > CONFIG.headerScrollThreshold
                );
            }

            if (progress) {
                const percentage = maxScroll > 0
                    ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100))
                    : 0;

                progress.style.width = `${percentage}%`;
            }

            if (backToTop) {
                backToTop.classList.toggle(
                    "is-visible",
                    scrollY > CONFIG.backToTopThreshold
                );
            }
        };

        const requestUpdate = () => {
            if (state.scrollTicking) return;

            state.scrollTicking = true;

            window.requestAnimationFrame(() => {
                update();
                state.scrollTicking = false;
            });
        };

        window.addEventListener("scroll", requestUpdate, {
            passive: true
        });

        window.addEventListener("resize", requestUpdate, {
            passive: true
        });

        update();

        if (backToTop) {
            backToTop.addEventListener("click", () => {
                window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? "auto" : "smooth"
                });
            });
        }
    }


    /* ========================================================
       04. ENLACES INTERNOS Y DESPLAZAMIENTO SUAVE
    ======================================================== */

    function setupAnchorLinks() {
        $$('a[href^="#"]').forEach((link) => {
            link.addEventListener("click", (event) => {
                const href = link.getAttribute("href");

                if (!href || href === "#") {
                    event.preventDefault();
                    return;
                }

                const target = $(href);

                if (!target) return;

                event.preventDefault();

                target.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });
            });
        });
    }


    /* ========================================================
       05. REVELADO DE SECCIONES
    ======================================================== */

    function setupRevealAnimations() {
        const elements = $$("[data-reveal]");

        if (!elements.length) return;

        if (
            prefersReducedMotion ||
            !("IntersectionObserver" in window)
        ) {
            elements.forEach((element) => {
                element.classList.add("is-visible");
            });

            return;
        }

        const observer = new IntersectionObserver(
            (entries, currentObserver) => {

                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("is-visible");
                    currentObserver.unobserve(entry.target);
                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -45px 0px"
            }
        );

        elements.forEach((element) => {
            observer.observe(element);
        });
    }


    /* ========================================================
       06. NAVEGACIÓN ACTIVA SEGÚN LA SECCIÓN VISIBLE
    ======================================================== */

    function setupActiveNavigation() {
        if (!("IntersectionObserver" in window)) return;

        const sections = $$("main section[id]");
        const links = $$(".nav-link");

        if (!sections.length || !links.length) return;

        const byId = new Map(
            links.map((link) => [
                link.getAttribute("href")?.slice(1),
                link
            ])
        );

        const observer = new IntersectionObserver(
            (entries) => {

                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    links.forEach((link) => {
                        link.classList.remove("is-active");
                    });

                    const active = byId.get(entry.target.id);

                    if (active) {
                        active.classList.add("is-active");
                    }
                });

            },
            {
                rootMargin: "-38% 0px -52% 0px",
                threshold: 0
            }
        );

        sections.forEach((section) => {
            observer.observe(section);
        });
    }


    /* ========================================================
       07. CURSOR PERSONALIZADO
    ======================================================== */

    function setupCustomCursor() {
        if (!isFinePointer || prefersReducedMotion) return;

        const dot = $("#cursorDot");
        const ring = $("#cursorRing");

        if (!dot || !ring) return;

        document.body.classList.add("has-custom-cursor");

        let targetX = -100;
        let targetY = -100;

        let ringX = -100;
        let ringY = -100;

        const animate = () => {
            ringX += (targetX - ringX) * 0.16;
            ringY += (targetY - ringY) * 0.16;

            dot.style.left = `${targetX}px`;
            dot.style.top = `${targetY}px`;

            ring.style.left = `${ringX}px`;
            ring.style.top = `${ringY}px`;

            state.cursorFrame = window.requestAnimationFrame(animate);
        };

        window.addEventListener(
            "pointermove",
            (event) => {
                targetX = event.clientX;
                targetY = event.clientY;
            },
            { passive: true }
        );

        const interactive = $$(
            "a, button, [data-tilt], .three-stage"
        );

        interactive.forEach((element) => {
            element.addEventListener("pointerenter", () => {
                ring.classList.add("is-hover");
            });

            element.addEventListener("pointerleave", () => {
                ring.classList.remove("is-hover");
            });
        });

        animate();
    }


    /* ========================================================
       08. BOTONES MAGNÉTICOS
    ======================================================== */

    function setupMagneticButtons() {
        if (!isFinePointer || prefersReducedMotion) return;

        $$(".magnetic").forEach((element) => {
            const strength = 13;

            element.addEventListener("pointermove", (event) => {
                const rect = element.getBoundingClientRect();

                const offsetX =
                    event.clientX - rect.left - rect.width / 2;

                const offsetY =
                    event.clientY - rect.top - rect.height / 2;

                element.style.transform =
                    `translate3d(${offsetX / strength}px, ${offsetY / strength}px, 0)`;
            });

            element.addEventListener("pointerleave", () => {
                element.style.transform = "translate3d(0, 0, 0)";
            });
        });
    }


    /* ========================================================
       09. TARJETAS CON INCLINACIÓN 3D
    ======================================================== */

    function setupCardTilt() {
        if (!isFinePointer || prefersReducedMotion) return;

        $$("[data-tilt]").forEach((card) => {
            const intensity = 7;

            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect();

                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;

                const rotateY = (x - 0.5) * intensity;
                const rotateX = (0.5 - y) * intensity;

                card.style.transform =
                    `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
            });

            card.addEventListener("pointerleave", () => {
                card.style.transform =
                    "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
            });
        });
    }


    /* ========================================================
       10. PARALLAX LIGERO DE IMÁGENES
    ======================================================== */

    function setupImageParallax() {
        if (prefersReducedMotion || window.innerWidth < 781) return;

        const heroPhoto = $(".hero-photo");
        const cinemaImage = $(".cinema-image img");

        let busy = false;

        const update = () => {
            const scrollY = window.scrollY;

            if (heroPhoto && scrollY < window.innerHeight * 1.2) {
                heroPhoto.style.transform =
                    `scale(1.04) translate3d(0, ${scrollY * 0.075}px, 0)`;
            }

            if (cinemaImage) {
                const section = cinemaImage.closest(".cinema-section");
                const rect = section?.getBoundingClientRect();

                if (
                    rect &&
                    rect.top < window.innerHeight &&
                    rect.bottom > 0
                ) {
                    const offset =
                        (window.innerHeight - rect.top) * 0.035;

                    cinemaImage.style.transform =
                        `scale(1.08) translate3d(0, ${offset}px, 0)`;
                }
            }

            busy = false;
        };

        window.addEventListener(
            "scroll",
            () => {
                if (busy) return;

                busy = true;
                window.requestAnimationFrame(update);
            },
            { passive: true }
        );
    }


    /* ========================================================
       11. AÑO AUTOMÁTICO Y ESTADO DE IMÁGENES
    ======================================================== */

    function setupContentDetails() {
        const year = $("[data-current-year]");

        if (year) {
            year.textContent = new Date().getFullYear();
        }

        $$("img").forEach((image) => {
            image.addEventListener(
                "error",
                () => {
                    image.classList.add("image-unavailable");
                    image.setAttribute("data-image-error", "true");
                },
                { once: true }
            );
        });
    }


    /* ========================================================
       12. ESCENA 3D — LENTE FOTOGRÁFICO
       Three.js se carga dinámicamente. Si no hay conexión
       o WebGL no está disponible, se conserva el fallback.
    ======================================================== */

    async function setupThreeScene() {
        const stage = $("#hero3D");
        const fallback = $("#webglFallback");
        const replayButton = $("#replay3D");

        if (!stage) return;

        try {
            const THREE = await import(CONFIG.threeUrl);

            if (!stage.isConnected) return;

            const width = Math.max(stage.clientWidth, 1);
            const height = Math.max(stage.clientHeight, 1);

            const scene = new THREE.Scene();

            const camera = new THREE.PerspectiveCamera(
                34,
                width / height,
                0.1,
                100
            );

            camera.position.set(0, 0, 7.8);

            const renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: true,
                powerPreference: "high-performance"
            });

            renderer.setPixelRatio(
                Math.min(
                    window.devicePixelRatio || 1,
                    CONFIG.maxPixelRatio
                )
            );

            renderer.setSize(width, height);
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.15;
            renderer.setClearColor(0x000000, 0);

            renderer.domElement.setAttribute("aria-hidden", "true");
            renderer.domElement.setAttribute("role", "presentation");

            stage.appendChild(renderer.domElement);


            /* ILUMINACIÓN */

            scene.add(
                new THREE.AmbientLight(0xc9d2d5, 1.15)
            );

            const hemisphere = new THREE.HemisphereLight(
                0xd9e4e8,
                0x18120a,
                1.45
            );

            scene.add(hemisphere);

            const keyLight = new THREE.DirectionalLight(
                0xffdfae,
                4.2
            );

            keyLight.position.set(-4, 5, 7);
            scene.add(keyLight);

            const rimLight = new THREE.PointLight(
                0x80b5d1,
                25,
                16
            );

            rimLight.position.set(4, 1.5, 3);
            scene.add(rimLight);

            const lowerLight = new THREE.PointLight(
                0xc8a875,
                13,
                12
            );

            lowerLight.position.set(-3, -3, 1);
            scene.add(lowerLight);


            /* GRUPOS PRINCIPALES */

            const lensRoot = new THREE.Group();
            scene.add(lensRoot);

            const lensAssembly = new THREE.Group();
            lensRoot.add(lensAssembly);


            /* MATERIALES */

            const blackMetal = new THREE.MeshStandardMaterial({
                color: 0x171a1b,
                metalness: 0.88,
                roughness: 0.28
            });

            const graphite = new THREE.MeshStandardMaterial({
                color: 0x343633,
                metalness: 0.82,
                roughness: 0.34
            });

            const brushedGold = new THREE.MeshStandardMaterial({
                color: 0xc4a16d,
                metalness: 0.9,
                roughness: 0.24
            });

            const glassMaterial = new THREE.MeshPhysicalMaterial({
                color: 0x577f8b,
                metalness: 0.22,
                roughness: 0.09,
                transmission: 0.18,
                transparent: true,
                opacity: 0.93,
                clearcoat: 1,
                clearcoatRoughness: 0.05,
                ior: 1.48
            });

            const darkGlass = new THREE.MeshPhysicalMaterial({
                color: 0x09151c,
                metalness: 0.45,
                roughness: 0.12,
                clearcoat: 1,
                clearcoatRoughness: 0.04
            });

            const glassHighlight = new THREE.MeshBasicMaterial({
                color: 0xa6d4df,
                transparent: true,
                opacity: 0.26,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });


            /* CONSTRUCCIÓN DEL CUERPO DEL LENTE */

            function addBarrel(
                radius,
                depth,
                z,
                material,
                segments = 96
            ) {
                const geometry = new THREE.CylinderGeometry(
                    radius,
                    radius,
                    depth,
                    segments,
                    1,
                    false
                );

                const mesh = new THREE.Mesh(geometry, material);

                mesh.rotation.x = Math.PI / 2;
                mesh.position.z = z;
                mesh.castShadow = true;
                mesh.receiveShadow = true;

                lensAssembly.add(mesh);

                return mesh;
            }

            function addRing(
                radius,
                tube,
                z,
                material,
                radialSegments = 16
            ) {
                const geometry = new THREE.TorusGeometry(
                    radius,
                    tube,
                    radialSegments,
                    120
                );

                const mesh = new THREE.Mesh(geometry, material);

                mesh.position.z = z;
                lensAssembly.add(mesh);

                return mesh;
            }

            addBarrel(1.18, 1.12, -0.08, blackMetal);
            addBarrel(1.24, 0.12, 0.48, graphite);
            addBarrel(1.11, 0.16, -0.58, blackMetal);
            addBarrel(0.98, 0.12, 0.57, brushedGold);
            addBarrel(1.04, 0.08, -0.69, graphite);

            addRing(1.19, 0.055, 0.54, brushedGold);
            addRing(1.12, 0.035, 0.64, graphite);
            addRing(1.02, 0.045, 0.67, brushedGold);
            addRing(0.91, 0.025, 0.70, graphite);
            addRing(0.78, 0.028, 0.72, brushedGold);
            addRing(0.67, 0.018, -0.66, brushedGold);


            /* CRISTAL FRONTAL */

            const frontGlass = new THREE.Mesh(
                new THREE.CircleGeometry(0.88, 96),
                glassMaterial
            );

            frontGlass.position.z = 0.675;
            lensAssembly.add(frontGlass);

            const irisBacking = new THREE.Mesh(
                new THREE.CircleGeometry(0.57, 96),
                darkGlass
            );

            irisBacking.position.z = 0.695;
            lensAssembly.add(irisBacking);

            const irisRing = new THREE.Mesh(
                new THREE.TorusGeometry(0.58, 0.025, 12, 96),
                brushedGold
            );

            irisRing.position.z = 0.73;
            lensAssembly.add(irisRing);


            /* DIAFRAGMA */

            const irisGroup = new THREE.Group();

            irisGroup.position.z = 0.735;
            lensAssembly.add(irisGroup);

            const bladeMaterial = new THREE.MeshStandardMaterial({
                color: 0x222c30,
                metalness: 0.78,
                roughness: 0.3,
                side: THREE.DoubleSide
            });

            const bladeCount = 8;

            for (let index = 0; index < bladeCount; index += 1) {

                const angle = (index / bladeCount) * Math.PI * 2;

                const shape = new THREE.Shape();

                const points = [
                    [0.16, 0.02],
                    [0.49, 0.13],
                    [0.42, 0.37],
                    [0.12, 0.22]
                ];

                points.forEach(([x, y], pointIndex) => {

                    const rotatedX =
                        x * Math.cos(angle) - y * Math.sin(angle);

                    const rotatedY =
                        x * Math.sin(angle) + y * Math.cos(angle);

                    if (pointIndex === 0) {
                        shape.moveTo(rotatedX, rotatedY);
                    } else {
                        shape.lineTo(rotatedX, rotatedY);
                    }

                });

                shape.closePath();

                const blade = new THREE.Mesh(
                    new THREE.ShapeGeometry(shape),
                    bladeMaterial
                );

                blade.position.z = 0.002 + index * 0.0002;

                irisGroup.add(blade);
            }

            const irisCenter = new THREE.Mesh(
                new THREE.CircleGeometry(0.145, 64),
                new THREE.MeshBasicMaterial({
                    color: 0x030608
                })
            );

            irisCenter.position.z = 0.012;
            irisGroup.add(irisCenter);


            /* REFLEJO DEL CRISTAL */

            const reflection = new THREE.Mesh(
                new THREE.CircleGeometry(0.83, 64),
                glassHighlight
            );

            reflection.position.set(-0.12, 0.18, 0.752);
            reflection.scale.set(0.78, 0.28, 1);
            reflection.rotation.z = -0.65;

            lensAssembly.add(reflection);


            /* TORNILLOS FRONTALES */

            const screwGeometry = new THREE.SphereGeometry(
                0.035,
                12,
                12
            );

            const screwMaterial = new THREE.MeshStandardMaterial({
                color: 0xd5c6a8,
                metalness: 0.95,
                roughness: 0.22
            });

            for (let index = 0; index < 10; index += 1) {

                const angle = (index / 10) * Math.PI * 2;

                const screw = new THREE.Mesh(
                    screwGeometry,
                    screwMaterial
                );

                screw.position.set(
                    Math.cos(angle) * 1.105,
                    Math.sin(angle) * 1.105,
                    0.705
                );

                lensAssembly.add(screw);
            }


            /* TEXTURA / AGARRE DEL CUERPO */

            const gripMaterial = new THREE.MeshStandardMaterial({
                color: 0x55534c,
                metalness: 0.5,
                roughness: 0.72
            });

            for (let index = 0; index < 30; index += 1) {

                const angle = (index / 30) * Math.PI * 2;

                const grip = new THREE.Mesh(
                    new THREE.BoxGeometry(0.025, 0.16, 0.035),
                    gripMaterial
                );

                grip.position.set(
                    Math.cos(angle) * 1.185,
                    Math.sin(angle) * 1.185,
                    -0.09
                );

                grip.rotation.z = angle;

                lensAssembly.add(grip);
            }


            /* ÓRBITAS */

            const orbitalGroup = new THREE.Group();
            lensRoot.add(orbitalGroup);

            const orbitGold = new THREE.Mesh(
                new THREE.TorusGeometry(1.62, 0.008, 8, 180),
                new THREE.MeshBasicMaterial({
                    color: 0xb99863,
                    transparent: true,
                    opacity: 0.78
                })
            );

            orbitGold.rotation.x = 0.72;
            orbitGold.rotation.y = 0.32;

            orbitalGroup.add(orbitGold);

            const orbitBlue = new THREE.Mesh(
                new THREE.TorusGeometry(1.83, 0.006, 8, 180),
                new THREE.MeshBasicMaterial({
                    color: 0x7da7b6,
                    transparent: true,
                    opacity: 0.45
                })
            );

            orbitBlue.rotation.x = -0.9;
            orbitBlue.rotation.y = 0.55;

            orbitalGroup.add(orbitBlue);


            /* PARTÍCULAS AMBIENTALES */

            const particleCount =
                window.innerWidth < 600 ? 280 : 520;

            const particlePositions =
                new Float32Array(particleCount * 3);

            const particleSizes =
                new Float32Array(particleCount);

            for (let index = 0; index < particleCount; index += 1) {

                const radius = 2.1 + Math.random() * 3.4;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);

                particlePositions[index * 3] =
                    radius * Math.sin(phi) * Math.cos(theta);

                particlePositions[index * 3 + 1] =
                    radius * Math.sin(phi) * Math.sin(theta);

                particlePositions[index * 3 + 2] =
                    (Math.random() - 0.5) * 4.8;

                particleSizes[index] =
                    0.5 + Math.random() * 1.5;
            }

            const particleGeometry = new THREE.BufferGeometry();

            particleGeometry.setAttribute(
                "position",
                new THREE.BufferAttribute(particlePositions, 3)
            );

            particleGeometry.setAttribute(
                "size",
                new THREE.BufferAttribute(particleSizes, 1)
            );

            const particles = new THREE.Points(
                particleGeometry,
                new THREE.PointsMaterial({
                    color: 0xd6c09a,
                    size: 0.018,
                    transparent: true,
                    opacity: 0.7,
                    sizeAttenuation: true,
                    depthWrite: false
                })
            );

            scene.add(particles);


            /* SATÉLITE DORADO */

            const satellite = new THREE.Mesh(
                new THREE.SphereGeometry(0.055, 20, 20),

                new THREE.MeshStandardMaterial({
                    color: 0xe2c99c,
                    emissive: 0x61421b,
                    emissiveIntensity: 1.3,
                    metalness: 0.7,
                    roughness: 0.2
                })
            );

            satellite.position.set(1.6, 0.75, 0.2);

            orbitalGroup.add(satellite);


            /* POSICIÓN INICIAL */

            lensRoot.scale.setScalar(
                window.innerWidth < 500 ? 0.82 : 1
            );

            lensRoot.rotation.set(-0.08, 0.12, -0.08);

            const pointer = {
                x: 0,
                y: 0
            };

            const drag = {
                active: false,
                x: 0,
                y: 0,
                moved: false
            };

            const rotation = {
                x: 0,
                y: 0,
                spin: 0
            };

            let clockTime = 0;


            /* INTERACCIÓN CON EL CURSOR */

            stage.addEventListener(
                "pointermove",
                (event) => {

                    const rect = stage.getBoundingClientRect();

                    pointer.x =
                        ((event.clientX - rect.left) / rect.width - 0.5) * 2;

                    pointer.y =
                        ((event.clientY - rect.top) / rect.height - 0.5) * 2;

                    if (drag.active) {

                        const deltaX = event.clientX - drag.x;
                        const deltaY = event.clientY - drag.y;

                        rotation.y += deltaX * 0.006;
                        rotation.x += deltaY * 0.005;

                        drag.x = event.clientX;
                        drag.y = event.clientY;

                        drag.moved = true;
                    }

                },
                { passive: true }
            );


            /* ARRASTRAR EL OBJETO 3D */

            stage.addEventListener("pointerdown", (event) => {

                drag.active = true;
                drag.x = event.clientX;
                drag.y = event.clientY;
                drag.moved = false;

                stage.classList.add("is-dragging");

            });

            window.addEventListener("pointerup", () => {

                drag.active = false;
                stage.classList.remove("is-dragging");

            });

            stage.addEventListener("pointerleave", () => {

                pointer.x = 0;
                pointer.y = 0;

            });


            /* REINICIAR / ACELERAR EL LENTE */

            if (replayButton) {

                replayButton.addEventListener("click", () => {

                    rotation.spin += Math.PI * 2.4;

                    lensRoot.scale.setScalar(1.055);

                    window.setTimeout(() => {

                        lensRoot.scale.setScalar(
                            window.innerWidth < 500 ? 0.82 : 1
                        );

                    }, 420);

                });

            }


            /* AJUSTAR A CAMBIOS DE TAMAÑO */

            const resize = () => {

                const nextWidth = Math.max(stage.clientWidth, 1);
                const nextHeight = Math.max(stage.clientHeight, 1);

                camera.aspect = nextWidth / nextHeight;
                camera.updateProjectionMatrix();

                renderer.setPixelRatio(
                    Math.min(
                        window.devicePixelRatio || 1,
                        CONFIG.maxPixelRatio
                    )
                );

                renderer.setSize(nextWidth, nextHeight);

                lensRoot.scale.setScalar(
                    window.innerWidth < 500 ? 0.82 : 1
                );

            };

            const resizeObserver = "ResizeObserver" in window
                ? new ResizeObserver(resize)
                : null;

            if (resizeObserver) {
                resizeObserver.observe(stage);
            } else {
                window.addEventListener("resize", resize, {
                    passive: true
                });
            }


            /* ANIMACIÓN PRINCIPAL */

            const clock = new THREE.Clock();

            const animate = () => {

                if (!document.hidden) {

                    const delta = Math.min(
                        clockTime ? clock.getDelta() : 0.016,
                        0.04
                    );

                    clockTime += delta;

                    const scrollFactor = Math.min(
                        window.scrollY / Math.max(window.innerHeight, 1),
                        1.5
                    );

                    if (!prefersReducedMotion && !drag.active) {

                        rotation.y += delta * 0.11;
                        rotation.spin *= 0.965;

                    } else {

                        rotation.spin *= 0.94;

                    }

                    lensAssembly.rotation.y += (
                        pointer.x * 0.2 +
                        rotation.y * 0.08 -
                        lensAssembly.rotation.y
                    ) * 0.035;

                    lensAssembly.rotation.x += (
                        -pointer.y * 0.16 +
                        rotation.x * 0.06 -
                        lensAssembly.rotation.x
                    ) * 0.035;

                    lensAssembly.rotation.z =
                        Math.sin(clockTime * 0.32) * 0.025;

                    lensRoot.rotation.y += rotation.spin * delta;

                    lensRoot.position.y =
                        Math.sin(clockTime * 0.72) * 0.075 -
                        scrollFactor * 0.1;

                    lensRoot.position.x = pointer.x * 0.06;

                    irisGroup.rotation.z =
                        Math.sin(clockTime * 0.38) * 0.055;

                    orbitalGroup.rotation.z +=
                        delta * (prefersReducedMotion ? 0 : 0.12);

                    orbitalGroup.rotation.x =
                        Math.sin(clockTime * 0.22) * 0.07;

                    particles.rotation.y += delta * 0.012;

                    particles.rotation.x =
                        Math.sin(clockTime * 0.12) * 0.06;

                    satellite.position.set(
                        Math.cos(clockTime * 0.55) * 1.62,
                        Math.sin(clockTime * 0.55) * 0.82,
                        Math.sin(clockTime * 0.55) * 0.32
                    );

                    renderer.render(scene, camera);
                }

            };

            renderer.setAnimationLoop(animate);


            /* ACTIVAR ESCENA */

            if (fallback) {
                fallback.style.display = "none";
            }

            stage.classList.add("three-ready");

            state.threeScene = {
                scene,
                camera,
                renderer,
                lensRoot,
                resizeObserver
            };


            /* AHORRO DE RECURSOS */

            document.addEventListener("visibilitychange", () => {

                if (document.hidden) {
                    renderer.setAnimationLoop(null);
                } else {
                    renderer.setAnimationLoop(animate);
                }

            });

            console.info(
                `Lens Studio PV · Three.js r${THREE.REVISION} listo.`
            );

        } catch (error) {

            state.threeFailed = true;

            stage.classList.add("three-fallback-active");

            if (fallback) {
                fallback.style.display = "grid";
            }

            console.warn(
                "La escena 3D no pudo iniciarse. Se conserva la versión visual alternativa.",
                error
            );

        }
    }


    /* ========================================================
       13. INICIALIZACIÓN
    ======================================================== */

    function init() {

        setupPreloader();
        setupNavigation();
        setupScrollInterface();
        setupAnchorLinks();
        setupRevealAnimations();
        setupActiveNavigation();
        setupCustomCursor();
        setupMagneticButtons();
        setupCardTilt();
        setupImageParallax();
        setupContentDetails();
        setupThreeScene();

        document.documentElement.classList.add("js-ready");

        console.info(
            "Lens Studio PV · experiencia interactiva iniciada."
        );

    }


    /* ========================================================
       INICIAR CUANDO EL DOCUMENTO ESTÉ LISTO
    ======================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            init,
            { once: true }
        );

    } else {

        init();

    }

})();
