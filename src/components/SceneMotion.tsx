"use client";

import { useEffect, useRef } from "react";

export function SceneMotion() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const scene = marker.current!.parentElement!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    function move() {
      const {top, height} = scene.getBoundingClientRect();
      scene.style.setProperty("--scene-y", Math.min(12, Math.max(0, -12 * top / height)) + "px");
    }
    function enable() {
      window.removeEventListener("scroll", move);
      if (motion.matches) {
        move();
        window.addEventListener("scroll", move, {passive: true});
      }
    }
    enable();
    motion.addEventListener("change", enable);
    return () => {
      motion.removeEventListener("change", enable);
      window.removeEventListener("scroll", move);
    };
  }, []);
  return <span ref={marker} hidden />;
}
