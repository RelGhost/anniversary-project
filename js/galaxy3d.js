window.addEventListener('galaxyReady', initGalaxy);

let scene, camera, renderer, galaxyGroup;
let raycaster, mouse;
let letterNode, gameNode, dustPoints;

let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let velocity = { x: 0, y: 0 };
const friction = 0.92;
const autoSpinSpeed = 0.002;

function initGalaxy() {
    const container = document.getElementById('webgl-container');

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.002); 
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 450;

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 
    container.appendChild(renderer.domElement);

    galaxyGroup = new THREE.Group();
    galaxyGroup.rotation.x = Math.PI / 5; 
    scene.add(galaxyGroup);

    createStarfield();
    buildInteractables();
    
    setTimeout(createOrganicGalaxy, 100); 
    setupThemeListener();

    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    setupControls(renderer.domElement);
    
    // Connect the new HTML Core
    document.getElementById('html-core').addEventListener('click', () => {
        handleInteraction('core');
    });

    window.addEventListener('resize', onWindowResize);
    animate();
}

// --- VISUAL ENHANCEMENT BUILDERS ---

function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32; canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(canvas);
}

function createOrganicGalaxy() {
    if (dustPoints) {
        dustPoints.geometry.dispose();
        dustPoints.material.dispose();
        galaxyGroup.remove(dustPoints);
    }

    // Bumped to 15,000 for a massive, lush look
    const particleCount = 15000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const radius = 300;
    const branches = 3; // 3 arms looks more organic than 4
    const spin = 1.5;
    const randomness = 0.4; // How far particles stray from the math line
    const randomnessPower = 3; // The "gravity" pulling particles to the center

    const computedStyles = getComputedStyle(document.body);
    const themeGlowHex = computedStyles.getPropertyValue('--primary-glow').trim() || '#e0247d';
    const baseColor = new THREE.Color(themeGlowHex);
    const centerColor = new THREE.Color('#ffffff');

    for(let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        // Random distance, but pow() creates a massive cluster at the center
        const radius_i = Math.random() * radius;

        const branchAngle = ((i % branches) / branches) * Math.PI * 2;
        const spinAngle = radius_i * spin / radius * Math.PI * 2;

        // Organic chaotic scatter
        const randomX = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * radius_i;
        const randomY = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * radius_i;
        const randomZ = Math.pow(Math.random(), randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * randomness * radius_i;

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius_i + randomX;
        positions[i3 + 1] = randomY * 0.5; // Flatten the height slightly like a disc
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius_i + randomZ;

        // Blended Coloring
        const mixColor = centerColor.clone();
        mixColor.lerp(baseColor, radius_i / radius + 0.1);
        colors[i3] = mixColor.r;
        colors[i3+1] = mixColor.g;
        colors[i3+2] = mixColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const dustMaterial = new THREE.PointsMaterial({
        size: 8,
        sizeAttenuation: true,
        depthWrite: false, 
        blending: THREE.AdditiveBlending, 
        vertexColors: true,
        map: createGlowTexture(),
        transparent: true,
        opacity: 0.8
    });

    dustPoints = new THREE.Points(geometry, dustMaterial);
    galaxyGroup.add(dustPoints);
}

function setupThemeListener() {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'data-theme') {
                createOrganicGalaxy();
            }
        });
    });
    observer.observe(document.body, { attributes: true });
}

function createStarfield() {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    for (let i = 0; i < 2000; i++) {
        vertices.push(
            (Math.random() - 0.5) * 2500,
            (Math.random() - 0.5) * 2500,
            (Math.random() - 0.5) * 2500 - 300 
        );
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const material = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, transparent: true, opacity: 0.5 });
    const stars = new THREE.Points(geometry, material);
    scene.add(stars); 
}

// --- INTERACTABLE OBJECTS ---

