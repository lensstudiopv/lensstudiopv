
/* ============================================================
   LENS STUDIO PV — MOBILE FIRST 3D EXPERIENCE

   JAVASCRIPT — PARTE 1 DE 4

   Navegación
   Preloader
   Barra de progreso
   Menú móvil
   Animaciones de aparición
   Cursor de escritorio
   Efectos de tarjetas
============================================================ */

(() => {

    "use strict";


    /* ========================================================
       01. CONFIGURACIÓN GENERAL
    ======================================================== */

    const CONFIG = {

        threeURL:
            "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",

        mobileBreakpoint: 780,

        headerThreshold: 35,

        scrollTopThreshold: 500,

        mobilePixelRatio: 1.3,

        desktopPixelRatio: 1.7

    };


    /* ========================================================
       02. DETECCIÓN DEL DISPOSITIVO
    ======================================================== */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    const isMobile = () => {
        return window.innerWidth <= CONFIG.mobileBreakpoint;
    };


    /* ========================================================
       03. SELECTORES
    ======================================================== */

    const $ = (selector, parent = document) => {
        return parent.querySelector(selector);
    };

    const $$ = (selector, parent = document) => {
        return [...parent.querySelectorAll(selector)];
    };


    /* ========================================================
       04. ESTADO GLOBAL
    ======================================================== */

    const app = {

        initialized: false,

        menuOpen: false,

        scrollPending: false,

        cameraInitialized: false,

        cameraFailed: false,

        camera: null,

        pointerFrame: null

    };


    /* ========================================================
       05. PRELOADER
    ======================================================== */

    function initializePreloader() {

        const preloader = $("#preloader");

        if (!preloader) return;

        let finished = false;

        function hide() {

            if (finished) return;

            finished = true;

            preloader.classList.add("is-hidden");

            document.body.classList.remove("is-loading");

            window.setTimeout(() => {

                preloader.remove();

            }, 850);

        }

        window.addEventListener(
            "load",
            hide,
            { once: true }
        );

        // Respaldo para conexiones lentas.
        window.setTimeout(hide, 2200);

    }


    /* ========================================================
       06. ENCABEZADO
    ======================================================== */

    function initializeHeader() {

        const header = $("#header");

        if (!header) return;

        function update() {

            header.classList.toggle(
                "is-scrolled",
                window.scrollY > CONFIG.headerThreshold
            );

        }

        update();

        window.addEventListener(
            "scroll",
            update,
            { passive: true }
        );

    }


    /* ========================================================
       07. MENÚ MÓVIL
    ======================================================== */

    function initializeMenu() {

        const toggle = $("#menuToggle");

        const navbar = $("#navbar");

        if (!toggle || !navbar) return;


        function openMenu() {

            app.menuOpen = true;

            navbar.classList.add("is-open");

            toggle.classList.add("is-active");

            toggle.setAttribute(
                "aria-expanded",
                "true"
            );

            toggle.setAttribute(
                "aria-label",
                "Cerrar menú"
            );

            document.body.classList.add("menu-open");

        }


        function closeMenu() {

            app.menuOpen = false;

            navbar.classList.remove("is-open");

            toggle.classList.remove("is-active");

            toggle.setAttribute(
                "aria-expanded",
                "false"
            );

            toggle.setAttribute(
                "aria-label",
                "Abrir menú"
            );

            document.body.classList.remove("menu-open");

        }


        toggle.addEventListener("click", () => {

            if (app.menuOpen) {

                closeMenu();

            } else {

                openMenu();

            }

        });


        // Cerrar al seleccionar una sección.

        $$(".nav-link", navbar).forEach((link) => {

            link.addEventListener("click", closeMenu);

        });


        // Cerrar con Escape.

        document.addEventListener("keydown", (event) => {

            if (event.key === "Escape") {

                closeMenu();

            }

        });


        // Cerrar al tocar fuera del menú.

        document.addEventListener("click", (event) => {

            if (!app.menuOpen) return;

            if (
                !navbar.contains(event.target) &&
                !toggle.contains(event.target)
            ) {

                closeMenu();

            }

        });


        // Cerrar al cambiar a escritorio.

        window.addEventListener("resize", () => {

            if (!isMobile()) {

                closeMenu();

            }

        });


        app.closeMenu = closeMenu;

    }


    /* ========================================================
       08. BARRA DE PROGRESO
    ======================================================== */

    function initializeScrollProgress() {

        const progress = $("#scrollProgress");

        if (!progress) return;

        function update() {

            const top =
                window.scrollY ||
                document.documentElement.scrollTop;

            const total =
                document.documentElement.scrollHeight -
                window.innerHeight;

            const percentage = total > 0
                ? (top / total) * 100
                : 0;

            progress.style.width =
                `${Math.max(0, Math.min(100, percentage))}%`;

        }

        update();

        window.addEventListener(
            "scroll",
            update,
            { passive: true }
        );

    }


    /* ========================================================
       09. BOTÓN VOLVER ARRIBA
    ======================================================== */

    function initializeBackToTop() {

        const button = $("#backToTop");

        if (!button) return;


        function update() {

            button.classList.toggle(
                "is-visible",
                window.scrollY > CONFIG.scrollTopThreshold
            );

        }


        button.addEventListener("click", () => {

            window.scrollTo({

                top: 0,

                behavior: reducedMotion ? "auto" : "smooth"

            });

        });


        update();

        window.addEventListener(
            "scroll",
            update,
            { passive: true }
        );

    }


    /* ========================================================
       10. ENLACES INTERNOS
    ======================================================== */

    function initializeAnchorLinks() {

        $$('a[href^="#"]').forEach((link) => {

            link.addEventListener("click", (event) => {

                const href = link.getAttribute("href");

                if (!href || href === "#") {

                    event.preventDefault();

                    return;

                }

                const id = href.substring(1);

                const target = document.getElementById(id);

                if (!target) return;

                event.preventDefault();

                target.scrollIntoView({

                    behavior: reducedMotion ? "auto" : "smooth",

                    block: "start"

                });

                if (app.menuOpen && app.closeMenu) {

                    app.closeMenu();

                }

            });

        });

    }


    /* ========================================================
       11. ANIMACIONES AL DESPLAZARSE
    ======================================================== */

    function initializeReveal() {

        const elements = $$("[data-reveal]");

        if (!elements.length) return;

        document.documentElement.classList.add("js-ready");


        if (
            reducedMotion ||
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

                rootMargin: "0px 0px -35px 0px"

            }

        );


        elements.forEach((element) => {

            observer.observe(element);

        });

    }


    /* ========================================================
       12. ELEMENTOS DE NAVEGACIÓN ACTIVOS
    ======================================================== */

    function initializeActiveNavigation() {

        if (!("IntersectionObserver" in window)) return;

        const sections = $$("main section[id]");

        const links = $$(".nav-link");

        if (!sections.length || !links.length) return;


        const linkMap = new Map();

        links.forEach((link) => {

            const href = link.getAttribute("href");

            if (href && href.startsWith("#")) {

                linkMap.set(
                    href.substring(1),
                    link
                );

            }

        });


        const observer = new IntersectionObserver(

            (entries) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) return;

                    links.forEach((link) => {

                        link.classList.remove("is-active");

                    });

                    const activeLink =
                        linkMap.get(entry.target.id);

                    if (activeLink) {

                        activeLink.classList.add("is-active");

                    }

                });

            },

            {

                rootMargin: "-35% 0px -55% 0px",

                threshold: 0

            }

        );


        sections.forEach((section) => {

            observer.observe(section);

        });

    }


    /* ========================================================
       13. CURSOR PERSONALIZADO
       Únicamente para computadoras.
    ======================================================== */

    function initializeCustomCursor() {

        if (!finePointer || reducedMotion) return;

        const dot = $("#cursorDot");

        const ring = $("#cursorRing");

        if (!dot || !ring) return;


        document.body.classList.add("has-custom-cursor");


        let x = -100;

        let y = -100;

        let ringX = -100;

        let ringY = -100;


        function animate() {

            ringX += (x - ringX) * 0.17;

            ringY += (y - ringY) * 0.17;

            dot.style.left = `${x}px`;

            dot.style.top = `${y}px`;

            ring.style.left = `${ringX}px`;

            ring.style.top = `${ringY}px`;

            app.pointerFrame =
                requestAnimationFrame(animate);

        }


        window.addEventListener(
            "pointermove",
            (event) => {

                x = event.clientX;

                y = event.clientY;

            },
            { passive: true }
        );


        $$("a, button, .camera-stage").forEach((element) => {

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
       14. BOTONES MAGNÉTICOS
       Solo se aplican a mouse.
    ======================================================== */

    function initializeMagneticButtons() {

        if (!finePointer || reducedMotion) return;

        $$(".button").forEach((button) => {

            button.addEventListener("pointermove", (event) => {

                const rect = button.getBoundingClientRect();

                const x =
                    event.clientX -
                    rect.left -
                    rect.width / 2;

                const y =
                    event.clientY -
                    rect.top -
                    rect.height / 2;

                button.style.transform =
                    `translate(${x * .045}px, ${y * .045}px)`;

            });


            button.addEventListener("pointerleave", () => {

                button.style.transform = "";

            });

        });

    }


    /* ========================================================
       15. TARJETAS DE FOTOGRAFÍA
    ======================================================== */

    function initializeCardInteractions() {

        if (!finePointer || reducedMotion) return;

        $$("[data-tilt]").forEach((card) => {

            card.addEventListener("pointermove", (event) => {

                const rect = card.getBoundingClientRect();

                const x =
                    (event.clientX - rect.left) / rect.width;

                const y =
                    (event.clientY - rect.top) / rect.height;

                const rotateY = (x - .5) * 6;

                const rotateX = (.5 - y) * 6;

                card.style.transform =
                    `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

            });


            card.addEventListener("pointerleave", () => {

                card.style.transform = "";

            });

        });

    }


    /* ========================================================
       16. DETALLES DEL SITIO
    ======================================================== */

    function initializeSiteDetails() {

        const year = $("[data-current-year]");

        if (year) {

            year.textContent =
                new Date().getFullYear();

        }


        // Detectar errores de fotografía.

        $$("img").forEach((image) => {

            image.addEventListener(
                "error",
                () => {

                    image.classList.add("image-unavailable");

                },
                { once: true }
            );

        });

    }


    /* ========================================================
       FIN DE LA PARTE 1
       La construcción de la cámara se continúa en la parte 2.
    ======================================================== */

    /* ========================================================
       LENS STUDIO PV
       JAVASCRIPT — PARTE 2 DE 4

       Modelo tridimensional:
       Canon EOS M50 Mark II
       Adaptador EF-EOS M
       Lente 50 mm
    ======================================================== */


    /* ========================================================
       17. INICIAR THREE.JS
    ======================================================== */

    async function initializeCamera() {

        const stage = $("#cameraStage");

        const fallback = $("#cameraFallback");

        const replayButton = $("#cameraReplay");

        if (!stage) return;


        try {

            // Three.js se descarga solamente cuando se necesita.
            const THREE = await import(CONFIG.threeURL);

            if (!stage.isConnected) return;


            /* =================================================
               18. ESCENA PRINCIPAL
            ================================================= */

            const scene = new THREE.Scene();

            scene.background = null;


            /* =================================================
               19. CÁMARA VIRTUAL
            ================================================= */

            const camera = new THREE.PerspectiveCamera(
                37,
                Math.max(stage.clientWidth, 1) /
                    Math.max(stage.clientHeight, 1),
                0.1,
                100
            );

            camera.position.set(0, 0.05, 7.8);

            camera.lookAt(0, 0, 0);


            /* =================================================
               20. RENDERIZADOR
            ================================================= */

            const renderer = new THREE.WebGLRenderer({

                alpha: true,

                antialias: true,

                powerPreference: "high-performance"

            });


            const pixelRatio = isMobile()
                ? CONFIG.mobilePixelRatio
                : CONFIG.desktopPixelRatio;


            renderer.setPixelRatio(
                Math.min(
                    window.devicePixelRatio || 1,
                    pixelRatio
                )
            );


            renderer.setSize(
                Math.max(stage.clientWidth, 1),
                Math.max(stage.clientHeight, 1)
            );


            renderer.outputColorSpace = THREE.SRGBColorSpace;

            renderer.toneMapping = THREE.ACESFilmicToneMapping;

            renderer.toneMappingExposure = 1.2;

            renderer.setClearColor(0x000000, 0);


            stage.appendChild(renderer.domElement);


            /* =================================================
               21. ILUMINACIÓN CINEMATOGRÁFICA
            ================================================= */

            const ambientLight = new THREE.AmbientLight(
                0xd9d6cd,
                1.8
            );

            scene.add(ambientLight);


            const hemisphereLight = new THREE.HemisphereLight(
                0xe0e8ec,
                0x17120b,
                1.25
            );

            scene.add(hemisphereLight);


            // Luz frontal cálida.
            const keyLight = new THREE.DirectionalLight(
                0xffdfaf,
                3.4
            );

            keyLight.position.set(-4, 5, 7);

            scene.add(keyLight);


            // Luz lateral azulada.
            const blueLight = new THREE.PointLight(
                0x7cbbd2,
                17,
                13
            );

            blueLight.position.set(4, 1, 3);

            scene.add(blueLight);


            // Luz dorada inferior.
            const goldLight = new THREE.PointLight(
                0xd1a66e,
                12,
                12
            );

            goldLight.position.set(-3, -3, 2);

            scene.add(goldLight);


            /* =================================================
               22. GRUPO PRINCIPAL DEL EQUIPO
            ================================================= */

            const cameraRoot = new THREE.Group();

            scene.add(cameraRoot);


            const bodyGroup = new THREE.Group();

            cameraRoot.add(bodyGroup);


            const lensGroup = new THREE.Group();

            cameraRoot.add(lensGroup);

            lensGroup.position.set(-0.22, -0.055, 0);


            /* =================================================
               23. MATERIALES
            ================================================= */

            const bodyMaterial = new THREE.MeshStandardMaterial({

                color: 0x202321,

                metalness: 0.78,

                roughness: 0.37

            });


            const bodyEdgeMaterial = new THREE.MeshStandardMaterial({

                color: 0x41413a,

                metalness: 0.83,

                roughness: 0.31

            });


            const blackMaterial = new THREE.MeshStandardMaterial({

                color: 0x101312,

                metalness: 0.66,

                roughness: 0.4

            });


            const rubberMaterial = new THREE.MeshStandardMaterial({

                color: 0x121413,

                metalness: 0.12,

                roughness: 0.88

            });


            const silverMaterial = new THREE.MeshStandardMaterial({

                color: 0xb7b5aa,

                metalness: 0.94,

                roughness: 0.23

            });


            const goldMaterial = new THREE.MeshStandardMaterial({

                color: 0xc6a575,

                metalness: 0.92,

                roughness: 0.25

            });


            const lensBarrelMaterial = new THREE.MeshStandardMaterial({

                color: 0x222522,

                metalness: 0.85,

                roughness: 0.31

            });


            const frontGlassMaterial = new THREE.MeshPhysicalMaterial({

                color: 0x426c80,

                metalness: 0.35,

                roughness: 0.09,

                transmission: 0.14,

                transparent: true,

                opacity: 0.94,

                clearcoat: 1,

                clearcoatRoughness: 0.035,

                ior: 1.5

            });


            const innerGlassMaterial = new THREE.MeshPhysicalMaterial({

                color: 0x091b28,

                metalness: 0.34,

                roughness: 0.11,

                clearcoat: 1,

                clearcoatRoughness: 0.03

            });


            const screenGlassMaterial = new THREE.MeshPhysicalMaterial({

                color: 0x17272d,

                metalness: 0.25,

                roughness: 0.1,

                clearcoat: 1,

                clearcoatRoughness: 0.04

            });


            const glowGlassMaterial = new THREE.MeshBasicMaterial({

                color: 0xa7d7e9,

                transparent: true,

                opacity: 0.28,

                side: THREE.DoubleSide,

                blending: THREE.AdditiveBlending,

                depthWrite: false

            });


            /* =================================================
               24. HERRAMIENTAS DE GEOMETRÍA
            ================================================= */

            function addBox(
                parent,
                width,
                height,
                depth,
                x,
                y,
                z,
                material,
                bevel = 0
            ) {

                const geometry = new THREE.BoxGeometry(
                    width,
                    height,
                    depth
                );

                const mesh = new THREE.Mesh(
                    geometry,
                    material
                );

                mesh.position.set(x, y, z);

                mesh.castShadow = true;

                mesh.receiveShadow = true;

                parent.add(mesh);

                return mesh;

            }


            function addCylinderZ(
                parent,
                radiusTop,
                radiusBottom,
                length,
                x,
                y,
                z,
                material,
                segments = 64
            ) {

                const geometry = new THREE.CylinderGeometry(
                    radiusTop,
                    radiusBottom,
                    length,
                    segments
                );

                // Girar el cilindro para que su eje sea Z.
                geometry.rotateX(Math.PI / 2);

                const mesh = new THREE.Mesh(
                    geometry,
                    material
                );

                mesh.position.set(x, y, z);

                mesh.castShadow = true;

                mesh.receiveShadow = true;

                parent.add(mesh);

                return mesh;

            }


            function addCylinderY(
                parent,
                radiusTop,
                radiusBottom,
                height,
                x,
                y,
                z,
                material,
                segments = 32
            ) {

                const geometry = new THREE.CylinderGeometry(
                    radiusTop,
                    radiusBottom,
                    height,
                    segments
                );

                const mesh = new THREE.Mesh(
                    geometry,
                    material
                );

                mesh.position.set(x, y, z);

                mesh.castShadow = true;

                parent.add(mesh);

                return mesh;

            }


            function addRing(
                parent,
                radius,
                thickness,
                z,
                material
            ) {

                const geometry = new THREE.TorusGeometry(
                    radius,
                    thickness,
                    14,
                    100
                );

                const mesh = new THREE.Mesh(
                    geometry,
                    material
                );

                mesh.position.z = z;

                parent.add(mesh);

                return mesh;

            }


            /* =================================================
               25. CUERPO PRINCIPAL DE LA CANON M50 MARK II
            ================================================= */

            const bodyShape = new THREE.Shape();


            // Parte inferior izquierda.
            bodyShape.moveTo(-1.47, -0.76);

            bodyShape.lineTo(0.91, -0.76);


            // Empuñadura derecha.
            bodyShape.quadraticCurveTo(
                1.08, -0.76,
                1.08, -0.58
            );

            bodyShape.lineTo(1.42, -0.51);

            bodyShape.quadraticCurveTo(
                1.53, -0.48,
                1.53, -0.33
            );

            bodyShape.lineTo(1.53, 0.46);

            bodyShape.quadraticCurveTo(
                1.53, 0.58,
                1.41, 0.61
            );


            // Hombro derecho.
            bodyShape.lineTo(0.96, 0.70);


            // Hump del visor y flash.
            bodyShape.lineTo(0.79, 0.96);

            bodyShape.quadraticCurveTo(
                0.73, 1.08,
                0.60, 1.08
            );

            bodyShape.lineTo(-0.37, 1.08);

            bodyShape.quadraticCurveTo(
                -0.49, 1.08,
                -0.55, 0.98
            );


            // Hombro izquierdo.
            bodyShape.lineTo(-0.70, 0.69);

            bodyShape.lineTo(-1.38, 0.69);


            // Cierre de la silueta.
            bodyShape.quadraticCurveTo(
                -1.51, 0.69,
                -1.51, 0.53
            );

            bodyShape.lineTo(-1.51, -0.60);

            bodyShape.quadraticCurveTo(
                -1.51, -0.76,
                -1.47, -0.76
            );


            const bodyGeometry = new THREE.ExtrudeGeometry(
                bodyShape,
                {

                    depth: 0.72,

                    bevelEnabled: true,

                    bevelThickness: 0.065,

                    bevelSize: 0.055,

                    bevelSegments: 3,

                    curveSegments: 14

                }
            );

            bodyGeometry.translate(0, 0, -0.36);


            const cameraBody = new THREE.Mesh(
                bodyGeometry,
                bodyMaterial
            );

            cameraBody.castShadow = true;

            cameraBody.receiveShadow = true;

            bodyGroup.add(cameraBody);


            /* =================================================
               26. PLACA FRONTAL
            ================================================= */

            const frontPanel = addBox(
                bodyGroup,
                2.78,
                1.31,
                0.045,
                0,
                -0.035,
                0.398,
                bodyEdgeMaterial
            );

            frontPanel.position.z = 0.39;


            const frontInset = addBox(
                bodyGroup,
                2.68,
                1.22,
                0.025,
                0,
                -0.035,
                0.419,
                bodyMaterial
            );


            /* =================================================
               27. PLACA DE IDENTIDAD
            ================================================= */

            function createCameraLabel() {

                const canvas = document.createElement("canvas");

                canvas.width = 512;

                canvas.height = 256;

                const ctx = canvas.getContext("2d");

                if (!ctx) return null;


                ctx.clearRect(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );


                ctx.fillStyle = "#d7d3c8";

                ctx.font = "bold 90px Arial";

                ctx.textAlign = "center";

                ctx.fillText(
                    "Canon",
                    256,
                    105
                );


                ctx.fillStyle = "#a6a297";

                ctx.font = "27px Arial";

                ctx.fillText(
                    "EOS M50 MARK II",
                    256,
                    170
                );


                const texture = new THREE.CanvasTexture(canvas);

                texture.colorSpace = THREE.SRGBColorSpace;

                return texture;

            }


            const logoTexture = createCameraLabel();


            if (logoTexture) {

                const logoMaterial = new THREE.MeshBasicMaterial({

                    map: logoTexture,

                    transparent: true,

                    depthWrite: false

                });


                const logoPlane = new THREE.Mesh(

                    new THREE.PlaneGeometry(.82, .41),

                    logoMaterial

                );


                logoPlane.position.set(
                    -0.18,
                    0.24,
                    0.448
                );

                bodyGroup.add(logoPlane);

            }


            /* =================================================
               28. GRIP FRONTAL DE LA CÁMARA
            ================================================= */

            const grip = addBox(
                bodyGroup,
                0.33,
                1.02,
                0.23,
                1.19,
                -0.005,
                0.42,
                rubberMaterial
            );

            grip.rotation.z = -0.02;


            // Relieve del grip.
            for (let index = 0; index < 7; index++) {

                addBox(
                    bodyGroup,
                    0.20,
                    0.022,
                    0.012,
                    1.19,
                    -0.37 + index * 0.12,
                    0.54,
                    bodyEdgeMaterial
                );

            }


            /* =================================================
               29. VISOR ELECTRÓNICO SUPERIOR
            ================================================= */

            const viewfinderBase = addBox(
                bodyGroup,
                0.54,
                0.24,
                0.52,
                0.12,
                0.86,
                -0.03,
                blackMaterial
            );

            viewfinderBase.rotation.y = -0.03;


            const viewfinderGlass = addBox(
                bodyGroup,
                0.34,
                0.14,
                0.035,
                0.12,
                0.87,
                -0.31,
                screenGlassMaterial
            );


            addBox(
                bodyGroup,
                0.38,
                0.18,
                0.05,
                0.12,
                0.87,
                -0.34,
                bodyEdgeMaterial
            );


            /* =================================================
               30. FLASH SUPERIOR
            ================================================= */

            addBox(
                bodyGroup,
                0.83,
                0.14,
                0.28,
                -0.06,
                0.94,
                0.005,
                blackMaterial
            );


            const flashFace = addBox(
                bodyGroup,
                0.66,
                0.055,
                0.12,
                -0.06,
                1.015,
                0.015,
                silverMaterial
            );


            /* =================================================
               31. ZAPATA SUPERIOR
            ================================================= */

            addBox(
                bodyGroup,
                0.48,
                0.045,
                0.25,
                0.09,
                1.105,
                -0.025,
                silverMaterial
            );


            addBox(
                bodyGroup,
                0.34,
                0.035,
                0.18,
                0.09,
                1.145,
                -0.025,
                blackMaterial
            );


            /* =================================================
               32. DIAL DE CONTROL
            ================================================= */

            const mainDial = addCylinderY(
                bodyGroup,
                0.18,
                0.16,
                0.09,
                0.70,
                0.83,
                0.035,
                bodyEdgeMaterial,
                48
            );


            for (let index = 0; index < 12; index++) {

                const angle =
                    (index / 12) * Math.PI * 2;

                const tooth = addBox(
                    bodyGroup,
                    0.025,
                    0.035,
                    0.09,
                    0,
                    0,
                    0,
                    goldMaterial
                );

                tooth.position.set(
                    0.70 + Math.cos(angle) * 0.18,
                    0.83,
                    0.035 + Math.sin(angle) * 0.18
                );

            }


            /* =================================================
               33. BOTÓN DE DISPARO
            ================================================= */

            addCylinderY(
                bodyGroup,
                0.085,
                0.09,
                0.11,
                1.14,
                0.87,
                0.09,
                silverMaterial
            );


            addCylinderY(
                bodyGroup,
                0.055,
                0.055,
                0.035,
                1.14,
                0.94,
                0.09,
                goldMaterial
            );


            /* =================================================
               FIN DE LA PARTE 2

               La montura EF-EOS M y el lente 50 mm
               continúan en la siguiente parte.
            ==================================================== */

    /* ========================================================
       LENS STUDIO PV
       JAVASCRIPT — PARTE 3 DE 4

       Adaptador EF-EOS M
       Lente Canon 50 mm
       Cristal óptico
       Pantalla posterior
       Controles táctiles
    ======================================================== */


            /* =================================================
               34. MONTURA DE LA CÁMARA
            ================================================= */

            // Aro metálico de la montura EOS M.
            addRing(
                lensGroup,
                0.75,
                0.065,
                0.405,
                silverMaterial
            );


            // Base metálica de la montura.
            addCylinderZ(
                lensGroup,
                0.69,
                0.69,
                0.16,
                0,
                0,
                0.49,
                blackMaterial
            );


            addRing(
                lensGroup,
                0.67,
                0.035,
                0.575,
                goldMaterial
            );


            // Tornillos de la montura.
            for (let index = 0; index < 8; index++) {

                const angle =
                    (index / 8) * Math.PI * 2;

                const screw = new THREE.Mesh(
                    new THREE.SphereGeometry(0.026, 12, 12),
                    silverMaterial
                );

                screw.position.set(
                    Math.cos(angle) * 0.67,
                    Math.sin(angle) * 0.67,
                    0.59
                );

                lensGroup.add(screw);

            }


            /* =================================================
               35. ADAPTADOR EF-EOS M
               Pieza independiente entre cuerpo y lente.
            ================================================= */

            const adapterGroup = new THREE.Group();

            lensGroup.add(adapterGroup);


            // Parte posterior del adaptador.
            addCylinderZ(
                adapterGroup,
                0.64,
                0.64,
                0.15,
                0,
                0,
                0.66,
                bodyEdgeMaterial
            );


            addRing(
                adapterGroup,
                0.65,
                0.035,
                0.745,
                silverMaterial
            );


            // Cuerpo cilíndrico del adaptador.
            addCylinderZ(
                adapterGroup,
                0.62,
                0.62,
                0.37,
                0,
                0,
                0.92,
                blackMaterial
            );


            // Anillo de unión frontal.
            addRing(
                adapterGroup,
                0.625,
                0.045,
                1.105,
                goldMaterial
            );


            // Borde metálico frontal.
            addRing(
                adapterGroup,
                0.60,
                0.025,
                1.13,
                silverMaterial
            );


            // Pequeños detalles del adaptador.
            for (let index = 0; index < 24; index++) {

                const angle =
                    (index / 24) * Math.PI * 2;

                const detail = new THREE.Mesh(
                    new THREE.BoxGeometry(
                        0.025,
                        0.075,
                        0.035
                    ),
                    rubberMaterial
                );

                detail.position.set(
                    Math.cos(angle) * 0.62,
                    Math.sin(angle) * 0.62,
                    0.94
                );

                detail.rotation.z = angle;

                adapterGroup.add(detail);

            }


            /* =================================================
               36. LENTE 50 MM
            ================================================= */

            // Sección trasera del objetivo.
            addCylinderZ(
                lensGroup,
                0.59,
                0.65,
                0.25,
                0,
                0,
                1.23,
                lensBarrelMaterial
            );


            // Anillo posterior del objetivo.
            addRing(
                lensGroup,
                0.63,
                0.035,
                1.37,
                goldMaterial
            );


            // Cuerpo principal.
            addCylinderZ(
                lensGroup,
                0.68,
                0.64,
                0.72,
                0,
                0,
                1.83,
                lensBarrelMaterial
            );


            // Anillo de enfoque.
            addCylinderZ(
                lensGroup,
                0.70,
                0.70,
                0.32,
                0,
                0,
                1.75,
                rubberMaterial
            );


            // Extremo frontal.
            addCylinderZ(
                lensGroup,
                0.70,
                0.67,
                0.20,
                0,
                0,
                2.29,
                blackMaterial
            );


            // Aro exterior del lente.
            addRing(
                lensGroup,
                0.69,
                0.045,
                2.40,
                goldMaterial
            );


            addRing(
                lensGroup,
                0.61,
                0.025,
                2.405,
                silverMaterial
            );


            /* =================================================
               37. TEXTURA DEL ANILLO DE ENFOQUE
            ================================================= */

            const focusKnurlMaterial =
                new THREE.MeshStandardMaterial({

                    color: 0x484943,

                    metalness: 0.62,

                    roughness: 0.72

                });


            for (let index = 0; index < 42; index++) {

                const angle =
                    (index / 42) * Math.PI * 2;

                const rib = new THREE.Mesh(
                    new THREE.BoxGeometry(
                        0.027,
                        0.10,
                        0.045
                    ),
                    focusKnurlMaterial
                );

                rib.position.set(
                    Math.cos(angle) * 0.697,
                    Math.sin(angle) * 0.697,
                    1.77
                );

                rib.rotation.z = angle;

                lensGroup.add(rib);

            }


            /* =================================================
               38. DETALLES METÁLICOS DEL OBJETIVO
            ================================================= */

            const lensRings = [

                { radius: 0.68, z: 1.42, size: 0.018 },

                { radius: 0.70, z: 1.54, size: 0.023 },

                { radius: 0.70, z: 2.00, size: 0.019 },

                { radius: 0.685, z: 2.16, size: 0.022 }

            ];


            lensRings.forEach((item, index) => {

                addRing(
                    lensGroup,
                    item.radius,
                    item.size,
                    item.z,
                    index % 2 === 0
                        ? goldMaterial
                        : silverMaterial
                );

            });


            /* =================================================
               39. CRISTAL FRONTAL
            ================================================= */

            const frontGlass = new THREE.Mesh(

                new THREE.CircleGeometry(0.575, 80),

                frontGlassMaterial

            );

            frontGlass.position.z = 2.409;

            lensGroup.add(frontGlass);


            const innerGlass = new THREE.Mesh(

                new THREE.CircleGeometry(0.405, 80),

                innerGlassMaterial

            );

            innerGlass.position.z = 2.415;

            lensGroup.add(innerGlass);


            const innerHighlight = new THREE.Mesh(

                new THREE.CircleGeometry(0.24, 64),

                new THREE.MeshBasicMaterial({

                    color: 0x284b62,

                    transparent: true,

                    opacity: 0.45

                })

            );

            innerHighlight.position.set(
                -0.08,
                0.07,
                2.42
            );

            lensGroup.add(innerHighlight);


            // Reflejo óptico.
            const glassReflection = new THREE.Mesh(

                new THREE.CircleGeometry(0.46, 64),

                new THREE.MeshBasicMaterial({

                    color: 0xa5d1dd,

                    transparent: true,

                    opacity: 0.16,

                    depthWrite: false

                })

            );

            glassReflection.position.set(
                -0.11,
                0.13,
                2.425
            );

            glassReflection.scale.set(.8, .26, 1);

            glassReflection.rotation.z = -.65;

            lensGroup.add(glassReflection);


            /* =================================================
               40. DIAFRAGMA INTERIOR
            ================================================= */

            const irisGroup = new THREE.Group();

            irisGroup.position.z = 2.43;

            lensGroup.add(irisGroup);


            const irisMaterial = new THREE.MeshStandardMaterial({

                color: 0x101d23,

                metalness: .77,

                roughness: .29,

                side: THREE.DoubleSide

            });


            const bladeCount = 9;


            for (let index = 0; index < bladeCount; index++) {

                const angle =
                    index * Math.PI * 2 / bladeCount;

                const shape = new THREE.Shape();

                const points = [

                    [0.08, 0.06],

                    [0.41, 0.17],

                    [0.37, 0.31],

                    [0.11, 0.22]

                ];


                points.forEach(([x, y], pointIndex) => {

                    const rotatedX =
                        x * Math.cos(angle) -
                        y * Math.sin(angle);

                    const rotatedY =
                        x * Math.sin(angle) +
                        y * Math.cos(angle);


                    if (pointIndex === 0) {

                        shape.moveTo(
                            rotatedX,
                            rotatedY
                        );

                    } else {

                        shape.lineTo(
                            rotatedX,
                            rotatedY
                        );

                    }

                });


                shape.closePath();


                const blade = new THREE.Mesh(

                    new THREE.ShapeGeometry(shape),

                    irisMaterial

                );

                blade.position.z = index * .0005;

                irisGroup.add(blade);

            }


            const irisCenter = new THREE.Mesh(

                new THREE.CircleGeometry(.10, 48),

                new THREE.MeshBasicMaterial({
                    color: 0x020608
                })

            );

            irisCenter.position.z = .01;

            irisGroup.add(irisCenter);


            /* =================================================
               41. TEXTO DEL LENTE 50 MM
            ================================================= */

            function createLensLabel() {

                const canvas = document.createElement("canvas");

                canvas.width = 512;

                canvas.height = 192;

                const ctx = canvas.getContext("2d");

                if (!ctx) return null;


                ctx.clearRect(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );


                ctx.textAlign = "center";

                ctx.fillStyle = "#d9c8a5";

                ctx.font = "bold 75px Arial";

                ctx.fillText(
                    "50mm",
                    256,
                    88
                );


                ctx.fillStyle = "#c8c5bb";

                ctx.font = "26px Arial";

                ctx.fillText(
                    "EF LENS",
                    256,
                    138
                );


                const texture = new THREE.CanvasTexture(canvas);

                texture.colorSpace = THREE.SRGBColorSpace;

                return texture;

            }


            const lensLabelTexture = createLensLabel();


            if (lensLabelTexture) {

                const label = new THREE.Mesh(

                    new THREE.PlaneGeometry(.44, .16),

                    new THREE.MeshBasicMaterial({

                        map: lensLabelTexture,

                        transparent: true,

                        depthWrite: false

                    })

                );

                label.position.set(
                    .43,
                    -.34,
                    1.92
                );

                label.rotation.z = -.12;

                lensGroup.add(label);

            }


            /* =================================================
               42. PANTALLA POSTERIOR
               Se aprecia al girar la cámara.
            ================================================= */

            const rearFrame = addBox(

                bodyGroup,

                1.03,

                .70,

                .045,

                .16,

                -.075,

                -.395,

                bodyEdgeMaterial

            );


            rearFrame.rotation.y = Math.PI;


            const rearScreen = new THREE.Mesh(

                new THREE.PlaneGeometry(.91, .58),

                screenGlassMaterial

            );

            rearScreen.position.set(
                .16,
                -.075,
                -.421
            );

            rearScreen.rotation.y = Math.PI;

            bodyGroup.add(rearScreen);


            // Pequeño reflejo de pantalla.
            const rearScreenReflection = new THREE.Mesh(

                new THREE.PlaneGeometry(.76, .08),

                new THREE.MeshBasicMaterial({

                    color: 0x91b3c2,

                    transparent: true,

                    opacity: .14

                })

            );

            rearScreenReflection.position.set(
                .16,
                .17,
                -.423
            );

            rearScreenReflection.rotation.y = Math.PI;

            bodyGroup.add(rearScreenReflection);


            /* =================================================
               43. BOTONES POSTERIORES
            ================================================= */

            const rearButtons = [

                [-.68, .30],

                [-.68, .06],

                [-.68, -.18],

                [.87, .24],

                [.87, .02],

                [.87, -.22],

                [.87, -.43]

            ];


            rearButtons.forEach(([x, y], index) => {

                const button = new THREE.Mesh(

                    new THREE.CylinderGeometry(
                        .055,
                        .055,
                        .045,
                        24
                    ),

                    index === 0
                        ? goldMaterial
                        : blackMaterial

                );

                button.position.set(x, y, -.405);

                button.rotation.x = Math.PI / 2;

                bodyGroup.add(button);

            });


            /* =================================================
               44. VISOR POSTERIOR
            ================================================= */

            const rearViewfinder = addBox(

                bodyGroup,

                .49,

                .21,

                .13,

                .12,

                .83,

                -.39,

                blackMaterial

            );

            rearViewfinder.rotation.y = Math.PI;


            /* =================================================
               45. ZONAS LATERALES DE CORREA
            ================================================= */

            for (const side of [-1, 1]) {

                const lug = addBox(

                    bodyGroup,

                    .13,

                    .19,

                    .19,

                    side * 1.49,

                    .42,

                    -.02,

                    silverMaterial

                );


                const darkLug = addBox(

                    bodyGroup,

                    .085,

                    .12,

                    .21,

                    side * 1.51,

                    .42,

                    .02,

                    blackMaterial

                );

            }


            /* =================================================
               FIN DE LA PARTE 3

               Continúa con la interacción de cámara y
               el sistema de animación en la parte 4.
            ==================================================== */

    /* ========================================================
       LENS STUDIO PV
       JAVASCRIPT — PARTE 4 DE 4

       Control táctil
       Rotación 360 grados
       Movimiento del modelo
       Partículas ambientales
       Adaptación móvil
       Ahorro de recursos
       Inicialización
    ======================================================== */


            /* =================================================
               46. PARTÍCULAS AMBIENTALES
            ================================================= */

            const particleCount = isMobile() ? 65 : 180;

            const particlePositions =
                new Float32Array(particleCount * 3);

            for (let index = 0; index < particleCount; index++) {

                const radius = 2.5 + Math.random() * 2.1;

                const theta = Math.random() * Math.PI * 2;

                const x = Math.cos(theta) * radius;

                const y = Math.sin(theta) * radius;

                const z = (Math.random() - .5) * 5;


                particlePositions[index * 3] = x;

                particlePositions[index * 3 + 1] = y;

                particlePositions[index * 3 + 2] = z;

            }


            const particleGeometry = new THREE.BufferGeometry();

            particleGeometry.setAttribute(

                "position",

                new THREE.BufferAttribute(
                    particlePositions,
                    3
                )

            );


            const particles = new THREE.Points(

                particleGeometry,

                new THREE.PointsMaterial({

                    color: 0xd9bf91,

                    size: isMobile() ? .018 : .022,

                    transparent: true,

                    opacity: .55,

                    depthWrite: false,

                    sizeAttenuation: true

                })

            );


            scene.add(particles);


            /* =================================================
               47. ARO ORBITAL DECORATIVO
            ================================================= */

            const orbit = new THREE.Mesh(

                new THREE.TorusGeometry(
                    2.02,
                    .006,
                    8,
                    140
                ),

                new THREE.MeshBasicMaterial({

                    color: 0xc6a575,

                    transparent: true,

                    opacity: .42

                })

            );


            orbit.rotation.x = .85;

            orbit.rotation.y = .18;

            cameraRoot.add(orbit);


            const secondOrbit = new THREE.Mesh(

                new THREE.TorusGeometry(
                    2.18,
                    .004,
                    8,
                    140
                ),

                new THREE.MeshBasicMaterial({

                    color: 0x789cac,

                    transparent: true,

                    opacity: .23

                })

            );


            secondOrbit.rotation.x = -.9;

            secondOrbit.rotation.y = .45;

            cameraRoot.add(secondOrbit);


            /* =================================================
               48. POSICIÓN INICIAL
            ================================================= */

            cameraRoot.position.set(
                0,
                .02,
                0
            );


            cameraRoot.rotation.set(
                .055,
                -.18,
                -.025
            );


            const scaleCamera = () => {

                cameraRoot.scale.setScalar(
                    isMobile() ? .86 : 1
                );

            };


            scaleCamera();


            /* =================================================
               49. VARIABLES DE MOVIMIENTO
            ================================================= */

            const movement = {

                currentYaw: -.18,

                targetYaw: -.18,

                currentPitch: .055,

                targetPitch: .055,

                dragging: false,

                pointerX: 0,

                pointerY: 0,

                lastInteraction: 0,

                spinning: false

            };


            /* =================================================
               50. DETECTAR ARRASTRE DEL MOUSE O DEDO
            ================================================= */

            function pointerDown(event) {

                if (event.pointerType === "mouse" && event.button !== 0) {
                    return;
                }

                movement.dragging = true;

                movement.pointerX = event.clientX;

                movement.pointerY = event.clientY;

                movement.lastInteraction = performance.now();

                stage.classList.add("is-dragging");

                try {

                    stage.setPointerCapture(event.pointerId);

                } catch (error) {

                    // Algunos navegadores pueden no aceptar
                    // la captura del puntero.

                }

            }


            /* =================================================
               51. GIRAR LA CÁMARA CON EL MOVIMIENTO
            ================================================= */

            function pointerMove(event) {

                if (!movement.dragging) return;


                const deltaX =
                    event.clientX - movement.pointerX;

                const deltaY =
                    event.clientY - movement.pointerY;


                movement.pointerX = event.clientX;

                movement.pointerY = event.clientY;


                // Giro horizontal de la cámara.
                movement.targetYaw += deltaX * .009;


                // Inclinación vertical en mouse.
                // En celulares se prioriza el desplazamiento
                // vertical de la página.
                if (event.pointerType !== "touch") {

                    movement.targetPitch += deltaY * .006;

                }


                movement.targetPitch = Math.max(

                    -.45,

                    Math.min(
                        .45,
                        movement.targetPitch
                    )

                );


                movement.lastInteraction = performance.now();

            }


            /* =================================================
               52. FINALIZAR ARRASTRE
            ================================================= */

            function pointerUp(event) {

                if (!movement.dragging) return;

                movement.dragging = false;

                stage.classList.remove("is-dragging");


                if (
                    event &&
                    stage.hasPointerCapture &&
                    stage.hasPointerCapture(event.pointerId)
                ) {

                    stage.releasePointerCapture(event.pointerId);

                }

            }


            stage.addEventListener(
                "pointerdown",
                pointerDown
            );

            stage.addEventListener(
                "pointermove",
                pointerMove
            );

            stage.addEventListener(
                "pointerup",
                pointerUp
            );

            stage.addEventListener(
                "pointercancel",
                pointerUp
            );

            stage.addEventListener(
                "lostpointercapture",
                pointerUp
            );


            /* =================================================
               53. REINICIAR MOVIMIENTO
            ================================================= */

            if (replayButton) {

                replayButton.addEventListener("click", () => {

                    movement.targetYaw += Math.PI * 2;

                    movement.targetPitch = .055;

                    movement.lastInteraction = performance.now();

                    replayButton.classList.add("is-playing");

                    window.setTimeout(() => {

                        replayButton.classList.remove("is-playing");

                    }, 1500);

                });

            }


            /* =================================================
               54. CAMBIAR TAMAÑO DE LA ESCENA
            ================================================= */

            function resizeCamera() {

                const width = Math.max(
                    stage.clientWidth,
                    1
                );

                const height = Math.max(
                    stage.clientHeight,
                    1
                );


                camera.aspect = width / height;

                camera.updateProjectionMatrix();


                renderer.setPixelRatio(

                    Math.min(

                        window.devicePixelRatio || 1,

                        isMobile()
                            ? CONFIG.mobilePixelRatio
                            : CONFIG.desktopPixelRatio

                    )

                );


                renderer.setSize(width, height, false);


                scaleCamera();

            }


            window.addEventListener(
                "resize",
                resizeCamera,
                { passive: true }
            );


            if ("ResizeObserver" in window) {

                const resizeObserver = new ResizeObserver(() => {

                    resizeCamera();

                });

                resizeObserver.observe(stage);

            }


            /* =================================================
               55. INFORMACIÓN DEL ESTADO
            ================================================= */

            const clock = new THREE.Clock();

            let previousTime = 0;

            let animationFrame = null;

            let isInViewport = false;

            let isPageVisible = !document.hidden;

            let lastRender = 0;


            // 30 FPS en móviles, hasta 45 FPS en computadoras.
            const targetFPS = isMobile() ? 30 : 45;

            const frameInterval = 1000 / targetFPS;


            /* =================================================
               56. ACTUALIZAR MODELO 3D
            ================================================= */

            function updateCamera(delta, elapsed) {


                /* AUTO ROTACIÓN */

                if (
                    !movement.dragging &&
                    !reducedMotion
                ) {

                    // Rotación suave en reposo.
                    movement.targetYaw += delta * .105;

                }


                /* SUAVIZADO HORIZONTAL */

                movement.currentYaw += (

                    movement.targetYaw -
                    movement.currentYaw

                ) * .085;


                /* SUAVIZADO VERTICAL */

                movement.currentPitch += (

                    movement.targetPitch -
                    movement.currentPitch

                ) * .08;


                /* APLICAR MOVIMIENTO */

                cameraRoot.rotation.y =
                    movement.currentYaw;

                cameraRoot.rotation.x =
                    movement.currentPitch;


                /* INCLINACIÓN SUTIL */

                cameraRoot.rotation.z = reducedMotion
                    ? 0
                    : Math.sin(elapsed * .55) * .014;


                /* MOVIMIENTO VERTICAL */

                cameraRoot.position.y = reducedMotion
                    ? 0
                    : Math.sin(elapsed * .8) * .035;


                /* MOVIMIENTO DEL DIAFRAGMA */

                irisGroup.rotation.z = reducedMotion
                    ? 0
                    : Math.sin(elapsed * .35) * .025;


                /* PARTÍCULAS */

                if (!reducedMotion) {

                    particles.rotation.y += delta * .018;

                    particles.rotation.x =
                        Math.sin(elapsed * .15) * .035;

                    orbit.rotation.z += delta * .055;

                    secondOrbit.rotation.z -= delta * .035;

                }

            }


            /* =================================================
               57. BUCLE DE RENDERIZADO
            ================================================= */

            function renderFrame(timestamp) {

                animationFrame = null;


                if (
                    !isInViewport ||
                    !isPageVisible
                ) {

                    return;

                }


                if (
                    timestamp - lastRender < frameInterval
                ) {

                    animationFrame =
                        requestAnimationFrame(renderFrame);

                    return;

                }


                const delta = Math.min(

                    previousTime
                        ? (timestamp - previousTime) / 1000
                        : .016,

                    .045

                );


                previousTime = timestamp;

                lastRender = timestamp;


                const elapsed = clock.getElapsedTime();


                updateCamera(
                    delta,
                    elapsed
                );


                renderer.render(
                    scene,
                    camera
                );


                animationFrame =
                    requestAnimationFrame(renderFrame);

            }


            /* =================================================
               58. INICIAR / DETENER RENDERIZADO
            ================================================= */

            function startRendering() {

                if (
                    animationFrame !== null ||
                    !isInViewport ||
                    !isPageVisible
                ) {

                    return;

                }


                previousTime = 0;

                animationFrame =
                    requestAnimationFrame(renderFrame);

            }


            function stopRendering() {

                if (animationFrame === null) return;

                cancelAnimationFrame(animationFrame);

                animationFrame = null;

            }


            /* =================================================
               59. VISIBILIDAD DE LA CÁMARA EN PANTALLA
            ================================================= */

            if ("IntersectionObserver" in window) {

                const stageObserver = new IntersectionObserver(

                    (entries) => {

                        entries.forEach((entry) => {

                            isInViewport = entry.isIntersecting;

                            if (isInViewport) {

                                startRendering();

                            } else {

                                stopRendering();

                            }

                        });

                    },

                    {

                        threshold: 0,

                        rootMargin: "100px 0px 100px 0px"

                    }

                );


                stageObserver.observe(stage);

            } else {

                isInViewport = true;

                startRendering();

            }


            /* =================================================
               60. PAUSA CUANDO SE CAMBIA DE PESTAÑA
            ================================================= */

            document.addEventListener(
                "visibilitychange",
                () => {

                    isPageVisible = !document.hidden;


                    if (isPageVisible) {

                        startRendering();

                    } else {

                        stopRendering();

                    }

                }
            );


            /* =================================================
               61. ACTIVAR LA CÁMARA
            ================================================= */

            app.camera = {

                scene,

                camera,

                renderer,

                cameraRoot,

                bodyGroup,

                lensGroup,

                startRendering,

                stopRendering,

                resizeCamera

            };


            app.cameraInitialized = true;


            if (fallback) {

                fallback.style.display = "none";

            }


            stage.classList.add("camera-loaded");


            console.info(
                "Lens Studio PV: Canon M50 Mark II 3D iniciada."
            );


            /* =================================================
               62. LIMPIEZA AL CERRAR LA PÁGINA
            ================================================= */

            window.addEventListener(
                "pagehide",
                () => {

                    stopRendering();

                    renderer.dispose();

                    scene.traverse((object) => {

                        if (object.geometry) {

                            object.geometry.dispose();

                        }

                        if (object.material) {

                            const materials = Array.isArray(object.material)
                                ? object.material
                                : [object.material];

                            materials.forEach((material) => {

                                if (material.map) {

                                    material.map.dispose();

                                }

                                material.dispose();

                            });

                        }

                    });

                },
                { once: true }
            );


        } catch (error) {

            app.cameraFailed = true;

            console.warn(
                "No se pudo cargar la cámara 3D. Se mostrará la versión alternativa.",
                error
            );


            if (fallback) {

                fallback.style.display = "grid";

            }


            stage.classList.add("camera-fallback-active");

        }

    }



    /* ========================================================
       63. CARGA DIFERIDA DE LA CÁMARA
       No descarga Three.js hasta acercarse al objeto.
    ======================================================== */

    function initializeCameraOnDemand() {

        const stage = $("#cameraStage");

        if (!stage) return;


        if (!("IntersectionObserver" in window)) {

            initializeCamera();

            return;

        }


        const observer = new IntersectionObserver(

            (entries) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) return;


                    observer.unobserve(stage);

                    initializeCamera();

                });

            },

            {

                rootMargin: "250px 0px 250px 0px",

                threshold: 0

            }

        );


        observer.observe(stage);


        // No dejar el objeto pendiente si el usuario
        // pulsa inmediatamente su botón de movimiento.
        const replayButton = $("#cameraReplay");

        if (replayButton) {

            replayButton.addEventListener(
                "click",
                () => {

                    if (
                        !app.cameraInitialized &&
                        !app.cameraFailed
                    ) {

                        observer.unobserve(stage);

                        initializeCamera();

                    }

                },
                { once: true }
            );

        }

    }



    /* ========================================================
       64. INICIALIZAR TODA LA PÁGINA
    ======================================================== */

    function initializeLensStudio() {

        if (app.initialized) return;

        app.initialized = true;


        // Clases necesarias para animaciones CSS.
        document.documentElement.classList.add("js-ready");


        initializePreloader();

        initializeHeader();

        initializeMenu();

        initializeScrollProgress();

        initializeBackToTop();

        initializeAnchorLinks();

        initializeReveal();

        initializeActiveNavigation();

        initializeCustomCursor();

        initializeMagneticButtons();

        initializeCardInteractions();

        initializeSiteDetails();

        initializeCameraOnDemand();


        console.info(
            "LENS STUDIO PV — EXPERIENCIA MOBILE FIRST INICIADA"
        );

    }



    /* ========================================================
       65. ARRANQUE
    ======================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeLensStudio,
            { once: true }
        );

    } else {

        initializeLensStudio();

    }


})();
