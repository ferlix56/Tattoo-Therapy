import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/loaders/GLTFLoader.js';
import { DecalGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/geometries/DecalGeometry.js';

const canvas = document.getElementById('mockup-canvas');
if (canvas) {
  const stage = document.getElementById('mockup-stage');
  const loading = document.getElementById('mockup-empty');
  const imageSelect = document.getElementById('mockup-image-select');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.18;
  controls.maxPolarAngle = Math.PI * 0.82;
  scene.add(new THREE.HemisphereLight(0xffe6d9, 0x282023, 2.05));
  const keyLight = new THREE.DirectionalLight(0xffe4d7, 3.15);
  keyLight.position.set(-3.5, 6, 5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xa9444d, 2.3);
  rimLight.position.set(3.2, 2.5, -4);
  scene.add(rimLight);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 64), new THREE.MeshStandardMaterial({ color: 0x21191a, roughness: 0.92 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.25;
  floor.receiveShadow = true;
  scene.add(floor);

  const models = {
    male: 'https://cdn.mint.gg/owned-artifacts/9cac30e546625e245083cfa106f9b263fbd166582b8c48ba0afaa549f6f3f3cc',
    female: 'https://cdn.mint.gg/owned-artifacts/6c292244283ecd1c8cbc659dd661c2f9b15518a9e480154d097d3869433f7635'
  };
  const loader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let body = null;
  let decal = null;
  let decalObject = null;
  let decalPosition = null;
  let decalNormal = null;
  let decalTexture = null;
  let selectedModel = 'male';
  let imageAspect = 1;
  let sizeValue = 1;
  let angleValue = 0;
  let pointerStart = null;
  let currentDesignUrl = null;
  let usingOriginal = false;
  let removerPromise = null;
  const cutoutUrls = new Map();
  const removalJobs = new Map();

  function resize() {
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  function clearDecal() {
    if (decal) {
      scene.remove(decal);
      decal.geometry.dispose();
      decal.material.dispose();
    }
    decal = null;
    decalObject = null;
    decalPosition = null;
    decalNormal = null;
    document.getElementById('mockup-adjustments').hidden = true;
  }

  function placementSize() {
    const width = 0.34 * sizeValue;
    return new THREE.Vector3(width, width / Math.max(0.3, imageAspect), width * 0.38);
  }

  function orientationFor(normal) {
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize());
    rotation.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(angleValue)));
    return new THREE.Euler().setFromQuaternion(rotation);
  }

  function rebuildDecal() {
    if (!decalTexture || !decalObject || !decalPosition || !decalNormal) return;
    if (decal) {
      scene.remove(decal);
      decal.geometry.dispose();
      decal.material.dispose();
    }
    decalObject.updateMatrixWorld(true);
    const geometry = new DecalGeometry(decalObject, decalPosition, orientationFor(decalNormal), placementSize());
    const material = new THREE.MeshStandardMaterial({
      map: decalTexture,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      roughness: 0.92,
      metalness: 0,
      color: 0x292321
    });
    decal = new THREE.Mesh(geometry, material);
    decal.renderOrder = 2;
    scene.add(decal);
  }

  function placeAt(event) {
    if (!body || !decalTexture) return;
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(body, true).filter((hit) => hit.object.isMesh && hit.face);
    if (!hits.length) return;
    const hit = hits[0];
    decalObject = hit.object;
    decalPosition = hit.point.clone();
    decalNormal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
    rebuildDecal();
    document.getElementById('mockup-adjustments').hidden = false;
    const placement = describePlacement(hit);
    document.getElementById('mockup-hint').textContent = 'Placed on ' + placement.toLowerCase() + ' · drag model to turn';
    stage.dispatchEvent(new CustomEvent('planner:body-placement', { detail: { placement } }));
  }

  function describePlacement(hit) {
    const bounds = new THREE.Box3().setFromObject(body);
    const width = Math.max(0.001, bounds.max.x - bounds.min.x);
    const height = Math.max(0.001, bounds.max.y - bounds.min.y);
    const y = (hit.point.y - bounds.min.y) / height;
    const x = Math.abs((hit.point.x - (bounds.min.x + bounds.max.x) / 2) / width);
    const isFront = hit.point.z >= (bounds.min.z + bounds.max.z) / 2;
    let area;
    if (y > 0.88) area = 'Head';
    else if (y > 0.79) area = 'Neck';
    else if (y > 0.5 && x > 0.28) area = y > 0.72 ? 'Shoulder' : 'Upper arm';
    else if (y > 0.5) area = isFront ? (y > 0.67 ? 'Chest' : 'Stomach') : 'Back';
    else if (y > 0.42) area = isFront ? 'Hip' : 'Lower back';
    else if (y > 0.25 && x > 0.2) area = 'Thigh';
    else if (y > 0.16) area = 'Lower leg';
    else area = 'Ankle or foot';
    return (x > 0.28 && (area === 'Upper arm' || area === 'Thigh') ? 'Left or right ' : '') + area;
  }

  function loadBody(modelName) {
    selectedModel = modelName;
    clearDecal();
    if (body) {
      scene.remove(body);
      body.traverse((part) => {
        if (part.isMesh) part.geometry.dispose();
      });
      body = null;
    }
    loading.hidden = false;
    loading.querySelector('b').textContent = 'Loading 3D model';
    loader.load(models[modelName], (gltf) => {
      body = gltf.scene;
      body.traverse((part) => {
        if (!part.isMesh) return;
        part.castShadow = true;
        part.receiveShadow = true;
        if (part.material) part.material.side = THREE.DoubleSide;
      });
      const bounds = new THREE.Box3().setFromObject(body);
      const center = bounds.getCenter(new THREE.Vector3());
      const height = bounds.max.y - bounds.min.y;
      const scale = 4.1 / height;
      body.scale.setScalar(scale);
      body.position.set(-center.x * scale, -center.y * scale - 0.05, -center.z * scale);
      scene.add(body);
      body.updateMatrixWorld(true);
      controls.target.set(0, 0, 0);
      camera.position.set(0, 0.3, 7.6);
      controls.update();
      loading.hidden = true;
      document.getElementById('mockup-hint').textContent = imageSelect.options.length ? 'Preparing your design…' : 'Upload a design to begin';
    }, undefined, () => {
      loading.hidden = false;
      loading.querySelector('b').textContent = '3D model unavailable';
      loading.querySelector('small').textContent = 'Check your connection, then reload the page to try again.';
    });
  }

  function applyDesignTexture(sourceUrl, originalUrl, preservePlacement = false) {
    textureLoader.load(sourceUrl, (texture) => {
      if (currentDesignUrl !== originalUrl) {
        texture.dispose();
        return;
      }
      const keepPlacement = preservePlacement && Boolean(decalObject && decalPosition && decalNormal);
      if (decalTexture) decalTexture.dispose();
      decalTexture = texture;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      imageAspect = texture.image.width / texture.image.height || 1;
      if (keepPlacement) {
        rebuildDecal();
        document.getElementById('mockup-adjustments').hidden = false;
      } else {
        clearDecal();
      }
      const sourceToggle = document.getElementById('mockup-source-toggle');
      sourceToggle.hidden = !cutoutUrls.has(originalUrl);
      sourceToggle.textContent = usingOriginal ? 'Use AI cutout' : 'Use original photo';
      document.getElementById('mockup-hint').textContent = usingOriginal
        ? 'Original photo · tap body to place design'
        : (cutoutUrls.has(originalUrl) ? 'AI cutout ready · tap body to place design' : 'Preparing image · tap body to place design');
    }, undefined, () => {
      document.getElementById('mockup-hint').textContent = 'Could not load that design. Choose another.';
    });
  }

  async function getBackgroundRemover() {
    if (!removerPromise) {
      removerPromise = import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2').then(({ pipeline }) =>
        pipeline('image-segmentation', 'Ko033/isnet-general-use-onnx', {
          progress_callback: (progress) => {
            const hint = document.getElementById('mockup-hint');
            if (progress.status === 'progress' && progress.total) {
              hint.textContent = 'Preparing background remover · ' + Math.round((progress.loaded / progress.total) * 100) + '%';
            } else if (progress.status === 'initiate') {
              hint.textContent = 'Downloading background remover · about 46 MB once';
            }
          }
        })
      );
    }
    return removerPromise;
  }

  function prepareCutout(originalUrl) {
    if (cutoutUrls.has(originalUrl) || removalJobs.has(originalUrl)) return removalJobs.get(originalUrl);
    const job = (async () => {
      try {
        const source = new Image();
        source.src = originalUrl;
        await source.decode();
        const scale = Math.min(1, 1800 / Math.max(source.naturalWidth, source.naturalHeight));
        const width = Math.max(1, Math.round(source.naturalWidth * scale));
        const height = Math.max(1, Math.round(source.naturalHeight * scale));
        const photoCanvas = document.createElement('canvas');
        photoCanvas.width = width;
        photoCanvas.height = height;
        const photoContext = photoCanvas.getContext('2d', { willReadFrequently: true });
        photoContext.drawImage(source, 0, 0, width, height);
        const photo = photoContext.getImageData(0, 0, width, height);

        let alpha = null;
        let transparentPixels = 0;
        for (let index = 3; index < photo.data.length; index += 4) {
          if (photo.data[index] < 245) transparentPixels++;
        }
        if (transparentPixels / (width * height) > 0.01) {
          alpha = new Uint8ClampedArray(width * height);
          for (let pixel = 0; pixel < alpha.length; pixel++) alpha[pixel] = photo.data[pixel * 4 + 3];
        } else {
          const segmenter = await getBackgroundRemover();
          const modelInput = await new Promise((resolve, reject) => photoCanvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not prepare image for AI.')), 'image/png'));
          const segments = await segmenter(modelInput, { mask_threshold: 0.28 });
          const segment = Array.isArray(segments) ? segments[0] : segments;
          if (!segment?.mask) throw new Error('The image could not be separated into a foreground shape.');
          const maskCanvas = segment.mask.toCanvas();
          const alphaCanvas = document.createElement('canvas');
          alphaCanvas.width = width;
          alphaCanvas.height = height;
          const alphaContext = alphaCanvas.getContext('2d', { willReadFrequently: true });
          alphaContext.filter = 'blur(0.8px)';
          alphaContext.drawImage(maskCanvas, 0, 0, width, height);
          alphaContext.filter = 'none';
          const maskPixels = alphaContext.getImageData(0, 0, width, height).data;
          alpha = new Uint8ClampedArray(width * height);
          for (let pixel = 0; pixel < alpha.length; pixel++) alpha[pixel] = maskPixels[pixel * 4];
        }

        let minX = width, minY = height, maxX = -1, maxY = -1, kept = 0;
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const pixel = y * width + x;
            const a = alpha[pixel];
            photo.data[pixel * 4 + 3] = Math.round(photo.data[pixel * 4 + 3] * a / 255);
            if (a > 32) {
              kept++;
              minX = Math.min(minX, x); minY = Math.min(minY, y);
              maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
            }
          }
        }
        const coverage = kept / (width * height);
        if (coverage < 0.004 || coverage > 0.985 || maxX < 0 || maxY < 0) {
          throw new Error('The image did not produce a usable cutout.');
        }
        photoContext.putImageData(photo, 0, 0);
        const padding = Math.max(8, Math.round(Math.min(width, height) * 0.025));
        minX = Math.max(0, minX - padding); minY = Math.max(0, minY - padding);
        maxX = Math.min(width - 1, maxX + padding); maxY = Math.min(height - 1, maxY + padding);
        const crop = document.createElement('canvas');
        crop.width = maxX - minX + 1;
        crop.height = maxY - minY + 1;
        crop.getContext('2d').drawImage(photoCanvas, minX, minY, crop.width, crop.height, 0, 0, crop.width, crop.height);
        const blob = await new Promise((resolve, reject) => crop.toBlob((result) => result ? resolve(result) : reject(new Error('Could not export transparent artwork.')), 'image/png'));
        const cutoutUrl = URL.createObjectURL(blob);
        cutoutUrls.set(originalUrl, cutoutUrl);
        if (currentDesignUrl === originalUrl) {
          usingOriginal = false;
          applyDesignTexture(cutoutUrl, originalUrl, true);
        }
      } catch (error) {
        console.warn('Automatic image preparation failed; using the original image.', error);
        if (currentDesignUrl === originalUrl) {
          document.getElementById('mockup-hint').textContent = 'Could not isolate the design cleanly · using original';
        }
      } finally {
        removalJobs.delete(originalUrl);
      }
    })();
    removalJobs.set(originalUrl, job);
    return job;
  }

  function loadDesign() {
    const activeUrls = new Set([...document.querySelectorAll('#reference-previews .preview-card img')].map((image) => image.src));
    for (const [originalUrl, cutoutUrl] of cutoutUrls) {
      if (!activeUrls.has(originalUrl)) {
        URL.revokeObjectURL(cutoutUrl);
        cutoutUrls.delete(originalUrl);
      }
    }
    const option = imageSelect.selectedOptions[0];
    if (!option || !option.value) {
      clearDecal();
      currentDesignUrl = null;
      document.getElementById('mockup-source-toggle').hidden = true;
      document.getElementById('mockup-hint').textContent = 'Upload a design to begin';
      return;
    }
    const image = document.querySelectorAll('#reference-previews .preview-card img')[Number(option.value)];
    if (!image) return;
    currentDesignUrl = image.src;
    usingOriginal = false;
    const source = cutoutUrls.get(currentDesignUrl) || currentDesignUrl;
    applyDesignTexture(source, currentDesignUrl);
    prepareCutout(currentDesignUrl);
  }

  imageSelect.addEventListener('change', loadDesign);
  imageSelect.addEventListener('planner:mockup-images-change', loadDesign);
  document.querySelectorAll('[data-model]').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('[data-model]').forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle('is-selected', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    if (button.dataset.model !== selectedModel) loadBody(button.dataset.model);
  }));

  document.getElementById('mockup-scale').addEventListener('input', (event) => {
    sizeValue = Number(event.target.value) / 100;
    document.getElementById('mockup-scale-value').textContent = Math.round(sizeValue * 100) + '%';
    rebuildDecal();
  });
  document.getElementById('mockup-rotate').addEventListener('input', (event) => {
    angleValue = Number(event.target.value);
    document.getElementById('mockup-rotate-value').textContent = angleValue + '°';
    rebuildDecal();
  });
  document.getElementById('mockup-reset').addEventListener('click', clearDecal);
  document.getElementById('mockup-source-toggle').addEventListener('click', () => {
    if (!currentDesignUrl || !cutoutUrls.has(currentDesignUrl)) return;
    usingOriginal = !usingOriginal;
    applyDesignTexture(usingOriginal ? currentDesignUrl : cutoutUrls.get(currentDesignUrl), currentDesignUrl, true);
  });

  canvas.addEventListener('pointerdown', (event) => { pointerStart = { x: event.clientX, y: event.clientY }; });
  canvas.addEventListener('pointerup', (event) => {
    if (!pointerStart) return;
    const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
    pointerStart = null;
    if (moved < 7) placeAt(event);
  });
  canvas.addEventListener('pointercancel', () => { pointerStart = null; });

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
  loadBody(selectedModel);
}
