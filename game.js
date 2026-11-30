const canvas = document.getElementById('gamecanvas');
const ctx = canvas.getContext('2d');



const coinDisplay = document.getElementById('coin-count');
const scoreDisplay = document.getElementById('score-count');
const shieldDisplay = document.getElementById('shield-bar');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const winScreen = document.getElementById('win-screen')
const finalScoreDisplay = document.getElementById ('final-score');
const winScoreDisplay = document.getElementById('win-score');


const TARGET_COINS = 15;
const GRAVITY_BASE = 2.5;


let gameState = 'MENU';
let score = 0;
let coinsCollected = 0;
let frameCount = 0;
let difficultyMultiplier =1;
let screenShake = 0;


const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    KeyA: false,
    KeyD: false,
    Space: false
};


let player;
let asteroids = [];
let coins = [];
let particles = [];
let stars = [];


window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.code)) {
        keys[e.code] = true;
    }
    if (e.code === 'Space' && gameState === 'PLAYING') {
        e.preventDefault();
        player.triggerDash();
    }
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.code)) {
        keys[e.code] = false;
    }
});

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('play-again-btn').addEventListener('click', () => {
    difficultyMultiplier += 0.25;
    startGame();
});

class Star {
    constructor() {
        this.reset();
        this.y = Math.random() * canvas.height;
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = 0;
        this.size = Math.random() * 2 + 0.5;
        this.speed = this.size * 0.8;
        this.alpha = Math.random() * 0.8 + 0.2;
    }

    update() {
        this.y += this.speed * difficultyMultiplier;
        if (this.y > canvas.height) {
            this.reset();
        }
    }

    draw() {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}


class Player {
    constructor() {
        this.width = 40;
        this.height = 46;
        this.x = canvas.width /2 - this.width / 2;
        this.y = canvas.height - 80;
        this.baseSpeed = 6.5;
        this.vx = 0;
        this.shield = 100;

        
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;
        this.invulnerable = 0;
    }

    triggerDash() {
        if (this.dashCooldown <= 0 && !this.isDashing) {
            this.isDashing = true;
            this.dashTimer = 10;
            this.dashCooldown = 120;
            this.invulnerable = 15;
            sound.playDash();


            for (let i = 0; i < 12; i++) {
                particles.push(new Particle(
                    this.x + this.width / 2,
                    this.y + this.height / 2,
                    '#38bdf8',
                    (Math.random() - 0.5) * 4,
                    Math.random() * 4 + 2
                ));
            }
        }
    }

    update() {
        if (this.dashCooldown > 0) this.dashCooldown--;
        if (this.invulnerable > 0) this.invulnerable--;

        let currentSpeed = this.isDashing ? this.baseSpeed * 2.6 : this.baseSpeed;

        if (this.isDashing) {
            this.dashTimer--;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
        }

        if (keys.ArrowLeft || keys.KeyA) {
            this.vx = -currentSpeed;
        } else if (keys.ArrowRight || keys.KeyD) {
            this.vx = currentSpeed;
        } else {
            this.vx *= 0.8;
        }

        this.x += this.vx;

        if (this.x < 10) this.x = 10;
        if (this.x + this.width> canvas.width - 10) {
            this.x = canvas.width - 10 - this.width;
        }

        if (frameCount % 2 === 0) {
            particles.push(new Particle(
                this.x + this.width / 2 + (Math.random() - 0.5) * 10,
                this.y + this.height,
                this.isDashing ? '#38bdf8' : '#f97316',
                (Math.random() - 0.5) * 1.5,
                Math.random() * 3 + 2
            ));
        }
    }


draw() {
    ctx.save();

    if (this.invulnerable > 0 && Math.floor(frameCount / 3) % 2 === 0)  {
        ctx.globalAlpha = 0.4;
    }

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;


    ctx.translate(cx,cy);
    ctx.rotate(this.vx * 0.03);
    ctx.translate(-cx, -cy);


    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(cx, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(cx, this.y + this.height - 10);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.closePath();
    ctx.fill();


    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx, this.y + 12);
    ctx.lineTo(cx + 6, this.y + 28);
    ctx.lineTo(cx - 6, this.y + 28);
    ctx.closePath();
    ctx.fill();


    ctx.fillStyle = '#ef4444';
    ctx.fillRect(this.x + 2, this.y + this.height - 12, 6, 10);
    ctx.fillRect(this.x + this.width - 8, this.y + this.height - 12, 6, 10);


    if (this.dashCooldown > 0) {
        const pct = 1 - (this.dashCooldown / 120);
        ctx.fillStyle = '#334155';
        ctx.fillRect(this.x, this.y + this.height + 8, this.width, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(this.x, this.y + this.height + 8, this.width * pct, 4);
    }

    ctx.restore();
}
}


class Asteroid {
    constructor() {
        this.radius = Math.random() * 22 + 16;
        this.x = Math.random() * (canvas.width - this.radius * 2) + this.radius;
        this.y = -this.radius * 2;
        this.speedY = (Math.random() * 3 + GRAVITY_BASE) * difficultyMultiplier;
        this.speedX = (Math.random() - 0.5) * 2;
        this.rotation = 0;
        this.rotSpeed = (Math.random() - 0.5) * 0.08;

        this.vertices = [];
        const numVertices = 10;
        for (let i = 0; i < numVertices; i++) {
            const angle = (i / numVertices) * Math.PI * 2;
            const variance = Math.random() * 0.35 + 0.75;
            this.vertices.push({
                x: Math.cos(angle) * this.radius * variance,
                y: Math.sin(angle) * this.radius * variance
            });
        }
    }


update() {
    this.y += this.speedY;
    this.x += this.speedX;
    this.rotation += this.rotSpeed;

    if (this.x - this.radius < 0 || this.x + this.radius > canvas.width) {
        this.speedX *= -1;
    }
}

draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(this.vertices[0].x, this.vertices[0].y); 
    for (let i = 1; i < this.vertices.length; i++) {
        ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();


    ctx.fillStyle = '#334155'
    ctx.beginPath();
    ctx.arc(this.radius * 0.25, -this.radius * 0.2, this.radius * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}
}

class Coin {
    constructor() {
        this.radius = 12;
        this.x = Math.random() * (canvas.width - 60) + 30;
        this.y = -30;
        this.speedY = 3.2 * difficultyMultiplier;
        this.spinPhase = Math.random() * Math.PI * 2;
    }

