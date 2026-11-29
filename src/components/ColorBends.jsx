import { useEffect, useRef } from 'react';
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
    let disposed = false;
    let frame = null;
    let renderer;
    let geometry;
    let material;
    let clock;
    let resizeObserver;
    let intersectionObserver;
    let motionQuery;
    let isVisible = false;
    let removeListeners;
    let idleHandle;
    let usesIdleCallback = false;

    const stopRendering = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    };

    const initialize = async () => {
      const {
        Scene,
        OrthographicCamera,
        PlaneGeometry,
        ShaderMaterial,
        Vector2,
        Color,
        Mesh,
        WebGLRenderer,
        Clock
      } = await import('three');
      if (disposed) return;

      const scene = new Scene();
      const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
      geometry = new PlaneGeometry(2, 2);
      material = new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: new Vector2(1, 1) },
          uColor: { value: new Color(color) },
          uColor2: { value: new Color('#170706') }
        }
      });
      scene.add(new Mesh(geometry, material));
      renderer = new WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.domElement.setAttribute('aria-hidden', 'true');
      mount.appendChild(renderer.domElement);

      const resize = () => {
        const { clientWidth, clientHeight } = mount;
        renderer.setSize(clientWidth, clientHeight, false);
        material.uniforms.uResolution.value.set(clientWidth, clientHeight);
      };
      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(mount);
      motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      clock = new Clock();

      const render = () => {
        frame = null;
        if (disposed || !isVisible || document.hidden) return;
        material.uniforms.uTime.value += clock.getDelta();
        renderer.render(scene, camera);
        if (!motionQuery.matches) frame = requestAnimationFrame(render);
      };
      const startRendering = () => {
        if (!disposed && isVisible && !document.hidden && frame === null) {
          clock.getDelta();
          frame = requestAnimationFrame(render);
        }
      };
      const updateVisibility = ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startRendering();
        else stopRendering();
      };
      const updateMotionPreference = () => {
        if (motionQuery.matches) {
          stopRendering();
          if (isVisible && !document.hidden) {
            renderer.render(scene, camera);
          }
        } else {
          startRendering();
        }
      };
      const updateDocumentVisibility = () => {
        if (document.hidden) stopRendering();
        else startRendering();
      };

      removeListeners = () => {
        motionQuery.removeEventListener('change', updateMotionPreference);
        document.removeEventListener('visibilitychange', updateDocumentVisibility);
      };
      intersectionObserver = new IntersectionObserver(updateVisibility);
      intersectionObserver.observe(mount);
      motionQuery.addEventListener('change', updateMotionPreference);
      document.addEventListener('visibilitychange', updateDocumentVisibility);
    };

    const initializeWithErrorHandling = () => initialize().catch((error) => {
      console.error('Unable to initialize ColorBends background', error);
    });

    if (typeof window.requestIdleCallback === 'function') {
      usesIdleCallback = true;
      idleHandle = window.requestIdleCallback(initializeWithErrorHandling, { timeout: 1500 });
    } else {
      idleHandle = window.setTimeout(initializeWithErrorHandling, 0);
    }

    return () => {
      disposed = true;
      if (idleHandle !== undefined) {
        if (usesIdleCallback) window.cancelIdleCallback(idleHandle);
        else window.clearTimeout(idleHandle);
      }
      stopRendering();
      removeListeners?.();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [color]);

  return <div ref={mountRef} className={`color-bends-background ${className}`} aria-hidden="true" />;
}
