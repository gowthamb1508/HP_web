import React, { useEffect, useRef } from 'react';

type ParticleType = 'dust' | 'sparkles' | 'stars' | 'fireflies' | 'petals' | 'leaves' | 'energy';

interface ParticleSystemProps {
  type?: ParticleType;
  count?: number;
  minSize?: number;
  maxSize?: number;
  speed?: number;
  colors?: string[];
  opacity?: number;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({
  type = 'dust',
  count = 50,
  minSize = 1,
  maxSize = 3,
  speed = 1,
  colors = ['#ffffff'],
  opacity = 0.5
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      life: number;
      maxLife: number;
      rotation: number;
      rotationSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * (maxSize - minSize) + minSize;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.maxLife = Math.random() * 200 + 100;
        this.life = Math.random() * this.maxLife;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;

        // Base velocities
        this.vx = (Math.random() - 0.5) * 0.5 * speed;
        this.vy = (Math.random() - 0.5) * 0.5 * speed;

        if (type === 'fireflies') {
          this.vx *= 2;
          this.vy *= 2;
        } else if (type === 'petals' || type === 'leaves') {
          this.vy = (Math.random() * 0.5 + 0.2) * speed;
          this.vx = Math.sin(this.y * 0.01) * speed;
        } else if (type === 'energy') {
          this.vx *= 5;
          this.vy *= 5;
        }
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;

        if (type === 'fireflies') {
          this.vx += (Math.random() - 0.5) * 0.1;
          this.vy += (Math.random() - 0.5) * 0.1;
          this.vx = Math.max(-1.5, Math.min(1.5, this.vx));
          this.vy = Math.max(-1.5, Math.min(1.5, this.vy));
        }

        if (this.x < -50) this.x = width + 50;
        if (this.x > width + 50) this.x = -50;
        if (this.y < -50) this.y = height + 50;
        if (this.y > height + 50) this.y = -50;

        this.life++;
        if (this.life > this.maxLife) {
          this.life = 0;
        }
      }

      draw() {
        if (!ctx) return;

        const alpha = Math.sin((this.life / this.maxLife) * Math.PI) * opacity;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if (type === 'stars' || type === 'sparkles') {
           ctx.beginPath();
           ctx.arc(0, 0, this.size, 0, Math.PI * 2);
           ctx.fill();
           if (type === 'sparkles') {
             ctx.shadowBlur = 10;
             ctx.shadowColor = this.color;
           }
        } else if (type === 'petals' || type === 'leaves') {
           ctx.beginPath();
           ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
           ctx.fill();
        } else {
           ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        }

        ctx.restore();
      }
    }

    const init = () => {
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [type, count, minSize, maxSize, speed, colors, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ mixBlendMode: type === 'sparkles' || type === 'energy' ? 'screen' : 'normal' }}
    />
  );
};

export default ParticleSystem;
