document.addEventListener('DOMContentLoaded', () => {
    const themes = ['default', 'valentine', 'neon', 'ocean', 'forest'];
    const randomThemeBtn = document.getElementById('random-theme-btn');
    const drawer = document.getElementById('theme-drawer');

    randomThemeBtn.addEventListener('click', () => {
        let currentTheme = document.body.getAttribute('data-theme');
        let newTheme = currentTheme;
        
        while (newTheme === currentTheme) {
            newTheme = themes[Math.floor(Math.random() * themes.length)];
        }
        
        document.body.setAttribute('data-theme', newTheme);
        
        // Tactile feedback animation
        drawer.style.transform = 'scale(0.97)';
        setTimeout(() => drawer.style.transform = 'scale(1)', 150);
    });
});