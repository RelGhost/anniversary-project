document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('login-btn');
    const retryBtn = document.getElementById('retry-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginForm = document.getElementById('login-form');
    const intruderAlert = document.getElementById('intruder-alert');
    const loginScene = document.getElementById('scene-login');
    const galaxyScene = document.getElementById('scene-galaxy');

    loginBtn.addEventListener('click', attemptLogin);

    // Allow pressing "Enter" on the keyboard
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') attemptLogin();
    });
    usernameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') attemptLogin();
    });

    function attemptLogin() {
        const user = usernameInput.value.trim().toLowerCase();
        const pass = passwordInput.value.trim();

        if (user === "majita" && pass === "200719") {
            grantAccess();
        } else {
            triggerTrap();
        }
    }

    function grantAccess() {
        loginScene.classList.remove('active');
        
        // Wait for CSS fade out (1.2s), then swap scenes
        setTimeout(() => {
            loginScene.classList.add('hidden');
            galaxyScene.classList.remove('hidden');
            
            // Allow DOM to register display block before fading in
            requestAnimationFrame(() => {
                galaxyScene.classList.add('active');
                
                // We will dispatch a custom event here later so Three.js knows to start rendering
                window.dispatchEvent(new Event('galaxyReady'));
            });
        }, 1200); 
    }

    function triggerTrap() {
        loginForm.classList.add('hidden');
        intruderAlert.classList.remove('hidden');
        document.querySelector('.login-card').style.borderColor = '#ff4d4d';
    }

    retryBtn.addEventListener('click', () => {
        intruderAlert.classList.add('hidden');
        loginForm.classList.remove('hidden');
        document.querySelector('.login-card').style.borderColor = 'var(--border-color)';
        usernameInput.value = '';
        passwordInput.value = '';
        usernameInput.focus();
    });
});