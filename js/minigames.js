document.addEventListener('DOMContentLoaded', () => {
    
    // Global UI Elements
    const sceneGames = document.getElementById('scene-games');
    const sceneGalaxy = document.getElementById('scene-galaxy');
    const returnBtn = document.getElementById('games-return-btn');
    const gameLetter = document.getElementById('game-letter');
    const gameChase = document.getElementById('game-chase');

    // Envelope Elements
    const envelopeWrapper = document.getElementById('envelope-wrapper');
    const openBtn = document.getElementById('open-letter-btn');
    const closeBtn = document.getElementById('close-letter-btn');

    // Chase Game Elements
    const btnNo = document.getElementById('btn-no');
    const btnYes = document.getElementById('btn-yes');
    const chaseGif = document.getElementById('chase-gif');
    const chaseText = document.getElementById('chase-text');
    const chaseCard = document.querySelector('.chase-card');

    // --- ENVELOPE LOGIC ---
    
    openBtn.addEventListener('click', () => {
        envelopeWrapper.classList.add('is-open');
        openBtn.classList.add('hidden');
        setTimeout(() => { closeBtn.classList.remove('hidden'); }, 900); 
    });

    closeBtn.addEventListener('click', () => {
        envelopeWrapper.classList.remove('is-open');
        closeBtn.classList.add('hidden');
        setTimeout(() => { openBtn.classList.remove('hidden'); }, 600);
    });

    // --- CHASE GAME LOGIC ---

    // Evasion Mechanics
    function evadeMouse() {
        btnNo.style.position = 'absolute';
        
        const cardRect = chaseCard.getBoundingClientRect();
        const btnRect = btnNo.getBoundingClientRect();
        
        // Calculate safe boundaries so it doesn't leave the card
        const maxX = cardRect.width - btnRect.width - 20;
        const maxY = cardRect.height - btnRect.height - 20;
        
        const randomX = Math.max(10, Math.floor(Math.random() * maxX));
        const randomY = Math.max(10, Math.floor(Math.random() * maxY));
        
        btnNo.style.left = `${randomX}px`;
        btnNo.style.top = `${randomY}px`;
    }

    btnNo.addEventListener('mouseover', evadeMouse);
    btnNo.addEventListener('touchstart', evadeMouse, { passive: true });

    // Victory Mechanics
    btnYes.addEventListener('click', (e) => {
        chaseGif.src = 'assets/bear-happy.gif';
        chaseText.innerText = 'I knew it! ❤️';
        btnNo.style.display = 'none';
        btnYes.style.display = 'none';

        triggerMassiveReward(e.clientX, e.clientY);
    });

    function triggerMassiveReward(x, y) {
        const computedStyles = getComputedStyle(document.body);
        const themeColor = computedStyles.getPropertyValue('--primary-glow').trim();
        
        for(let i = 0; i < 80; i++) {
            const p = document.createElement('div');
            p.style.position = 'fixed';
            p.style.left = `${x}px`;
            p.style.top = `${y}px`;
            p.style.width = '10px';
            p.style.height = '10px';
            p.style.borderRadius = '50%';
            p.style.backgroundColor = Math.random() > 0.5 ? '#fff' : themeColor;
            p.style.boxShadow = `0 0 15px ${p.style.backgroundColor}`;
            p.style.pointerEvents = 'none';
            p.style.zIndex = '9999';
            
            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 250 + 50; 
            
            p.style.transition = 'transform 1.5s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 1.5s ease';
            
            document.body.appendChild(p);
            
            // Trigger explosion outward
            requestAnimationFrame(() => {
                p.style.transform = `translate(${Math.cos(angle)*velocity}px, ${Math.sin(angle)*velocity}px) scale(0)`;
                p.style.opacity = '0';
            });
            
            setTimeout(() => p.remove(), 1500);
        }
    }

    // --- RETURN TO GALAXY LOGIC ---
    
    returnBtn.addEventListener('click', () => {
        envelopeWrapper.classList.remove('is-open');
        closeBtn.classList.add('hidden');
        openBtn.classList.remove('hidden');

        // Reset Chase Game (Optional, so she can play it again)
        chaseGif.src = 'assets/bear-ask.gif';
        chaseText.innerText = 'Do you love me?';
        btnNo.style.display = 'block';
        btnNo.style.position = 'static';
        btnYes.style.display = 'block';

        sceneGames.classList.remove('active');
        
        setTimeout(() => {
            sceneGames.classList.add('hidden');
            sceneGalaxy.classList.remove('hidden');
            requestAnimationFrame(() => {
                sceneGalaxy.classList.add('active');
            });
        }, 1200);
    });
});