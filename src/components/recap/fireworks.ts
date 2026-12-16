type Rocket = { x: number; y: number; targetY: number; speed: number; color: string };

type Spark = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string };

const GRAVITY = 0.00016;
const DRAG = 0.985;
const SPARKS_PER_BURST = 46;

const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

export function createFireworks(colors: readonly string[]) {
  const rockets: Rocket[] = [];
  const sparks: Spark[] = [];

  const burst = (x: number, y: number, color: string) => {
    const secondary = pick(colors);
    for (let i = 0; i < SPARKS_PER_BURST; i++) {
      const angle = (i / SPARKS_PER_BURST) * Math.PI * 2 + Math.random() * 0.2;
      const speed = 0.06 + Math.random() * 0.16;
      const maxLife = 900 + Math.random() * 600;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        color: i % 4 === 0 ? secondary : color,
      });
    }
  };

  return {
    launch(width: number, height: number) {
      rockets.push({
        x: width * (0.12 + Math.random() * 0.76),
        y: height + 8,
        targetY: height * (0.1 + Math.random() * 0.42),
        speed: 0.7 + Math.random() * 0.35,
        color: pick(colors),
      });
    },

    step(ctx: CanvasRenderingContext2D, width: number, height: number, dt: number) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, dt / 70)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y -= r.speed * dt;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = r.color;
        ctx.fillRect(r.x - 1, r.y, 2, 6);
        if (r.y <= r.targetY) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      const drag = DRAG ** (dt / 16);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= drag;
        s.vy = s.vy * drag + GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life / s.maxLife;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    },
  };
}
