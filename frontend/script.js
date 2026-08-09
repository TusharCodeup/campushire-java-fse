const canvas = document.querySelector("#worldCanvas");
const loadingScreen = document.querySelector("#loadingScreen");
const loadPercent = document.querySelector("#loadPercent");
const activeZone = document.querySelector("#activeZone");
const scrollMeter = document.querySelector("#scrollMeter");
const nextPortal = document.querySelector("#nextPortal");
const sections = Array.from(document.querySelectorAll(".content-zone"));
const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const mapDots = Array.from(document.querySelectorAll("[data-map-dot]"));
const revealItems = Array.from(document.querySelectorAll(".reveal"));
const tiltItems = Array.from(document.querySelectorAll("[data-tilt]"));
const projectCards = Array.from(document.querySelectorAll(".project-card"));

const state = {
    scroll: 0,
    targetScroll: 0,
    mouseX: 0,
    mouseY: 0,
    strafe: 0,
    targetStrafe: 0,
    activeIndex: 0,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
};

document.body.classList.add("loading");

boot();

async function boot() {
    setupInterface();
    const loader = runLoader();

    try {
        await initThreeWorld();
    } catch (error) {
        console.warn("Three.js world failed, using canvas fallback.", error);
        initCanvasWorld();
    }

    await loader;
    finishLoader();
}

function runLoader() {
    return new Promise((resolve) => {
        let progress = 0;
        const timer = window.setInterval(() => {
            progress += Math.max(1, (92 - progress) * 0.11);
            updateLoader(progress);

            if (progress >= 92) {
                window.clearInterval(timer);
                updateLoader(100);
                window.setTimeout(resolve, 340);
            }
        }, 80);
    });
}

function updateLoader(value) {
    loadPercent.textContent = `${Math.min(100, Math.round(value))}%`;
}

function finishLoader() {
    loadingScreen.classList.add("hidden");
    document.body.classList.remove("loading");
}

function setupInterface() {
    updateScrollState();
    setupRevealObserver();
    setupActiveObserver();
    setupNavigation();
    setupTiltCards();

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    window.addEventListener("mousemove", (event) => {
        state.mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
        state.mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        if (key === "w") {
            window.scrollBy({ top: -window.innerHeight * 0.75, behavior: "smooth" });
        }
        if (key === "s") {
            window.scrollBy({ top: window.innerHeight * 0.75, behavior: "smooth" });
        }
        if (key === "a") {
            state.targetStrafe = -2.2;
        }
        if (key === "d") {
            state.targetStrafe = 2.2;
        }
    });

    window.addEventListener("keyup", (event) => {
        const key = event.key.toLowerCase();
        if (key === "a" || key === "d") {
            state.targetStrafe = 0;
        }
    });
}

function setupNavigation() {
    nextPortal.addEventListener("click", () => {
        const nextIndex = Math.min(sections.length - 1, state.activeIndex + 1);
        sections[nextIndex].scrollIntoView({ behavior: "smooth", block: "start" });
    });

    [...navLinks, ...mapDots].forEach((link) => {
        link.addEventListener("click", (event) => {
            const href = link.getAttribute("href");
            if (!href || !href.startsWith("#")) {
                return;
            }

            const target = document.querySelector(href);
            if (!target) {
                return;
            }

            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
}

function setupRevealObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("in-view");
                observer.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.12
    });

    revealItems.forEach((item) => observer.observe(item));
}

function setupActiveObserver() {
    const observer = new IntersectionObserver((entries) => {
        const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) {
            return;
        }

        const index = sections.indexOf(visible.target);
        if (index >= 0) {
            setActiveZone(index);
        }
    }, {
        threshold: [0.22, 0.38, 0.54, 0.72]
    });

    sections.forEach((section) => observer.observe(section));
}

function setActiveZone(index) {
    state.activeIndex = index;
    const section = sections[index];
    const zoneName = section.dataset.zone || "Unknown zone";
    activeZone.textContent = zoneName;

    const id = section.id;
    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
    mapDots.forEach((dot) => {
        dot.classList.toggle("active", dot.getAttribute("href") === `#${id}`);
    });
}

