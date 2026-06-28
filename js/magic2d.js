document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('magic-canvas');
    const ctx = canvas.getContext('2d');
    const magicScene = document.getElementById('scene-magic');
    const galaxyScene = document.getElementById('scene-galaxy');
    const backBtn = document.getElementById('back-to-galaxy-btn');

    let width, height;
    let particles = [];
    let idleInterval;

    // The Custom Arrays
    const cuteNames = ['Sweetcheeks', 'Majita', 'Woman', 'Wafas', 'Chicken', 'Stella', 'Baby Girl', 'My Wife', 'Favour', 'My Love', 'Princess', 'Gorgeous'];
    const cuteIcons = ['💖', '🌸', '✨', '🎀', '🌷', '💕'];

    // Set Canvas Size
    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    window.addEventListener('resize', resize);
    resize();

    // --- SCENE MANAGEMENT ---

    // Watch for when Magic Scene becomes active to start idle animations
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.target.classList.contains('active')) {
                idleInterval = setInterval(spawnIdleEmoji, 1000);
            } else {
                clearInterval(idleInterval);
            }
        });
    });
    observer.observe(magicScene, { attributes: true, attributeFilter: ['class'] });

    // Return to Galaxy Button
    backBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevents clicking the button from spawning a name
        magicScene.classList.remove('active');
        
        setTimeout(() => {
            magicScene.classList.add('hidden');
            galaxyScene.classList.remove('hidden');
            requestAnimationFrame(() => {
                galaxyScene.classList.add('active');
            });
        }, 1200);
    });

    // --- INTERACTION LOGIC ---

    magicScene.addEventListener('click', (e) => {
        if (e.target.id === 'back-to-galaxy-btn') return;

        const x = e.clientX;
        const y = e.clientY;

        // 1. Spawn the Canvas Explosion
        createExplosion(x, y);

        // 2. Spawn the CSS Floating Name
        spawnFloatingName(x, y);
    });

    function spawnFloatingName(x, y) {
        const nameEl = document.createElement('div');
        nameEl.className = 'magic-name';
        nameEl.innerText = cuteNames[Math.floor(Math.random() * cuteNames.length)];
        nameEl.style.left = `${x}px`;
        nameEl.style.top = `${y}px`;
        magicScene.appendChild(nameEl);

        // Remove from DOM after CSS animation finishes (2 seconds)
        setTimeout(() => nameEl.remove(), 2000);
    }

    function spawnIdleEmoji() {
        const emojiEl = document.createElement('div');
        emojiEl.className = 'magic-emoji';
        emojiEl.innerText = cuteIcons[Math.floor(Math.random() * cuteIcons.length)];
        
        // Start randomly at the bottom
        emojiEl.style.left = `${Math.random() * 90 + 5}vw`;
        emojiEl.style.bottom = `-50px`;
        magicScene.appendChild(emojiEl);

        // Remove from DOM after CSS animation finishes (6 seconds)
        setTimeout(() => emojiEl.remove(), 6000);
    }

    // --- CANVAS PARTICLE PHYSICS ENGINE ---

    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            // Explosion spread math
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 8 + 4;
            this.vx = Math.cos(angle) * velocity;
            this.vy = Math.sin(angle) * velocity;
            
            this.size = Math.random() * 4 + 2;
            this.color = color;
            this.alpha = 1;
            this.friction = 0.95;
            this.gravity = 0.2;
        }

        update() {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= 0.015; // Fade out speed
        }

        draw(ctx) {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
            
            // Add a glowing trail
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.restore();
        }
    }

    function createExplosion(x, y) {
        // Fetch current theme color dynamically
        const computedStyles = getComputedStyle(document.body);
        const themeColor = computedStyles.getPropertyValue('--primary-glow').trim() || '#e0247d';

        for (let i = 0; i < 40; i++) {
            // Mix white and theme color particles
            const color = Math.random() > 0.5 ? '#ffffff' : themeColor;
            particles.push(new Particle(x, y, color));
        }
    }

    function animateCanvas() {
        requestAnimationFrame(animateCanvas);
        
        // Clear previous frame
        ctx.clearRect(0, 0, width, height);

        // Update and draw all particles
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw(ctx);
            
            // Remove dead particles to save memory
            if (particles[i].alpha <= 0) {
                particles.splice(i, 1);
            }
        }
    }

    // Start loop
    animateCanvas();
});