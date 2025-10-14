const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;
let lives = 3;
let gameActive = false;
let gameStarted = false;
let lightningFlash = 0;
let mouseX = 0;
let mouseY = 0;
let backgroundLightning = [];

function createBackgroundLightning() {
    if (Math.random() < 0.03) {
        backgroundLightning.push({
            x: Math.random() * canvas.width,
            opacity: 1,
            segments: generateLightningSegments(Math.random() * canvas.width)
        });
        lightningFlash = Math.random() * 0.5 + 0.3;
    }
}

function generateLightningSegments(startX) {
    let segments = [];
    let currentX = startX;
    let currentY = 0;
    segments.push({x: currentX, y: currentY});
    
    while (currentY < canvas.height) {
        currentY += 40 + Math.random() * 30;
        currentX += (Math.random() - 0.5) * 60;
        segments.push({x: currentX, y: currentY});
    }
    return segments;
}

class Lightning {
    constructor(x) {
        this.x = x;
        this.y = 0;
        this.width = 12;
        this.height = 0;
        this.speed = 25;
        this.maxHeight = canvas.height;
        this.active = true;
        this.segments = [];
        this.generateSegments();
    }

    generateSegments() {
        let currentX = this.x;
        let currentY = 0;
        this.segments.push({x: currentX, y: currentY});
        
        while (currentY < canvas.height) {
            currentY += 25 + Math.random() * 15;
            currentX += (Math.random() - 0.5) * 40;
            this.segments.push({x: currentX, y: currentY});
        }
    }

    update() {
        if (this.height < this.maxHeight) {
            this.height += this.speed;
        } else {
            this.active = false;
        }
    }