function buildInteractables() {
    const textureLoader = new THREE.TextureLoader();

    const letterTex = textureLoader.load('assets/icon-env.png');
    const letterMat = new THREE.SpriteMaterial({ map: letterTex, transparent: true });
    letterNode = new THREE.Sprite(letterMat);
    letterNode.scale.set(45, 45, 1);
    letterNode.position.set(180, 0, 0); 
    letterNode.userData = { id: 'letter' };
    galaxyGroup.add(letterNode);

    const gameTex = textureLoader.load('assets/icon-game.png');
    const gameMat = new THREE.SpriteMaterial({ map: gameTex, transparent: true });
    gameNode = new THREE.Sprite(gameMat);
    gameNode.scale.set(45, 45, 1);
    gameNode.position.set(-180, 0, 0); 
    gameNode.userData = { id: 'game' };
    galaxyGroup.add(gameNode);
}

// --- PHYSICS & CONTROLS ---

function setupControls(domElement) {
    const onDown = (e) => {
        isDragging = true;
        velocity.x = 0; velocity.y = 0;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        previousMousePosition = { x: clientX, y: clientY };

        mouse.x = (clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        
        // We only raycast for the floating nodes now, since Core is HTML
        const intersects = raycaster.intersectObjects([letterNode, gameNode]);
        if (intersects.length > 0) {
            handleInteraction(intersects[0].object.userData.id);
        }
    };

    const onMove = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - previousMousePosition.x;
        const deltaY = clientY - previousMousePosition.y;

        galaxyGroup.rotation.y += deltaX * 0.005;
        galaxyGroup.rotation.x += deltaY * 0.005;

        velocity.x = deltaY * 0.001; 
        velocity.y = deltaX * 0.001;

        previousMousePosition = { x: clientX, y: clientY };
    };

    const onUp = () => isDragging = false;

    const onZoom = (e) => {
        camera.position.z += e.deltaY * 0.2;
        camera.position.z = Math.max(150, Math.min(camera.position.z, 800));
    };

    domElement.addEventListener('mousedown', onDown);
    domElement.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    
    domElement.addEventListener('touchstart', onDown, { passive: false });
    domElement.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);

    domElement.addEventListener('wheel', onZoom);
}

function handleInteraction(targetId) {
    if (targetId === 'core') {
        document.getElementById('scene-galaxy').classList.remove('active');
        setTimeout(() => {
            document.getElementById('scene-galaxy').classList.add('hidden');
            document.getElementById('scene-magic').classList.remove('hidden');
            requestAnimationFrame(() => {
                document.getElementById('scene-magic').classList.add('active');
            });
        }, 1200);

    } else if (targetId === 'letter') {
        // Transition to Envelope Game
        document.getElementById('scene-galaxy').classList.remove('active');
        setTimeout(() => {
            document.getElementById('scene-galaxy').classList.add('hidden');
            document.getElementById('scene-games').classList.remove('hidden');
            
            // Show the letter container, hide the chase container
            document.getElementById('game-letter').classList.remove('hidden');
            document.getElementById('game-chase').classList.add('hidden');
            document.getElementById('games-return-btn').classList.remove('hidden');

            requestAnimationFrame(() => {
                document.getElementById('scene-games').classList.add('active');
            });
        }, 1200);

} else if (targetId === 'game') {
        document.getElementById('scene-galaxy').classList.remove('active');
        setTimeout(() => {
            document.getElementById('scene-galaxy').classList.add('hidden');
            document.getElementById('scene-games').classList.remove('hidden');
            
            // Show the chase container, hide the letter container
            document.getElementById('game-chase').classList.remove('hidden');
            document.getElementById('game-letter').classList.add('hidden');
            document.getElementById('games-return-btn').classList.remove('hidden');

            requestAnimationFrame(() => {
                document.getElementById('scene-games').classList.add('active');
            });
        }, 1200);
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- RENDER LOOP ---

function animate() {
    requestAnimationFrame(animate);

    if (!isDragging) {
        velocity.x *= friction;
        velocity.y *= friction;

        if (Math.abs(velocity.y) < autoSpinSpeed) {
            velocity.y = autoSpinSpeed; 
        }

        galaxyGroup.rotation.x += velocity.x;
        galaxyGroup.rotation.y += velocity.y;
    }

    galaxyGroup.rotation.x = Math.max(-Math.PI / 4, Math.min(Math.PI / 3, galaxyGroup.rotation.x));

    const time = Date.now() * 0.002;
    if (letterNode) letterNode.position.y = Math.sin(time) * 15;
    if (gameNode) gameNode.position.y = Math.cos(time) * 15;

    renderer.render(scene, camera);
}