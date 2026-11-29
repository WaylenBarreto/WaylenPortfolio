import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './ColorBends.css';

const vertexShader = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
`;

const fragmentShader = `
uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColor;
uniform vec3 uColor2;
varying vec2 vUv;
void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  uv.x *= uResolution.x / max(uResolution.y, 1.0);
  float t = uTime * 0.22;
  float bendX = uv.x + sin(uv.y * 2.1 + t) * 0.34;
  float bendY = uv.y + cos(uv.x * 1.8 - t * 0.8) * 0.28;
  float wave = sin(bendX * 2.4 + bendY * 1.3 + t);
  wave += cos(bendY * 2.2 - bendX * 0.8 - t * 0.7) * 0.65;
  float bands = 0.5 + 0.5 * sin(wave * 2.5 + t * 0.55);
  float bend = smoothstep(0.25, 0.78, bands);
  float glow = 1.0 - smoothstep(0.0, 1.5, length(uv - vec2(sin(t) * 0.32, cos(t * 0.8) * 0.25)));
  vec3 color = mix(uColor2, uColor, clamp(bend * 0.82 + glow * 0.2, 0.0, 1.0));
  gl_FragColor = vec4(color, 1.0);
}
`;

export default function ColorBends({ color = '#e62114', className = '' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uColor: { value: new THREE.Color(color) },
        uColor2: { value: new THREE.Color('#170706') }
      }
    });
    scene.add(new THREE.Mesh(geometry, material));
    const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const resize = () => {
      const { clientWidth, clientHeight } = mount;
      renderer.setSize(clientWidth, clientHeight, false);
      material.uniforms.uResolution.value.set(clientWidth, clientHeight);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clock = new THREE.Clock();
    let frame;
    const render = () => {
      if (!motionQuery.matches) material.uniforms.uTime.value += clock.getDelta();
      else clock.getDelta();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [color]);

  return <div ref={mountRef} className={`color-bends-background ${className}`} aria-hidden="true" />;
}