    update() {
        this.y += this.speedY
        this.spinPhase += 0.12;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);

        const scaleX = Math.abs(Math.cos(this.spinPhase));
        ctx.scale(Math.max(0.15, scaleX), 1);

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius - 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(-2, -5, 4, 10);

        ctx.restore();
    }
}


class Particle {
    constructor(x, y, color, vx, vy) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = vx;
        this.vy = vy;
        this.life = 1.0;
        this.decay = Math.random() * 0.03 + 0.02;
        this.size = Math.random() * 4 + 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }
}


function initStars() {
    stars = [];
    for (let i = 0; i < 80; i++) {
        stars.push(new Star());
    } 
}

function startGame() {
    sound.init();
    gameState = 'PLAYING';
    score = 0;
    coinsCollected = 0;
    frameCount = 0;
    screenShake = 0;

    player = new Player();
    asteroids = [];
    coins = [];
    particles = [];

    updateHUD();

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    winScreen.classList.add('hidden'); 
}

function updateHUD() {
    coinDisplay.textContent = coinsCollected;
    scoreDisplay.textContent = Math.floor(score);
    shieldDisplay.textContent = `${Math.max(0, player.shield)}%`;

    if (player.shield <= 30 ) {
        shieldDisplay.style.color = '#ef4444';
    } else {
        shieldDisplay.style.color = '#38bdf8';
    }
}

function createExplosion(x, y, color, count = 20) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 1;
        particles.push(new Particle(
            x,
            y,
            color,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed
        ));
    }
}

function checkCollisions() {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const pRadius = player.width * 0.4;


    for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        const dist = Math.hypot(px - c.x, py - c.y);

        if (dist < pRadius + c.radius) {
            coinsCollected++;
            score += 250;
            sound.playCoin();
            createExplosion(c.x, c.y, '#facc15', 12);
            coins.splice(i, 1);
            updateHUD();

            if (coinsCollected >= TARGET_COINS) { 
                triggerWin();
                return;
            }
        }
    }

    if (player.invulnerable > 0) return;

    for (let i = asteroids.length -1; i >= 0; i--) {
        const a = asteroids[i];
        const dist = Math.hypot(px - a.x, py - a.y);

        if (dist < pRadius + a.radius * 0.85) {
            player.shield -= 35;
            player.invulnerable = 60;
            screenShake = 15;
            sound.playExplosion();
            createExplosion(a.x, a.y, '#ef4444', 25); 
            asteroids.splice(i, 1);
            updateHUD();

            if (player.shield <= 0) {
                triggerGameOver();
                return;
            }
        }
    }
}

function triggerGameOver() {
    gameState = 'GAMEOVER';
    createExplosion(player.x + player.width / 2, player.y + player.height / 2, '#f97316', 50);
    finalScoreDisplay.textContent = Math.floor(score);
    gameOverScreen.classList.remove('hidden');
}

function triggerWin() {
    gameState = 'WIN';
    sound.playWin();
    winScoreDisplay.textContent = Math.floor(score + (player.shield * 10));
    winScreen.classList.remove('hidden');
}

function update() {
    stars.forEach(star => star.update());

    if (gameState !== 'PLAYING') {
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            if (particles[i].life <= 0) particles.splice(i, 1);
        }
        return;
    }

    frameCount++;
    score += 0.2 * difficultyMultiplier;
    if (frameCount % 10 === 0) updateHUD();

    if (screenShake > 0) screenShake--;

    player.update();


    const spawnRate = Math.max(18, Math.floor(45 / difficultyMultiplier));
    if (frameCount % spawnRate === 0) {
        asteroids.push(new Asteroid());
    }

    if (frameCount % 85 === 0) {
        coins.push(new Coin()); 
    }

    for (let i = asteroids.length - 1; i >= 0; i--) {
        asteroids[i].update();
        if (asteroids[i].y - asteroids[i].radius > canvas.height) {
         asteroids.splice(i, 1);   
        }
    }

    for (let i = coins.length - 1; i >= 0; i--) {
        coins[i].update();
        if (coins[i].y - coins[i].radius > canvas.height) {
            coins.splice(i, 1);
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }

    checkCollisions();
}

function draw() {
    ctx.save();

    if (screenShake > 0) {
        const dx = (Math.random() - 0.5) * screenShake;
        const dy = (Math.random() - 0.5) * screenShake;
        ctx.translate(dx, dy);
    }

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => star.draw());
    coins.forEach(coin => coin.draw());
    asteroids.forEach(asteroid => asteroid.draw());

    if (gameState === 'PLAYING' || gameState === 'WIN') {
        player.draw();
    }

    particles.forEach(particle => particle.draw());

    ctx.restore();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

initStars();
gameLoop();