    draw() {
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 10;
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#ffff00';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        let visibleSegments = Math.floor((this.height / this.maxHeight) * this.segments.length);
        for (let i = 0; i < visibleSegments && i < this.segments.length; i++) {
            if (i === 0) {
                ctx.moveTo(this.segments[i].x, this.segments[i].y);
            } else {
                ctx.lineTo(this.segments[i].x, this.segments[i].y);
            }
        }
        ctx.stroke();
        
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 4;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        for (let i = 0; i < visibleSegments && i < this.segments.length; i++) {
            if (i === 0) {
                ctx.moveTo(this.segments[i].x, this.segments[i].y);
            } else {
                ctx.lineTo(this.segments[i].x, this.segments[i].y);
            }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    checkCollision(alien) {
        for (let segment of this.segments) {
            let distance = Math.sqrt(
                Math.pow(segment.x - alien.x, 2) + 
                Math.pow(segment.y - alien.y, 2)
            );
            if (distance < alien.size + 25) {
                return true;
            }
        }
        return false;
    }
}

class Alien {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = -80;
        this.size = 40;
        this.speed = 1.8 + Math.random() * 2.2;
        this.color = ['#00ff00', '#39ff14', '#0fff50'][Math.floor(Math.random() * 3)];
        this.wiggle = 0;
        this.eyeOffset = Math.random() * Math.PI * 2;
        this.mouthPhase = 0;
        this.slimeDrops = [];
        this.spikes = [];
        
        for (let i = 0; i < 8; i++) {
            this.spikes.push({
                angle: (Math.PI * 2 / 8) * i + Math.random() * 0.3,
                length: 15 + Math.random() * 15
            });
        }
        
        this.tentacles = [];
        for (let i = 0; i < 6; i++) {
            this.tentacles.push({
                angle: (Math.PI * 2 / 6) * i,
                length: 25 + Math.random() * 15,
                wave: Math.random() * Math.PI * 2,
                segments: 5
            });
        }
    }

    update() {
        this.y += this.speed;
        this.wiggle += 0.1;
        this.x += Math.sin(this.wiggle) * 2.5;
        this.eyeOffset += 0.15;
        this.mouthPhase += 0.2;
        
        if (Math.random() < 0.05) {
            this.slimeDrops.push({
                x: this.x + (Math.random() - 0.5) * this.size,
                y: this.y + this.size,
                vy: 2 + Math.random() * 2,
                size: 3 + Math.random() * 4
            });
        }
        
        this.slimeDrops = this.slimeDrops.filter(drop => {
            drop.y += drop.vy;
            return drop.y < canvas.height;
        });
    }

    draw() {
        ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
        this.slimeDrops.forEach(drop => {
            ctx.beginPath();
            ctx.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
            ctx.fill();
        });

        this.tentacles.forEach(tent => {
            tent.wave += 0.12;
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 5;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            
            let startX = this.x + Math.cos(tent.angle) * this.size;
            let startY = this.y + Math.sin(tent.angle) * this.size;
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            
            for (let i = 1; i <= tent.segments; i++) {
                let segmentRatio = i / tent.segments;
                let wiggle = Math.sin(tent.wave + i) * 15;
                let x = startX + Math.cos(tent.angle) * tent.length * segmentRatio + wiggle;
                let y = startY + Math.sin(tent.angle) * tent.length * segmentRatio + tent.length * segmentRatio;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
        });

        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
            let angle = (Math.PI * 2 / 12) * i;
            let radius = this.size + Math.sin(this.wiggle * 2 + i) * 8;
            let x = this.x + Math.cos(angle) * radius;
            let y = this.y + Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        this.spikes.forEach(spike => {
            let baseX = this.x + Math.cos(spike.angle) * this.size;
            let baseY = this.y + Math.sin(spike.angle) * this.size;
            let endX = baseX + Math.cos(spike.angle) * spike.length;
            let endY = baseY + Math.sin(spike.angle) * spike.length;
            
            ctx.beginPath();
            ctx.moveTo(baseX, baseY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
            
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(endX, endY, 4, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        for (let i = 0; i < 6; i++) {
            let angle = Math.random() * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(
                this.x + Math.cos(angle) * (this.size * 0.6),
                this.y + Math.sin(angle) * (this.size * 0.6),
                4 + Math.random() * 8,
                0, Math.PI * 2
            );
            ctx.fill();
        }
        
        ctx.fillStyle = '#ff0000';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff0000';
        ctx.beginPath();
        ctx.arc(this.x - 15, this.y - 10, 14, 0, Math.PI * 2);
        ctx.arc(this.x + 18, this.y - 8, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x - 15 + Math.sin(this.eyeOffset) * 4, this.y - 10 + Math.cos(this.eyeOffset) * 3, 7, 0, Math.PI * 2);
        ctx.arc(this.x + 18 + Math.cos(this.eyeOffset * 1.3) * 3, this.y - 8 + Math.sin(this.eyeOffset * 1.3) * 2, 5, 0, Math.PI * 2);
        ctx.fill();
        
        let mouthOpen = Math.abs(Math.sin(this.mouthPhase)) * 20;
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y + 12, 18, 0.3, Math.PI - 0.3);
        ctx.stroke();
        
        ctx.fillStyle = '#ff0066';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + 20 + mouthOpen/2, 8, 12 + mouthOpen/2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'white';
        for (let i = 0; i < 8; i++) {
            let toothX = this.x - 16 + i * 4.5;
            ctx.beginPath();
            ctx.moveTo(toothX, this.y + 18);
            ctx.lineTo(toothX - 3, this.y + 12);
            ctx.lineTo(toothX + 3, this.y + 12);
            ctx.closePath();
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(toothX, this.y + 24);
            ctx.lineTo(toothX - 3, this.y + 30);
            ctx.lineTo(toothX + 3, this.y + 30);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x - 25, this.y - this.size);
        ctx.quadraticCurveTo(
            this.x - 40 + Math.sin(this.wiggle) * 10, 
            this.y - this.size - 25, 
            this.x - 30, 
            this.y - this.size - 35
        );
        ctx.moveTo(this.x + 25, this.y - this.size);
        ctx.quadraticCurveTo(
            this.x + 40 + Math.cos(this.wiggle) * 10, 
            this.y - this.size - 30, 
            this.x + 35, 
            this.y - this.size - 40
        );
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = '#ffff00';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ffff00';
        ctx.beginPath();
        ctx.arc(this.x - 30, this.y - this.size - 35, 8, 0, Math.PI * 2);
        ctx.arc(this.x + 35, this.y - this.size - 40, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x - 30, this.y - this.size - 35, 4, 0, Math.PI * 2);
        ctx.arc(this.x + 35, this.y - this.size - 40, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    isOffScreen() {
        return this.y > canvas.height + 100;
    }
}

class Rain {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.speed = 8 + Math.random() * 8;
        this.length = 20 + Math.random() * 20;
    }

    update() {
        this.y += this.speed;
        if (this.y > canvas.height) {
            this.y = -20;
            this.x = Math.random() * canvas.width;
        }
    }

    draw() {
        ctx.strokeStyle = 'rgba(100, 100, 150, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - 4, this.y + this.length);
        ctx.stroke();
    }
}

let lightnings = [];
let aliens = [];
let raindrops = [];

for (let i = 0; i < 300; i++) {
    raindrops.push(new Rain());
}

function spawnAlien() {
    if (gameActive && Math.random() < 0.03) {
        aliens.push(new Alien());
    }
}

function drawClouds() {
    ctx.fillStyle = 'rgba(20, 20, 30, 0.7)';
    for (let i = 0; i < 8; i++) {
        let x = (Date.now() / 80 + i * 180) % (canvas.width + 300);
        let y = 30 + i * 20;
        ctx.beginPath();
        ctx.arc(x, y, 50, 0, Math.PI * 2);
        ctx.arc(x + 40, y, 60, 0, Math.PI * 2);
        ctx.arc(x + 80, y, 50, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawBackgroundLightning() {
    backgroundLightning = backgroundLightning.filter(lightning => {
        lightning.opacity -= 0.05;
        if (lightning.opacity <= 0) return false;
        
        ctx.strokeStyle = `rgba(255, 255, 100, ${lightning.opacity * 0.4})`;
        ctx.lineWidth = 6;
        ctx.shadowBlur = 20;
        ctx.shadowColor = `rgba(255, 255, 100, ${lightning.opacity})`;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        for (let i = 0; i < lightning.segments.length; i++) {
            if (i === 0) {
                ctx.moveTo(lightning.segments[i].x, lightning.segments[i].y);
            } else {
                ctx.lineTo(lightning.segments[i].x, lightning.segments[i].y);
            }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
        
        return true;
    });
}

function drawLightningFlash() {
    if (lightningFlash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${lightningFlash * 0.15})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        lightningFlash -= 0.03;
    }
}

function drawCrosshair() {
    if (!gameActive) return;
    
    ctx.strokeStyle = 'rgba(255, 255, 0, 0.9)';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'yellow';
    
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 25, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(mouseX - 35, mouseY);
    ctx.lineTo(mouseX - 10, mouseY);
    ctx.moveTo(mouseX + 10, mouseY);
    ctx.lineTo(mouseX + 35, mouseY);
    ctx.moveTo(mouseX, mouseY - 35);
    ctx.lineTo(mouseX, mouseY - 10);
    ctx.moveTo(mouseX, mouseY + 10);
    ctx.lineTo(mouseX, mouseY + 35);
    ctx.stroke();
    
    ctx.shadowBlur = 0;
}

canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

canvas.addEventListener('click', (e) => {
    if (gameActive) {
        lightnings.push(new Lightning(e.clientX));
        lightningFlash = 1;
    }
});

function startGame() {
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('score').style.display = 'block';
    document.getElementById('lives').style.display = 'block';
    gameActive = true;
    gameStarted = true;
    score = 0;
    lives = 3;
    aliens = [];
    lightnings = [];
    updateScore();
    updateLives();
}

function updateScore() {
    document.getElementById('score').textContent = `Pontos: ${score}`;
}

function updateLives() {
    document.getElementById('lives').textContent = `💀 x ${lives}`;
}

function gameOver() {
    gameActive = false;
    document.getElementById('finalScore').textContent = `Pontuação Final: ${score}`;
    document.getElementById('gameOver').style.display = 'block';
}

function restartGame() {
    score = 0;
    lives = 3;
    gameActive = true;
    aliens = [];
    lightnings = [];
    document.getElementById('gameOver').style.display = 'none';
    updateScore();
    updateLives();
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0a0f');
    gradient.addColorStop(0.5, '#1a1a2e');
    gradient.addColorStop(1, '#0d0d15');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawClouds();
    createBackgroundLightning();
    drawBackgroundLightning();
    drawLightningFlash();
    
    raindrops.forEach(drop => {
        drop.update();
        drop.draw();
    });
    
    if (gameActive) {
    spawnAlien();
        
        lightnings = lightnings.filter(lightning => {
            lightning.update();
            lightning.draw();
            return lightning.active;
        });
        
        aliens = aliens.filter(alien => {
            alien.update();
            alien.draw();
            
            for (let i = 0; i < lightnings.length; i++) {
                if (lightnings[i].checkCollision(alien)) {
                    score += 10;
                    updateScore();
                    lightningFlash = 1;
                    return false;
                }
            }
            
            if (alien.isOffScreen()) {
                lives--;
                updateLives();
                if (lives <= 0) {
                    gameOver();
                }
                return false;
            }
            
            return true;
        });
        
        drawCrosshair();
    }
    
    requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

gameLoop();





