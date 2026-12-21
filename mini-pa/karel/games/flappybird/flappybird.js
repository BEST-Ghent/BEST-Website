// Requires /static/scripts/random.js !!!
let canvas;
let ctx;
let hash;
let rng;

const canvas_size = {
    width: 700,
    height: 500
};

let game_started;
let game_over;

class Sprite {
    constructor(img, x, y, w, h, inset=0, flipx=false, flipy=false) {
        this.img = img;
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.inset = inset;
        this.flipx = flipx;
        this.flipy = flipy;
    }
    draw() {
        const signx = this.flipx?-1:1;
        const signy = this.flipy?-1:1;
        ctx.save();
        ctx.scale(signx, signy);
        ctx.drawImage(
            this.img,
            signx*this.x,
            signy*this.y,
            signx*this.w,
            signy*this.h
        );
        // ctx.fillStyle = "#00FF0055"; // Error overlay
        // ctx.fillRect(
        //     signx*(this.x+this.inset),
        //     signy*(this.y+this.inset),
        //     signx*(this.w-2*this.inset),
        //     signy*(this.h-2*this.inset)
        // );
        ctx.restore();
    }
}

async function loadImage(url) {
  return new Promise(r => { let i = new Image(); i.onload = (() => r(i)); i.src = url; });
}

const img_karel = await loadImage("/static/media/general/emojis/Kareldraw.png");
const img_ractor = await loadImage("/static/media/general/emojis/Ractor.png");

let karel_vel = 0;

const karel_sprite = new Sprite(
    img_karel,
    60, canvas_size.height/2-20,
    40, 40,
    5,
    true, false
);

const pipe_speed = 5;
class Pipe {
    constructor() {
        const width = 40;
        const gap = 150;
        const middle = rng.int(gap/2, canvas_size.height-gap/2);
        this.top = new Sprite(img_ractor, canvas_size.width, 0, width, middle - gap/2, 0, false, true);
        this.btm = new Sprite(img_ractor, canvas_size.width, middle+gap/2, width, canvas_size.height - (middle - gap/2));
    }
    update() {
        this.top.x -= pipe_speed;
        this.btm.x -= pipe_speed;
    }
    draw() {
        this.top.draw();
        this.btm.draw();
    }
    overlaps() {
        return (
            karel_sprite.x+karel_sprite.inset                <= this.top.x+this.top.w &&
            karel_sprite.x+karel_sprite.w-karel_sprite.inset >= this.top.x            &&
            karel_sprite.y+karel_sprite.inset                <= this.top.y+this.top.h
        ) || (
            karel_sprite.x+karel_sprite.inset                <= this.btm.x+this.btm.w &&
            karel_sprite.x+karel_sprite.w-karel_sprite.inset >= this.btm.x            &&
            karel_sprite.y+karel_sprite.h-karel_sprite.inset >= this.btm.y
        );
    }
    is_dead() {
        return this.top.x < - this.top.w;
    }
}

let pipes = [];
let score = 0;

let booted = false;
export function start_game(canvasDOM, start_hash) {
    canvas = canvasDOM;
    hash = start_hash;
    ctx = canvas.getContext("2d");
    rng = new RNG(start_hash);

    game_started = false; // To be activated when user does first jump
    game_over = false;
    pipes = [];
    ticks = 0;
    karel_sprite.y = canvas_size.height/2-20;
    karel_vel = 0;
    karel_sprite.flipy = false;
    score = 0;

    canvas.width = canvas_size.width;
    canvas.height = canvas_size.height;

    canvas.onclick = on_click;
    window .onkeydown = on_click;

    if (!booted)
        setInterval(onUpdate, 1000/30);
    booted = true;
}

const pipeInterval = 70;
let ticks = 0;
function onUpdate() {
    if (!game_started) ticks = 1;
    if (game_started) {
        karel_sprite.y += karel_vel;
        karel_vel += 1;
        karel_vel = Math.max(karel_vel, -20);
        if (!game_over) {
            for (let pipe of pipes) {
                pipe.update();
            }
            pipes = pipes.filter(pipe=>{
                if (!pipe.is_dead()) {
                    return true;
                }
                score++;
                return false;
            });
        }
    }
    for (let pipe of pipes) {
        if (pipe.overlaps()) {
            game_over = true;
            karel_sprite.flipy = true;
        }
    }

    if (ticks%pipeInterval == 0) {
        pipes.push(new Pipe());
    }
    ticks++;

    draw();
}

function on_click() {
    if (game_over) return true;

    if (!game_started) {
        game_started = true;
    }
    karel_vel = -10;
    return false
}

function draw() {
    ctx.fillStyle = "#00c8ffee";
    ctx.drawImage(img_ractor, 0, 0, canvas_size.width, canvas_size.height);
    ctx.fillRect(0, 0, canvas_size.width, canvas_size.height);

    for (let pipe of pipes) {
        pipe.draw();
    }
    ctx.fillStyle = "#000000";
    ctx.font = "50px Arial";
    ctx.fillText(score,10,50);
    karel_sprite.draw();
}
