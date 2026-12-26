import { useEffect, useRef } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export default function Robot() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!;
    if (!document.createElement("canvas").getContext("webgl2")) return;
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    host.append(r.domElement);
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(33, 1, 0.1, 40),
      bot = new T.Group(),
      head = new T.Group();
    camera.position.set(0, 0.35, 10);
    camera.lookAt(0, 0, 0);
    scene.add(bot);
    bot.add(head);
    head.position.y = 0.94;
    const white = 0xc6ddfa,
      black = 0x101928,
      blue = 0x32efff;
    function part(
      parent: T.Group,
      g: T.BufferGeometry,
      c: number,
      x: number,
      y: number,
      z: number,
    ) {
      const mesh = new T.Mesh(
        g,
        c === blue
          ? new T.MeshBasicMaterial({ color: c })
          : new T.MeshStandardMaterial({ color: c, metalness: 0.36, roughness: 0.26 }),
      );
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    }
    function box(
      p: T.Group,
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      b = 0.15,
    ) {
      return part(p, new RoundedBoxGeometry(w, h, d, 3, b), c, x, y, z);
    }
    function disc(p: T.Group, c: number, x: number, y: number, z: number, a: number, d: number) {
      return part(p, new T.CylinderGeometry(a, a, d, 64), c, x, y, z);
    }
    box(head, white, 0, 0, 0, 3.25, 2.04, 2, 0.78);
    box(head, black, 0, -0.04, 0.49, 3.09, 1.72, 1.36, 0.68);
    box(head, 0x030813, 0, -0.04, 0.72, 2.86, 1.48, 1, 0.49);
    for (const s of [-1, 1]) {
      for (const [offset, c, a] of [
        [1.57, black, 0.62],
        [1.7, white, 0.54],
        [1.78, black, 0.41],
        [1.8, blue, 0.32],
        [1.82, black, 0.25],
      ] as const)
        disc(head, c, s * offset, 0, 0, a, 0.12).rotation.z = Math.PI / 2;
      box(head, blue, s * 0.61, 0.04, 1.226, 0.215, 0.53, 0.09, 0.045);
      const arm = new T.Group();
      bot.add(arm);
      arm.position.set(s * 1.33, -0.89, 0);
      arm.rotation.z = s * 0.33;
      disc(arm, black, 0, 0.31, 0, 0.34, 0.46);
      box(arm, white, 0, -0.1, 0, 0.79, 1.36, 1, 0.39);
      disc(arm, black, 0, -0.61, 0, 0.36, 0.18);
      disc(arm, blue, 0, -0.62, 0, 0.365, 0.055);
      box(arm, black, 0, -0.82, 0, 0.52, 0.43, 0.59, 0.21);
      for (let i = 0; i < 3; i++)
        box(arm, 0x334960, (i - 1) * 0.15, -0.88, 0.26, 0.127, 0.31, 0.18);
    }
    disc(head, black, 1.48, 0.82, 0, 0.047, 0.72);
    part(head, new T.SphereGeometry(0.115), blue, 1.48, 1.2, 0);
    disc(bot, black, 0, -0.24, 0, 0.67, 0.55);
    disc(bot, blue, 0, -0.29, 0, 0.69, 0.09);
    box(bot, white, 0, -1, 0, 2.07, 1.44, 1.54, 0.62);
    for (const [a, c, z] of [
      [0.44, black, 0.75],
      [0.35, blue, 0.79],
      [0.29, black, 0.82],
      [0.18, blue, 0.85],
    ] as const)
      disc(bot, c, 0, -0.99, z, a, 0.075).rotation.x = Math.PI / 2;
    disc(bot, black, 0, -1.73, 0, 0.66, 0.25);
    disc(bot, blue, 0, -1.87, 0, 0.51, 0.07);
    for (const [x, y, z, c, i] of [
      [-3, 5, 4, 0xffffff, 3],
      [3, 2, -2, 0x00deff, 6],
      [-3, -2, 0, 0x346aff, 4],
    ] as const) {
      const l = new T.DirectionalLight(c, i);
      l.position.set(x, y, z);
      scene.add(l);
    }
    scene.add(new T.AmbientLight(0xffffff, 1.1));
    let x = -0.35,
      y = 0.05;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function move(e: PointerEvent) {
      x = e.clientX / innerWidth - 0.65;
      y = (e.clientY / innerHeight - 0.5) * 0.53;
    }
    let last = -100;
    function draw(t: number) {
      if (t && (t - last < 32 || document.querySelector("dialog[open]"))) return;
      last = t;
      head.rotation.y += (x - head.rotation.y) * 0.08;
      head.rotation.x += (y - head.rotation.x) * 0.08;
      bot.rotation.y = -0.19;
      bot.position.y = 0.09 * Math.sin(t * 0.002);
      head.rotation.z = 0.075;
      r.render(scene, camera);
    }
    const resize = new ResizeObserver(() => {
      const w = host.clientWidth,
        h = host.clientHeight;
      r.setSize(w, h);
      r.setPixelRatio(Math.min(devicePixelRatio, 1.6));
      camera.aspect = w / h;
      camera.position.z = 10 / Math.min(1, w / h);
      camera.updateProjectionMatrix();
      draw(0);
    });
    resize.observe(host);
    const io = new IntersectionObserver(([e]) =>
      r.setAnimationLoop(e?.isIntersecting && !still ? draw : null),
    );
    io.observe(host);
    if (!still) window.addEventListener("pointermove", move);
    return () => {
      resize.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      r.setAnimationLoop(null);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      r.dispose();
      r.domElement.remove();
    };
  }, []);
  return <div className="machine" ref={ref} />;
}
