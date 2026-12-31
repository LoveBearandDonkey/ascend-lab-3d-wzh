// Loaded only by index.html?exhibit. The lab supplies its own Three.js build and geometry.
(() => {
  const lab = window.AscendLab;
  const canvas = document.querySelector('canvas');
  const origin = window.origin;
  const send = (type, data = {}) => parent.postMessage(
    { source: 'ascend-viewer', type, ...data }, origin === 'null' ? '*' : origin
  );

  // Azimuth and elevation, in degrees. Aim at the component's most useful face.
  const angles = {
    '950DT': [-32, 36], '950PR': [32, 38], 'chipA2': [35, 32],
    'atlas': [33, 17], 'atlas-ub': [125, 18], 'atlas-cooling': [138, 22],
    'atlas-power': [32, 18], 'atlas-npu': [52, 31], 'atlas-cpu': [-50, 33],
    'flex-ub': [27, 22], 'flex-fans': [152, 17], 'flex-cooling': [30, 38],
    '850e-npu': [49, 29], '850e-fans': [153, 18], '850e-power': [145, 19],
    '850': [-40, 22], '650e': [145, 18], '850e-npuLower': [-47, 31],
    'a2-network': [157, 22], 'a2-power': [147, 21], 'a2-fans': [27, 18],
    ports: [26, 18], flexPorts: [-28, 21],
    core: [22, 42], die: [31, 38], host: [22, 42], silicon: [20, 44],
    engine: [23, 43], 'subsystem-cube': [30, 33], 'subsystem-vector': [37, 38]
  };

  function build(id) {
    const [family, part] = id.replace(/^chipA2/, 'A2').split('-');
    let model, detail, defaultAngle;
    if (family === 'cluster') {
      model = lab.cluster(id.slice(8));
      defaultAngle = [28, 19];
      model.root.traverse(mesh => {
        if (mesh.isMesh && !mesh.material.isMeshBasicMaterial) mesh.castShadow = mesh.receiveShadow = true;
      });
    } else if (family === 'bus') {
      model = lab.bus(part);
      detail = { labels: ['移除散热器', '装回散热器'], set: open => model.setCovers(!open) };
    } else if (['ports', 'flexPorts', 'core', 'die', 'host', 'engine', 'silicon'].includes(id)) {
      model = lab[id]();
    } else {
      const chip = ['950DT', '950PR', 'A2'].includes(family);
      model = chip ? lab.chip(family) : family === 'subsystem' ? lab.subsystem() : lab.server(family);
      model.setUplinks?.(true);
      if (part) {
        model.setIsolated?.(part);
        for (const item of model.parts) {
          item.object.visible = item.id === part;
          const repeated = item.blades || item.cards || item.drawers;
          repeated?.forEach((object, i) => { object.visible = i === 0; });
        }
        if (model.expose && (part === 'npu' || part === 'npuLower')) {
          const label = family === 'atlas' ? '冷板' : '散热器';
          detail = {
            labels: ['卸下' + label, '装回' + label],
            set: open => model.expose(open ? (family === 'atlas' ? 0 : part) : null)
          };
        }
      } else if (model.setExplosion) {
        detail = { labels: ['展开结构', '重新组装'], set: open => model.setExplosion(open ? 1 : 0) };
      }
      defaultAngle = chip ? [31, 32] : part ? [42, 30] : [39, 20];
    }
    return {
      root: model.root || model.object,
      angle: angles[id] || defaultAngle || [35, 34],
      shadow: !['950DT-lid', '950DT-memory', '950DT-compute', 'a2-storage'].includes(id),
      detail
    };
  }

  function createView() {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) return (type, id) => {
      if (type === 'show') send('unavailable', { id });
    };
    const renderer = new lab.WebGLRenderer({ canvas, context, alpha: true });
    const scene = new lab.Scene();
    const camera = new lab.PerspectiveCamera(22, 1, 0.01, 1000);
    const orbit = new lab.OrbitControls(camera, canvas);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.14;
    orbit.rotateSpeed = 0.72;
    orbit.autoRotateSpeed = 1.6;
    orbit.enablePan = true;
    const room = new lab.RoomEnvironment();
    const pmrem = new lab.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(room, 0.036).texture;
    scene.environmentIntensity = 0.57;
    pmrem.dispose();
    room.dispose();
    const key = new lab.DirectionalLight(0xfffaf4, 2.5);
    const rim = new lab.DirectionalLight(0xdff0ff, 2.02);
    rim.position.set(12, 15, -14);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.00013;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    const shadow = new lab.Mesh(new lab.PlaneGeometry(1, 1), new lab.MeshBasicMaterial({
      map: lab.shadowMap(), color: 0x26364b, transparent: true, depthWrite: false, opacity: 0.32
    }));
    shadow.rotation.x = -Math.PI / 2;
    const holder = new lab.Group();
    scene.add(key, rim, new lab.HemisphereLight(0xffffff, 0xa7b6c8, 0.32), shadow, holder);
    let active, size, frame, previous, expanded = false;
    const bounds = new lab.Box3();
    const center = new lab.Vector3();

    function invalidate() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function render(time) {
      frame = 0;
      if (!active || !innerWidth || !innerHeight) return;
      const elapsed = Math.min(0.06, (time - previous) / 1000 || 0);
      previous = time;
      orbit.update(elapsed);
      renderer.render(scene, camera);
      if (orbit.autoRotate) invalidate();
    }
    orbit.addEventListener('change', invalidate);
    orbit.addEventListener('start', () => { canvas.style.cursor = 'grabbing'; });
    orbit.addEventListener('end', () => { canvas.style.cursor = 'grab'; });

    // Hidden siblings and spare instances must not affect framing an isolated blade.
    function measure() {
      holder.position.set(0, 0, 0);
      holder.updateMatrixWorld(true);
      bounds.makeEmpty();
      holder.traverseVisible(mesh => {
        if (!mesh.isMesh || mesh.count === 0) return;
        const source = mesh.isInstancedMesh ? mesh : mesh.geometry;
        if (!source.boundingBox) source.computeBoundingBox();
        bounds.union(source.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
      });
      if (bounds.isEmpty()) throw new Error('Empty exhibit');
      bounds.getCenter(center);
      holder.position.copy(center).negate();
      size = bounds.getSize(new lab.Vector3());
      const span = Math.max(size.x, size.y, size.z);
      shadow.visible = active.shadow && !expanded;
      shadow.scale.set(size.x * 2.27, size.z * 2.27, 1);
      shadow.position.y = -size.y / 2 - span * 0.006;
      key.position.set(-1.7, 2.3, 1.6).multiplyScalar(span);
      Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.1, far: span * 6 });
      key.shadow.camera.updateProjectionMatrix();
      key.shadow.normalBias = span * 0.0008;
      renderer.shadowMap.needsUpdate = true;
      orbit.minDistance = span * 0.38;
      orbit.maxDistance = span * 14;
      camera.near = span * 0.002;
      camera.far = span * 20;
    }

    // Fit all eight corners in perspective, with room for the controls.
    function reset() {
      const [yaw, pitch] = active.angle.map(v => v * Math.PI / 180);
      const dir = new lab.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      const right = new lab.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const up = new lab.Vector3().crossVectors(dir, right);
      const tan = Math.tan(camera.fov * Math.PI / 360);
      const tx = tan * camera.aspect * 0.83, ty = tan * 0.79;
      let left = Infinity, bottom = Infinity, top = -Infinity, end = -Infinity;
      for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
        const p = new lab.Vector3(x * size.x, y * size.y, z * size.z);
        const depth = p.dot(dir);
        left = Math.min(left, p.dot(right) - tx * depth);
        end = Math.max(end, p.dot(right) + tx * depth);
        bottom = Math.min(bottom, p.dot(up) - ty * depth);
        top = Math.max(top, p.dot(up) + ty * depth);
      }
      const distance = Math.max((end - left) / (2 * tx), (top - bottom) / (2 * ty));
      orbit.enableDamping = false;
      orbit.update(0);
      orbit.enableDamping = true;
      orbit.target.copy(right).multiplyScalar((end + left) / 2).addScaledVector(up, (top + bottom) / 2);
      camera.position.copy(orbit.target).addScaledVector(dir, distance);
      camera.updateProjectionMatrix();
      orbit.update(0);
      invalidate();
    }

    function resize() {
      if (!innerWidth || !innerHeight) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      if (active) reset();
    }
    window.addEventListener('resize', resize);
    resize();

    function release() {
      orbit.autoRotate = false;
      if (!active) return;
      holder.remove(active.root);
      const resources = new Set();
      active.root.traverse(mesh => {
        if (mesh.isInstancedMesh) resources.add(mesh);
        if (mesh.geometry) resources.add(mesh.geometry);
        if (mesh.material) {
          resources.add(mesh.material);
          const map = mesh.material.map;
          if (map && !map.userData.shared) resources.add(map);
        }
      });
      resources.forEach(resource => resource.dispose());
      active = null;
    }

    return (type, id) => {
      if (type === 'hide') return release();
      if (type === 'show') {
        release();
        active = build(id);
        expanded = false;
        holder.add(active.root);
        measure();
        reset();
        renderer.render(scene, camera);
        send('shown', { id, detail: active.detail?.labels });
        return;
      }
      if (!active) return;
      if (type === 'detail' && active.detail) {
        expanded = !expanded;
        active.detail.set(expanded);
        measure();
        reset();
      }
      if (type === 'reset') reset();
      if (type === 'spin') orbit.autoRotate = !orbit.autoRotate;
      if (type === 'in' || type === 'out') {
        camera.position.sub(orbit.target).multiplyScalar(type === 'in' ? 0.8 : 1.25).add(orbit.target);
      }
      invalidate();
    };
  }

  let view;
  window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== origin || event.data?.source !== 'ascend-gallery') return;
    const { type, id } = event.data;
    try {
      if (type === 'show' && !view) view = createView();
      view?.(type, id);
    } catch (error) {
      console.error(error);
      send('unavailable', { id });
    }
  });
  window.addEventListener('keydown', event => {
    if (['Escape', 'ArrowLeft', 'ArrowRight', 'r', 'R'].includes(event.key)) {
      event.preventDefault();
      send('key', { key: event.key });
    }
  });
  canvas.addEventListener('webglcontextlost', () => send('unavailable'));
  send('ready');
})();
