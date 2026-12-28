document.addEventListener('DOMContentLoaded', () => {
    const glow = document.getElementById('mouse-glow');

    if (glow) {
        window.addEventListener('mousemove', (e) => {
            glow.style.left = e.clientX + 'px';
            glow.style.top = e.clientY + 'px';

            if (glow.style.opacity === '0' || glow.style.opacity === '') {
                glow.style.opacity = '1';
            }
        });

        document.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
        });
    }
});
