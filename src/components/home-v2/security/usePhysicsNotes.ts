"use client";

import { useEffect, useRef } from "react";
import type * as MatterNS from "matter-js";

type MatterLib = typeof MatterNS;

/**
 * Drops the masked-data pills into the container with a small matter-js world:
 * they fall in one after another, pile up on the floor, can be dragged, and
 * scatter away from the cursor. The engine only starts once the board scrolls
 * into view and pauses while it is off-screen. With reduced motion the pills
 * are laid out statically instead (the container gets `data-static`).
 */
export function usePhysicsNotes(itemCount: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isStartedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      container.dataset.static = "true";
      return;
    }

    let isMounted = true;
    let isVisible = false;
    let animId = 0;
    let engine: MatterNS.Engine | null = null;
    let Matter: MatterLib | null = null;
    const bodies: (MatterNS.Body | undefined)[] = [];
    // Pill sizes measured once (and on resize) so the frame loop never forces layout
    const sizes: ({ w: number; h: number } | undefined)[] = [];
    let mousePos: { x: number; y: number } | null = null;
    let lastMouseMove = 0;
    let renderLoop: (() => void) | null = null;
    let teardownPhysics: (() => void) | null = null;
    const spawnTimers: ReturnType<typeof setTimeout>[] = [];

    const positionPill = (el: HTMLDivElement, size: { w: number; h: number }, body: MatterNS.Body) => {
      el.style.transform = `translate(${body.position.x - size.w / 2}px, ${body.position.y - size.h / 2}px) rotate(${body.angle}rad)`;
    };

    const startLoop = () => {
      if (!animId && renderLoop && isMounted && isVisible) animId = requestAnimationFrame(renderLoop);
    };

    const initPhysics = async () => {
      try {
        const mod = await import("matter-js");
        const M = ((mod as unknown as { default?: MatterLib }).default ?? mod) as MatterLib;
        Matter = M;
        if (!isMounted) return;

        const width = container.offsetWidth || 900;
        const height = container.offsetHeight || 380;

        const eng = M.Engine.create({ gravity: { x: 0, y: 0.95, scale: 0.001 } });
        engine = eng;
        const floor = M.Bodies.rectangle(width / 2, height + 30, width + 400, 60, { isStatic: true, friction: 0.8, restitution: 0.1 });
        const leftWall = M.Bodies.rectangle(-30, height / 2, 60, height * 4, { isStatic: true, restitution: 0.2 });
        const rightWall = M.Bodies.rectangle(width + 30, height / 2, 60, height * 4, { isStatic: true, restitution: 0.2 });
        M.Composite.add(eng.world, [floor, leftWall, rightWall]);

        const onMouseMove = (e: MouseEvent) => {
          const r = container.getBoundingClientRect();
          mousePos = { x: e.clientX - r.left, y: e.clientY - r.top };
          lastMouseMove = performance.now();
        };
        const onMouseLeave = () => { mousePos = null; };
        container.addEventListener("mousemove", onMouseMove, { passive: true });
        container.addEventListener("mouseleave", onMouseLeave, { passive: true });

        // matter-js keeps its DOM handlers on the Mouse object but does not type them
        type MouseHandlers = Record<"mousemove" | "mousedown" | "mouseup" | "mousewheel", EventListener>;
        let mouse: (MatterNS.Mouse & MouseHandlers) | null = null;
        try {
          mouse = M.Mouse.create(container) as MatterNS.Mouse & MouseHandlers;
          // Matter binds a non-passive wheel handler that blocks page scroll over the board; wheel is unused
          container.removeEventListener("wheel", mouse.mousewheel);
          const mc = M.MouseConstraint.create(eng, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } as MatterNS.IConstraintDefinition });
          M.Composite.add(eng.world, mc);
        } catch { /* dragging is optional */ }

        const count = width < 640 ? Math.min(8, itemCount) : itemCount;

        for (let i = 0; i < count; i++) {
          spawnTimers.push(setTimeout(() => {
            if (!isMounted) return;
            const el = itemRefs.current[i];
            if (!el) return;
            const w = el.offsetWidth || 200;
            const h = el.offsetHeight || 38;
            const x = Math.max(w / 2 + 10, Math.min(width - w / 2 - 10, w / 2 + Math.random() * (width - w)));
            const y = -h - 30 - Math.random() * 80;
            const body = M.Bodies.rectangle(x, y, w, h, {
              restitution: 0.25,
              friction: 0.5,
              frictionAir: 0.015,
              angle: (Math.random() - 0.5) * 0.35,
              density: 0.001,
            });
            bodies[i] = body;
            sizes[i] = { w, h };
            M.Composite.add(eng.world, body);
            el.style.left = "0px";
            el.style.top = "0px";
            positionPill(el, sizes[i]!, body);
            el.style.opacity = "1";
          }, 80 * i));
        }

        renderLoop = () => {
          animId = 0;
          if (!isMounted || !isVisible) return;
          const now = performance.now();
          if (mousePos && now - lastMouseMove < 2500) {
            const p = mousePos;
            bodies.forEach((b) => {
              if (!b) return;
              const dx = b.position.x - p.x;
              const dy = b.position.y - p.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 125 && dist > 2) {
                const f = 0.032 * Math.pow(1 - dist / 125, 1.3);
                M.Body.applyForce(b, b.position, { x: (dx / dist) * f, y: (dy / dist) * f });
              }
            });
          }
          M.Engine.update(eng, 1000 / 60);
          for (let i = 0; i < count; i++) {
            const b = bodies[i];
            const el = itemRefs.current[i];
            const size = sizes[i];
            if (b && el && size) positionPill(el, size, b);
          }
          startLoop();
        };
        startLoop();

        const resizeObserver = new ResizeObserver((entries) => {
          for (const e of entries) {
            const nW = e.contentRect.width;
            const nH = e.contentRect.height;
            M.Body.setPosition(floor, { x: nW / 2, y: nH + 30 });
            M.Body.setPosition(leftWall, { x: -30, y: nH / 2 });
            M.Body.setPosition(rightWall, { x: nW + 30, y: nH / 2 });
          }
          for (let i = 0; i < count; i++) {
            const el = itemRefs.current[i];
            const s = sizes[i];
            if (el && s) sizes[i] = { w: el.offsetWidth || s.w, h: el.offsetHeight || s.h };
          }
        });
        resizeObserver.observe(container);

        teardownPhysics = () => {
          resizeObserver.disconnect();
          container.removeEventListener("mousemove", onMouseMove);
          container.removeEventListener("mouseleave", onMouseLeave);
          if (mouse) {
            container.removeEventListener("mousemove", mouse.mousemove);
            container.removeEventListener("mousedown", mouse.mousedown);
            container.removeEventListener("mouseup", mouse.mouseup);
            container.removeEventListener("touchmove", mouse.mousemove);
            container.removeEventListener("touchstart", mouse.mousedown);
            container.removeEventListener("touchend", mouse.mouseup);
          }
        };
        if (!isMounted) teardownPhysics();
      } catch (err) {
        console.error("Failed to initialise security board physics:", err);
        container.dataset.static = "true";
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (!isStartedRef.current) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.14) {
          isStartedRef.current = true;
          initPhysics();
        }
      } else if (isVisible) {
        startLoop();
      }
    }, { threshold: [0, 0.15] });
    observer.observe(container);

    return () => {
      isMounted = false;
      observer.disconnect();
      spawnTimers.forEach(clearTimeout);
      if (animId) cancelAnimationFrame(animId);
      teardownPhysics?.();
      if (engine && Matter) Matter.Engine.clear(engine);
      isStartedRef.current = false;
    };
  }, [itemCount]);

  return { containerRef, itemRefs };
}
