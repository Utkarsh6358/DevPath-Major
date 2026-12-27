export default function triggerConfetti() {
  const duration = 3000;
  const end = Date.now() + duration;

  const colors = ['#58a6ff', '#3fb950', '#d2a8ff', '#e3b341', '#f85149'];

  (function frame() {
    const particle = document.createElement('div');
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.floor(Math.random() * 8) + 4;
    
    particle.style.cssText = `
      position: fixed;
      top: -10px;
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      background-color: ${color};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      pointer-events: none;
      z-index: 9999;
      transform: rotate(${Math.random() * 360}deg);
      transition: top 3s ease-in, left 3s ease-out, transform 3s ease-in, opacity 3s;
    `;

    document.body.appendChild(particle);

    requestAnimationFrame(() => {
      particle.style.top = '100%';
      particle.style.left = `${parseFloat(particle.style.left) + (Math.random() * 20 - 10)}%`;
      particle.style.transform = `rotate(${Math.random() * 720}deg)`;
      particle.style.opacity = '0';
    });

    setTimeout(() => {
      particle.remove();
    }, 3000);

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
}
