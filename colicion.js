const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 900;
canvas.height = 500;

let objects = [];
let score = 0;

/* ---------- ACTIVAR MUSICA ---------- */
document.addEventListener("click", () => {
    document.getElementById("bgMusic").play();
});

/* ---------- HUD (CONTADOR) ---------- */
function updateHUD() {
    document.getElementById("scoreHUD").innerText = "Puntos: " + score;
}

/* ---------- CLASE ---------- */

class Object2D {

    constructor(x, y, size, speed, type) {

        this.x = x;
        this.y = y;
        this.size = size;
        this.speed = speed;
        this.type = type;

        this.dx = (Math.random() - 0.5) * speed;
        this.dy = (Math.random() - 0.5) * speed;

        this.angle = 0;

        this.image = new Image();
        this.image.src = "assets/ovni.png";

        this.hit = false;
        this.hitTimer = 0;
    }

    draw() {

        // animación de choque
        if (this.hit) {
            ctx.fillStyle = "red";
            ctx.beginPath();
            ctx.arc(this.x + this.size/2, this.y + this.size/2, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.drawImage(this.image, this.x, this.y, this.size, this.size);
    }

    move() {

        switch (this.type) {

            case "down":
                this.y += this.speed;
                break;

            case "up":
                this.y -= this.speed;
                break;

            case "diagonal":
                this.x += this.dx;
                this.y += this.dy;
                break;

            case "circular":
                this.angle += 0.05;
                this.x += Math.cos(this.angle) * this.speed;
                this.y += Math.sin(this.angle) * this.speed;
                break;
        }

        // desaparición aleatoria
        if (Math.random() < 0.002) {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
        }
    }

    update() {
        this.move();
        this.draw();

        if (this.hit) {
            this.hitTimer--;
            if (this.hitTimer <= 0) this.hit = false;
        }
    }

    contains(mx, my) {
        return mx >= this.x && mx <= this.x + this.size &&
               my >= this.y && my <= this.y + this.size;
    }
}

/* ---------- GENERAR OBJETOS ---------- */

function generateObjects(n) {

    const types = ["up", "down", "diagonal", "circular"];

    for (let i = 0; i < n; i++) {

        let size = 50;
        let x = Math.random() * canvas.width;
        let y = Math.random() * canvas.height;
        let speed = Math.random() * 3 + 1;

        let type = types[Math.floor(Math.random() * types.length)];

        objects.push(new Object2D(x, y, size, speed, type));
    }
}

/* ---------- COLISION ENTRE NAVES ---------- */

function checkCollisions() {

    for (let i = 0; i < objects.length; i++) {
        for (let j = i + 1; j < objects.length; j++) {

            let a = objects[i];
            let b = objects[j];

            let dx = a.x - b.x;
            let dy = a.y - b.y;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < a.size) {

                // rebote entre naves
                let tempDx = a.dx;
                let tempDy = a.dy;

                a.dx = b.dx;
                a.dy = b.dy;

                b.dx = tempDx;
                b.dy = tempDy;

                // animación choque
                a.hit = true;
                b.hit = true;

                a.hitTimer = 10;
                b.hitTimer = 10;
            }
        }
    }
}

/* ---------- ANIMACION ---------- */

function animate() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    objects.forEach(obj => obj.update());

    checkCollisions();

    requestAnimationFrame(animate);
}

/* ---------- CLICK ---------- */

canvas.addEventListener("click", (e) => {

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    objects.forEach(obj => {
        if (obj.contains(mx, my)) {

            score++;
            updateHUD(); // 🔥 actualiza contador visual

            // reaparece en otro lugar
            obj.x = Math.random() * canvas.width;
            obj.y = Math.random() * canvas.height;

            // nueva dirección
            obj.dx = (Math.random() - 0.5) * obj.speed;
            obj.dy = (Math.random() - 0.5) * obj.speed;

            // nuevo tipo de movimiento
            const types = ["up", "down", "diagonal", "circular"];
            obj.type = types[Math.floor(Math.random() * types.length)];
        }
    });
});

/* ---------- INICIO ---------- */

generateObjects(25);
updateHUD(); // 🔥 inicializa contador
animate();