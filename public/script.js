document.addEventListener('DOMContentLoaded', () => {
    const simulateBtn = document.getElementById('simulate');
    const results = document.getElementById('results');
    const scenarioInput = document.getElementById('scenario');
    const canvas = document.getElementById('flow-canvas');
    const ctx = canvas.getContext('2d');
    const physicsEl = document.getElementById('physics');
    const spiritualEl = document.getElementById('spiritual');
    const dimFrom = document.getElementById('dim-from');
    const dimTo = document.getElementById('dim-to');
    const dimPath = document.getElementById('dim-path');

    let particles = [];
    let animationId;

    simulateBtn.addEventListener('click', async () => {
        const scenario = scenarioInput.value.trim();
        if (!scenario) {
            alert('Enter a scenario!');
            return;
        }

        try {
            simulateBtn.textContent = 'Simulating...';
            simulateBtn.disabled = true;

            const response = await fetch('/simulate-energy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ scenario })
            });

            const data = await response.json();

            // Update explanations
            physicsEl.textContent = data.physics;
            spiritualEl.textContent = data.spiritual;

            // Update mapping
            dimFrom.textContent = `From: ${data.mapping.from}`;
            dimTo.textContent = `To: ${data.mapping.to}`;
            dimPath.textContent = `Path: ${data.mapping.path}`;

            // Animate energy flow
            initParticles(data.flow.length);
            animateFlow(data.flow, 0);

            results.classList.remove('hidden');
            results.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error('Simulation error:', error);
            alert('Simulation failed. Ensure server is running.');
        } finally {
            simulateBtn.textContent = 'Initiate Transition';
            simulateBtn.disabled = false;
        }
    });

    function initParticles(stepCount) {
        particles = [];
        for (let i = 0; i < 50; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: canvas.height,
                vx: (Math.random() - 0.5) * 4,
                vy: -Math.random() * 3 - 1,
                life: Math.random() * 100 + 50,
                maxLife: 150,
                hue: 200 + Math.random() * 60,
                size: Math.random() * 3 + 1,
                step: Math.floor(Math.random() * stepCount)
            });
        }
        canvas.width = 800;
        canvas.height = 400;
    }

    function animateFlow(flow, currentStep) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw dimension portals
        drawPortal(150, 200, '#4ecdc4', '3D');
        drawPortal(650, 200, '#ffd23f', 'Astral');
        drawFlowPath(currentStep);

        // Update and draw particles
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 1;

            if (p.x < 0 || p.x > canvas.width || p.y < 0) {
                p.x = Math.random() * canvas.width * 0.3; // Start left
                p.y = canvas.height;
            }

            if (p.life > 0) {
                ctx.save();
                ctx.globalAlpha = p.life / p.maxLife;
                ctx.fillStyle = `hsl(${p.hue}, 70%, 60%)`;
                ctx.shadowColor = ctx.fillStyle;
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        });

        // Flow step label
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Step ${currentStep + 1}: ${flow[currentStep].desc}`, canvas.width / 2, 350);
        ctx.font = '16px Arial';
        ctx.fillText(`${flow[currentStep].energy} Energy`, canvas.width / 2, 380);

        animationId = requestAnimationFrame(() => animateFlow(flow, currentStep));
    }

    function drawPortal(x, y, color, label) {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 80);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.7, `${color}40`);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, 80, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 8);
    }

    function drawFlowPath(currentStep) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(150, 200);
        ctx.bezierCurveTo(300, 100, 500, 300, 650, 200);
        ctx.stroke();

        // Active flow glow
        ctx.shadowColor = '#4ecdc4';
        ctx.shadowBlur = 20;
        ctx.strokeStyle = '#4ecdc4';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(150, 200);
        for (let i = 0; i <= currentStep; i++) {
            // Animate segment by segment
            ctx.lineTo(650 * (i / 2 + 0.5), 200 + Math.sin(i * Math.PI) * 50);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }
});