function setupTiltCards() {
    if (state.reducedMotion) {
        return;
    }

    tiltItems.forEach((item) => {
        item.addEventListener("mousemove", (event) => {
            const rect = item.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            const rotateX = Math.max(-8, Math.min(8, y * -10));
            const rotateY = Math.max(-8, Math.min(8, x * 12));
            item.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -2px, 0)`;
        });

        item.addEventListener("mouseleave", () => {
            item.style.transform = "";
        });
    });
}

function updateScrollState() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.targetScroll = clamp(window.scrollY / maxScroll, 0, 1);
    document.body.classList.toggle("has-entered-world", window.scrollY > 90);
    scrollMeter.style.width = `${state.targetScroll * 100}%`;
    updateProjectStack();
}

function updateProjectStack() {
    projectCards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        const progress = clamp((window.innerHeight * 0.34 - rect.top) / (window.innerHeight * 0.7), 0, 1);
        const scale = 1 - progress * (0.025 * (projectCards.length - index));
        card.style.setProperty("--stack-scale", scale.toFixed(3));
    });
}

async function initThreeWorld() {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js");
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.032);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 260);
    camera.position.set(0, 4.7, 19);

    const world = new THREE.Group();
    scene.add(world);

    const ambient = new THREE.AmbientLight(0xffe8dc, 0.38);
    scene.add(ambient);

    const redLight = new THREE.PointLight(0xff2238, 38, 90);
    redLight.position.set(0, 6, 5);
    scene.add(redLight);

    const amberLight = new THREE.PointLight(0xf7b15b, 12, 80);
    amberLight.position.set(-12, 5, -26);
    scene.add(amberLight);

    const ground = new THREE.GridHelper(190, 90, 0xff2238, 0x3f171b);
    ground.position.y = -2;
    ground.material.transparent = true;
    ground.material.opacity = 0.28;
    world.add(ground);

    const groundPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(220, 220),
        new THREE.MeshBasicMaterial({
            color: 0x020302,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide
        })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -2.05;
    world.add(groundPlane);

    const portals = createPortals(THREE, world);
    const towers = createDataTowers(THREE, world);
    const crystals = createCrystals(THREE, world);
    const tendrils = createTendrils(THREE, world);
    const particles = createParticles(THREE, scene);
    const clock = new THREE.Clock();

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    function animate() {
        const dt = Math.min(0.06, clock.getDelta());
        const elapsed = clock.elapsedTime;

        state.scroll = damp(state.scroll, state.targetScroll, 4.2, dt);
        state.strafe = damp(state.strafe, state.targetStrafe, 5, dt);

        const cameraZ = 20 - state.scroll * 118;
        const cameraX = state.mouseX * 1.45 + state.strafe + Math.sin(state.scroll * Math.PI * 2) * 1.8;
        const cameraY = 4.8 + state.mouseY * -0.35 + Math.sin(elapsed * 0.7) * 0.18;

        camera.position.x = damp(camera.position.x, cameraX, 4.5, dt);
        camera.position.y = damp(camera.position.y, cameraY, 4.5, dt);
        camera.position.z = damp(camera.position.z, cameraZ, 3.9, dt);
        camera.lookAt(camera.position.x * 0.22, 0.4 + state.mouseY * -0.12, camera.position.z - 22);

        redLight.position.z = camera.position.z - 8;
        redLight.position.x = camera.position.x;

        world.rotation.y = state.mouseX * 0.025;
        particles.rotation.y += dt * 0.028;
        particles.rotation.x = state.mouseY * 0.015;

        portals.forEach((portal, index) => {
            const pulse = 1 + Math.sin(elapsed * 1.8 + index) * 0.035;
            portal.group.scale.setScalar(pulse);
            portal.ring.rotation.z += dt * (0.22 + index * 0.04);
            portal.inner.rotation.z -= dt * (0.12 + index * 0.03);
            portal.core.material.opacity = 0.12 + Math.sin(elapsed * 2.1 + index) * 0.035;
        });

        crystals.forEach((crystal, index) => {
            crystal.rotation.x += dt * (0.22 + index * 0.02);
            crystal.rotation.y += dt * (0.34 + index * 0.03);
            crystal.position.y = 1.2 + Math.sin(elapsed * 1.1 + index) * 0.35;
        });

        towers.forEach((tower, index) => {
            tower.scale.y = 0.92 + Math.sin(elapsed * 1.2 + index * 0.4) * 0.08;
        });

        tendrils.forEach((tendril, index) => {
            tendril.rotation.z = Math.sin(elapsed * 0.35 + index) * 0.06;
        });

        renderer.render(scene, camera);
        window.requestAnimationFrame(animate);
    }

    animate();
}

function createPortals(THREE, world) {
    const positions = [
        [0, 1.9, 0],
        [-8.5, 1.9, -26],
        [8.5, 1.9, -52],
        [-5.5, 1.9, -80],
        [6.5, 1.9, -108]
    ];

    return positions.map((position, index) => {
        const group = new THREE.Group();
        group.position.set(position[0], position[1], position[2]);
        group.rotation.y = index % 2 === 0 ? 0.14 : -0.14;

        const material = new THREE.MeshStandardMaterial({
            color: 0xff2238,
            emissive: 0xff2238,
            emissiveIntensity: 1.7,
            metalness: 0.2,
            roughness: 0.25
        });

        const ring = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.08, 18, 120), material);
        const inner = new THREE.Mesh(new THREE.TorusGeometry(2.66, 0.035, 14, 110), material.clone());
        inner.material.emissiveIntensity = 1.1;

        const core = new THREE.Mesh(
            new THREE.CircleGeometry(2.5, 72),
            new THREE.MeshBasicMaterial({
                color: 0xff2238,
                transparent: true,
                opacity: 0.16,
                side: THREE.DoubleSide,
                depthWrite: false
            })
        );

        const beacon = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.025, 8, 10),
            new THREE.MeshBasicMaterial({
                color: 0xffd0d6,
                transparent: true,
                opacity: 0.28
            })
        );
        beacon.position.y = 0.2;

        group.add(core, ring, inner, beacon);
        world.add(group);
        return { group, ring, inner, core };
    });
}

function createDataTowers(THREE, world) {
    const towers = [];
    const material = new THREE.MeshStandardMaterial({
        color: 0x1a080b,
        emissive: 0x5c0610,
        emissiveIntensity: 0.55,
        metalness: 0.25,
        roughness: 0.62
    });

    for (let i = 0; i < 42; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const z = -Math.random() * 128 + 10;
        const x = side * (10 + Math.random() * 26);
        const height = 2 + Math.random() * 11;
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.7 + Math.random() * 1.8, height, 0.7 + Math.random() * 1.8), material);
        tower.position.set(x, -2 + height / 2, z);
        tower.rotation.y = Math.random() * Math.PI;
        towers.push(tower);
        world.add(tower);
    }

    return towers;
}

function createCrystals(THREE, world) {
    const crystals = [];
    const material = new THREE.MeshStandardMaterial({
        color: 0xf7b15b,
        emissive: 0xff2238,
        emissiveIntensity: 0.42,
        metalness: 0.05,
        roughness: 0.28,
        transparent: true,
        opacity: 0.9
    });

    const positions = [
        [-4.5, 1.2, -14],
        [5.5, 1.2, -37],
        [-6.2, 1.2, -63],
        [3.8, 1.2, -92],
        [-2.8, 1.2, -116]
    ];

    positions.forEach((position) => {
        const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), material.clone());
        crystal.position.set(position[0], position[1], position[2]);
        crystals.push(crystal);
        world.add(crystal);
    });

    return crystals;
}

function createTendrils(THREE, world) {
    const tendrils = [];
    const material = new THREE.MeshStandardMaterial({
        color: 0x23070a,
        emissive: 0x4d040b,
        emissiveIntensity: 0.55,
        roughness: 0.7
    });

    for (let i = 0; i < 16; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const z = -8 - i * 8;
        const points = [
            new THREE.Vector3(side * 17, 5 + Math.random() * 4, z),
            new THREE.Vector3(side * 11, 6 + Math.random() * 5, z - 5),
            new THREE.Vector3(side * 15, 5 + Math.random() * 5, z - 12),
            new THREE.Vector3(side * 8, 7 + Math.random() * 4, z - 18)
        ];
        const curve = new THREE.CatmullRomCurve3(points);
        const tendril = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.08 + Math.random() * 0.08, 8, false), material.clone());
        tendrils.push(tendril);
        world.add(tendril);
    }

    return tendrils;
}

function createParticles(THREE, scene) {
    const count = 1300;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 140;
        positions[i * 3 + 1] = Math.random() * 70 - 8;
        positions[i * 3 + 2] = -Math.random() * 150 + 24;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const particles = new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
            color: 0xff8790,
            size: 0.075,
            transparent: true,
            opacity: 0.78,
            depthWrite: false
        })
    );
    scene.add(particles);
    return particles;
}

function initCanvasWorld() {
    const context = canvas.getContext("2d");
    const particles = Array.from({ length: 180 }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: Math.random(),
        s: 0.3 + Math.random() * 1.8
    }));

    function resize() {
        canvas.width = Math.floor(window.innerWidth * Math.min(window.devicePixelRatio || 1, 1.7));
        canvas.height = Math.floor(window.innerHeight * Math.min(window.devicePixelRatio || 1, 1.7));
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        context.setTransform(canvas.width / window.innerWidth, 0, 0, canvas.height / window.innerHeight, 0, 0);
    }

    function animate() {
        state.scroll = damp(state.scroll, state.targetScroll, 4, 0.016);
        state.strafe = damp(state.strafe, state.targetStrafe, 5, 0.016);
        drawFallbackWorld(context, particles);
        window.requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
    animate();
}

function drawFallbackWorld(context, particles) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const centerX = width * (0.5 + state.mouseX * 0.015) + state.strafe * 14;
    const horizon = height * (0.48 + state.mouseY * 0.025);
    const scroll = state.scroll;

    const gradient = context.createRadialGradient(centerX, horizon, 30, centerX, horizon, width * 0.9);
    gradient.addColorStop(0, "rgba(255,34,56,0.28)");
    gradient.addColorStop(0.34, "rgba(20,6,8,0.9)");
    gradient.addColorStop(1, "rgba(0,0,0,1)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    particles.forEach((particle) => {
        const drift = (particle.z + scroll * 1.7) % 1;
        const depth = 0.18 + drift * 1.4;
        const x = centerX + (particle.x - 0.5) * width * depth;
        const y = horizon + (particle.y - 0.5) * height * depth;
        context.fillStyle = `rgba(255, ${Math.floor(90 + particle.s * 40)}, ${Math.floor(110 + particle.s * 35)}, ${0.16 + drift * 0.45})`;
        context.beginPath();
        context.arc(x, y, particle.s, 0, Math.PI * 2);
        context.fill();
    });

    context.lineWidth = 1;
    for (let i = 0; i < 34; i += 1) {
        const depth = i / 34;
        const y = horizon + Math.pow(depth, 2.25) * height * 0.68;
        context.strokeStyle = `rgba(255,34,56,${0.08 + depth * 0.22})`;
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(width, y);
        context.stroke();
    }

    for (let i = -20; i <= 20; i += 1) {
        const offset = i * 48 + state.mouseX * 18;
        context.strokeStyle = "rgba(255,34,56,0.18)";
        context.beginPath();
        context.moveTo(centerX + offset * 0.08, horizon);
        context.lineTo(centerX + offset * 4, height);
        context.stroke();
    }

    const portalStops = [0.02, 0.24, 0.47, 0.7, 0.92];
    portalStops.forEach((stop, index) => {
        const distance = Math.abs(stop - scroll);
        const scale = clamp(1 - distance * 2.8, 0, 1);
        const x = centerX + (index % 2 === 0 ? 0 : index % 3 === 0 ? -120 : 120) * scale;
        const y = horizon - 20 + scale * 80;
        const radius = 90 + scale * 170;
        context.save();
        context.globalAlpha = 0.16 + scale * 0.78;
        context.strokeStyle = "#ff2238";
        context.lineWidth = 2 + scale * 4;
        context.shadowBlur = 34 + scale * 40;
        context.shadowColor = "#ff2238";
        context.beginPath();
        context.ellipse(x, y, radius * 0.62, radius, 0, 0, Math.PI * 2);
        context.stroke();
        context.restore();
    });
}

function damp(current, target, lambda, dt) {
    return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
