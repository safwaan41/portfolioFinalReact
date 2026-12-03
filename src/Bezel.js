import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// A slowly turning watch bezel in brushed gold: rings, minute ticks and a sweeping hand.
export default function Bezel() {
    const mountRef = useRef(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return undefined;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch (e) {
            return undefined; // No WebGL: the page still reads fine without the bezel.
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setClearColor(0x000000, 0);
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
        camera.position.set(0, 0, 9);

        const gold = new THREE.MeshStandardMaterial({ color: 0xc8a96a, metalness: 0.95, roughness: 0.32 });
        const paleGold = new THREE.MeshStandardMaterial({ color: 0xe6d3a8, metalness: 0.9, roughness: 0.25 });
        const ivory = new THREE.MeshStandardMaterial({ color: 0xefe9df, metalness: 0.2, roughness: 0.6 });

        const watch = new THREE.Group();
        scene.add(watch);

        // Rings
        const outer = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.075, 32, 220), gold);
        const middle = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.02, 16, 220), paleGold);
        const inner = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.018, 16, 160), paleGold);
        watch.add(outer, middle, inner);

        // Rotating bezel of minute ticks
        const bezel = new THREE.Group();
        watch.add(bezel);
        const tickGeoShort = new THREE.BoxGeometry(0.018, 0.12, 0.03);
        const tickGeoLong = new THREE.BoxGeometry(0.04, 0.26, 0.04);
        for (let i = 0; i < 60; i += 1) {
            const isHour = i % 5 === 0;
            const tick = new THREE.Mesh(isHour ? tickGeoLong : tickGeoShort, isHour ? gold : paleGold);
            const a = (i / 60) * Math.PI * 2;
            const r = isHour ? 2.38 : 2.42;
            tick.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
            tick.rotation.z = a - Math.PI / 2;
            bezel.add(tick);
        }

        // Hands
        const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.03), ivory);
        hourHand.geometry.translate(0, 0.5, 0);
        const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 0.03), ivory);
        minuteHand.geometry.translate(0, 0.8, 0);
        const secondHand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 2.1, 0.02), gold);
        secondHand.geometry.translate(0, 0.75, 0.02);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 32), gold);
        hub.rotation.x = Math.PI / 2;
        watch.add(hourHand, minuteHand, secondHand, hub);

        // Light
        scene.add(new THREE.AmbientLight(0xffffff, 0.35));
        const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
        key.position.set(4, 5, 6);
        const rim = new THREE.DirectionalLight(0xc8a96a, 1.4);
        rim.position.set(-5, -3, 2);
        scene.add(key, rim);

        let targetX = -0.35;
        let targetY = 0.45;
        const onPointer = (e) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            targetY = 0.45 + nx * 0.5;
            targetX = -0.35 + ny * 0.35;
        };
        window.addEventListener('pointermove', onPointer, { passive: true });

        const resize = () => {
            const w = mount.clientWidth;
            const h = mount.clientHeight;
            if (!w || !h) return;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            // Keep the whole bezel in frame, with room for the tilt.
            camera.position.z = w / h < 1 ? 11.6 / (w / h) ** 0.5 : 11;
            camera.updateProjectionMatrix();
        };
        const ro = new ResizeObserver(resize);
        ro.observe(mount);
        resize();

        let visible = true;
        const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        io.observe(mount);

        let frame;
        const render = () => {
            const now = new Date();
            const s = now.getSeconds() + now.getMilliseconds() / 1000;
            const m = now.getMinutes() + s / 60;
            const h = (now.getHours() % 12) + m / 60;
            secondHand.rotation.z = -(s / 60) * Math.PI * 2;
            minuteHand.rotation.z = -(m / 60) * Math.PI * 2;
            hourHand.rotation.z = -(h / 12) * Math.PI * 2;

            if (!reduceMotion) {
                bezel.rotation.z += 0.0009;
                watch.rotation.x += (targetX - watch.rotation.x) * 0.04;
                watch.rotation.y += (targetY - watch.rotation.y) * 0.04;
            } else {
                watch.rotation.set(-0.35, 0.45, 0);
            }
            renderer.render(scene, camera);
        };

        const loop = () => {
            if (visible) render();
            frame = requestAnimationFrame(loop);
        };
        loop();

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('pointermove', onPointer);
            ro.disconnect();
            io.disconnect();
            scene.traverse((obj) => {
                if (obj.geometry) obj.geometry.dispose();
            });
            [gold, paleGold, ivory].forEach((mat) => mat.dispose());
            renderer.dispose();
            if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
        };
    }, []);

    return <div className="bezel" ref={mountRef} aria-hidden="true" />;
}
