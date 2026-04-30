let renderer;
let scene;
let camera;
let sceneRoot;
let animationFrame;
let sceneObjects = [];
let interactables = [];
let annotationAnchors = [];
let hoveredObject = null;
let selectedObject = null;
let elapsed = 0;
let selectedMarker;
let hoverMarker;
const focusVector = new THREE.Vector3();

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const labelVector = new THREE.Vector3();

function initThree() {
  const canvas = document.getElementById("three-canvas");

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x071018, 1);
  renderer.outputEncoding = THREE.sRGBEncoding;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x071018, 0.05);

  camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
  camera.position.set(0, 2.3, 6.2);
  camera.lookAt(0, 0.5, 0);

  sceneRoot = new THREE.Group();
  scene.add(sceneRoot);

  const ambient = new THREE.HemisphereLight(0xb8efff, 0x0d1520, 1.1);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0x8fe7ff, 1.8);
  keyLight.position.set(6, 8, 5);
  scene.add(keyLight);

  const warmLight = new THREE.DirectionalLight(0xffb066, 0.9);
  warmLight.position.set(-4, 3, -6);
  scene.add(warmLight);

  const grid = new THREE.GridHelper(20, 36, 0x274454, 0x132533);
  grid.position.y = -1.3;
  scene.add(grid);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 5.2, 0.08, 64),
    new THREE.MeshPhongMaterial({
      color: 0x0b1822,
      transparent: true,
      opacity: 0.78,
      shininess: 40
    })
  );
  floor.position.y = -1.34;
  scene.add(floor);

  selectedMarker = createFocusMarker(0xffb366, 0.95);
  hoverMarker = createFocusMarker(0x91d7ff, 0.65);
  scene.add(selectedMarker);
  scene.add(hoverMarker);

  resizeRenderer();
  window.addEventListener("resize", resizeRenderer);
  canvas.addEventListener("mousemove", onCanvasMove);
  canvas.addEventListener("click", onCanvasClick);

  buildScene(STEPS[0], 0);
  animate();
}

function resizeRenderer() {
  const canvas = document.getElementById("three-canvas");
  const viewport = canvas.parentElement;
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  updateSceneLabels();
}

function animate() {
  animationFrame = requestAnimationFrame(animate);
  elapsed += 0.01;

  sceneObjects.forEach((object, index) => {
    if (object.userData.spin) object.rotation.y += object.userData.spinSpeed || 0.004;
    if (object.userData.float) object.position.y = object.userData.baseY + Math.sin(elapsed + index * 0.4) * (object.userData.floatAmp || 0.05);
    if (object.userData.pulse && object.material && object.material.opacity !== undefined) {
      object.material.opacity = object.userData.baseOpacity + Math.sin(elapsed * 2 + index) * object.userData.pulseAmp;
    }

    if (object.userData.baseScale) {
      let scaleFactor = 1;
      if (object === selectedObject) scaleFactor = 1.14;
      else if (object === hoveredObject) scaleFactor = 1.08;
      object.scale.lerp(object.userData.baseScale.clone().multiplyScalar(scaleFactor), 0.14);
    }

    if (object.material && object.material.emissive) {
      if (object === selectedObject) object.material.emissive.setHex(0x226677);
      else if (object === hoveredObject) object.material.emissive.setHex(0x16394e);
      else object.material.emissive.setHex(0x000000);
    }
  });

  camera.position.x = Math.sin(elapsed * 0.18) * 0.85;
  camera.position.y = 2.15 + Math.sin(elapsed * 0.12) * 0.25;
  camera.lookAt(0, 0.45, 0);

  updateFocusMarkers();
  updateSceneLabels();
  renderer.render(scene, camera);
}

function clearScene() {
  while (sceneRoot.children.length) {
    sceneRoot.remove(sceneRoot.children[0]);
  }

  sceneObjects = [];
  interactables = [];
  annotationAnchors = [];
  hoveredObject = null;
  selectedObject = null;
  document.getElementById("viewport-labels").innerHTML = "";
}

function buildScene(stepOrType, phase = 0) {
  clearScene();

  const step = typeof stepOrType === "string"
    ? STEPS.find((item) => item.sceneType === stepOrType) || STEPS[0]
    : stepOrType;

  const builders = {
    wafer: buildWaferScene,
    oxide: buildOxideScene,
    resist: buildResistScene,
    litho: buildLithoScene,
    etch: buildEtchScene,
    inspect: buildInspectScene,
    package: buildPackageScene
  };

  addRoomFrame();
  builders[step.sceneType](step, phase);
  assignLabelLanes();
  updateSceneLabels();
}

function addRoomFrame() {
  const chamber = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.4, 3.8, 48, 1, true),
    new THREE.MeshPhongMaterial({
      color: 0x123040,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide
    })
  );
  chamber.position.y = 0.45;
  addObj(chamber, { baseY: 0.45 });

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.04, 10, 80),
    new THREE.MeshBasicMaterial({ color: 0x1d5166, transparent: true, opacity: 0.35 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.4;
  addObj(ring, { baseY: -0.4, spin: true, spinSpeed: 0.002 });
}

function addObj(object, options = {}) {
  object.userData = {
    ...object.userData,
    ...options,
    baseY: options.baseY ?? object.position.y,
    baseOpacity: object.material && object.material.opacity !== undefined ? object.material.opacity : 1,
    pulseAmp: options.pulseAmp ?? 0.16,
    baseScale: object.scale.clone()
  };

  sceneRoot.add(object);
  sceneObjects.push(object);

  if (options.interactive) {
    interactables.push(object);
  }

  if (options.label && options.title && options.description && options.why) {
    registerSceneLabel(object, options);
  }

  return object;
}

function registerSceneLabel(object, options) {
  const labelsContainer = document.getElementById("viewport-labels");
  const label = document.createElement("div");
  label.className = "scene-label";
  label.tabIndex = 0;
  label.setAttribute("role", "button");
  label.setAttribute("aria-label", `${options.title} ${options.label}`);
  label.innerHTML = `
    <span class="scene-label-title">${options.title}</span>
    <span class="scene-label-sub">${options.label}</span>
  `;

  label.addEventListener("mouseenter", () => setHoveredObject(object));
  label.addEventListener("mouseleave", () => setHoveredObject(null));
  label.addEventListener("focus", () => setHoveredObject(object));
  label.addEventListener("blur", () => setHoveredObject(null));
  label.addEventListener("click", (event) => {
    event.stopPropagation();
    selectSceneObject(object);
  });
  label.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectSceneObject(object);
    }
  });

  labelsContainer.appendChild(label);

  annotationAnchors.push({
    object,
    element: label,
    offset: options.labelOffset || new THREE.Vector3(0, 0.32, 0),
    laneSide: null,
    laneOrder: 0
  });
}

function assignLabelLanes() {
  if (!annotationAnchors.length || !renderer) return;

  const rect = renderer.domElement.getBoundingClientRect();
  const laneData = annotationAnchors.map((anchor, index) => {
    anchor.object.getWorldPosition(labelVector);
    labelVector.add(anchor.offset);
    labelVector.project(camera);

    return {
      anchor,
      index,
      projectedX: ((labelVector.x + 1) / 2) * rect.width,
      projectedY: ((-labelVector.y + 1) / 2) * rect.height
    };
  });

  laneData.forEach((item, index) => {
    if (Math.abs(item.projectedX - rect.width / 2) < rect.width * 0.12) {
      item.side = index % 2 === 0 ? "left" : "right";
    } else {
      item.side = item.projectedX < rect.width / 2 ? "left" : "right";
    }
  });

  ["left", "right"].forEach((side) => {
    laneData
      .filter((item) => item.side === side)
      .sort((a, b) => a.projectedY - b.projectedY)
      .forEach((item, order) => {
        item.anchor.laneSide = side;
        item.anchor.laneOrder = order;
      });
  });
}

function updateSceneLabels() {
  if (!renderer) return;

  const rect = renderer.domElement.getBoundingClientRect();
  const leftAnchors = annotationAnchors.filter((anchor) => anchor.laneSide === "left");
  const rightAnchors = annotationAnchors.filter((anchor) => anchor.laneSide === "right");

  annotationAnchors.forEach((anchor) => {
    anchor.object.getWorldPosition(labelVector);
    labelVector.add(anchor.offset);
    labelVector.project(camera);

    const visible = labelVector.z > -1 && labelVector.z < 1;
    if (!visible) {
      anchor.element.style.opacity = "0";
      return;
    }

    const width = anchor.element.offsetWidth || 170;
    const height = anchor.element.offsetHeight || 52;
    const side = anchor.laneSide || "right";
    const laneAnchors = side === "left" ? leftAnchors : rightAnchors;
    const laneCount = Math.max(1, laneAnchors.length);
    const slot = Math.min(anchor.laneOrder, laneCount - 1);
    const { x, y } = getStableLanePosition(rect, side, slot, laneCount, width, height);

    anchor.element.style.opacity = "1";
    anchor.element.style.left = `${x}px`;
    anchor.element.style.top = `${y}px`;
    anchor.element.style.transform = "translate(-50%, -50%)";
    anchor.element.classList.toggle("active", anchor.object === selectedObject || anchor.object === hoveredObject);
  });
}

function getStableLanePosition(rect, side, slot, laneCount, width, height) {
  const topBoundary = 108;
  const bottomBoundary = rect.height - 132;
  const halfHeight = height / 2;
  const usableHeight = Math.max(1, bottomBoundary - topBoundary);
  const step = usableHeight / (laneCount + 1);
  const y = Math.max(
    topBoundary + halfHeight,
    Math.min(topBoundary + step * (slot + 1), bottomBoundary - halfHeight)
  );
  const x = side === "left"
    ? 26 + width / 2
    : rect.width - 26 - width / 2;

  return { x, y };
}

function onCanvasMove(event) {
  const target = getIntersectedObject(event);
  setHoveredObject(target);
  document.getElementById("three-canvas").style.cursor = target ? "pointer" : "default";
}

function onCanvasClick(event) {
  const target = getIntersectedObject(event);
  if (!target) return;

  selectSceneObject(target);
}

function setHoveredObject(object) {
  hoveredObject = object;
}

function selectSceneObject(object) {
  selectedObject = object;
  hoveredObject = object;

  if (window.handleHotspotSelection) {
    window.handleHotspotSelection({
      title: object.userData.title,
      description: object.userData.description,
      why: object.userData.why
    });
  }
}

function getIntersectedObject(event) {
  const canvas = document.getElementById("three-canvas");
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactables, false);
  return hits.length ? hits[0].object : null;
}

function createFocusMarker(color, opacity) {
  const group = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.03, 10, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
  );
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.62, 10),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * 0.65 })
  );
  beam.position.y = 0.31;
  group.add(beam);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
  );
  cap.position.y = 0.62;
  group.add(cap);

  group.visible = false;
  return group;
}

function updateFocusMarkers() {
  updateFocusMarker(selectedMarker, selectedObject, 1);

  const hoverTarget = hoveredObject && hoveredObject !== selectedObject ? hoveredObject : null;
  updateFocusMarker(hoverMarker, hoverTarget, 0.86);
}

function updateFocusMarker(marker, object, scaleMultiplier) {
  if (!marker) return;

  if (!object) {
    marker.visible = false;
    return;
  }

  object.getWorldPosition(focusVector);
  marker.position.set(focusVector.x, focusVector.y + 0.08, focusVector.z);
  marker.scale.setScalar(scaleMultiplier);
  marker.visible = true;
  marker.rotation.y += 0.01;
}

function buildWaferScene(step, phase) {
  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.1, 72),
    new THREE.MeshPhongMaterial({ color: 0x8ca2b5, shininess: 180, specular: 0xa8dfff })
  );
  addObj(wafer, {
    spin: true,
    spinSpeed: 0.003,
    float: true,
    floatAmp: 0.04,
    interactive: true,
    label: "Material",
    title: "Wafer Surface",
    description: "This polished silicon wafer is the base layer for every device built in this run.",
    why: "A smooth, defect-free wafer gives every later process step a stable starting surface."
  });

  const notch = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.1),
    new THREE.MeshPhongMaterial({ color: 0x355264, shininess: 80 })
  );
  notch.position.set(0, 0.02, 1.46);
  addObj(notch, {
    interactive: true,
    label: "Alignment",
    title: "Orientation Notch",
    description: "The wafer notch marks orientation so tools can align and track the substrate consistently.",
    why: "Repeatable orientation matters for metrology, handling, and matching layers through the fab."
  });

  const particleCount = phase === 0 ? 14 : phase === 1 ? 6 : 2;
  for (let index = 0; index < particleCount; index += 1) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(index === 0 ? 0.06 : 0.025, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8450, transparent: true, opacity: 0.7 })
    );
    const angle = (index / particleCount) * Math.PI * 2;
    const radius = 0.4 + (index % 4) * 0.22;
    particle.position.set(Math.cos(angle) * radius, 0.08, Math.sin(angle) * radius);
    addObj(particle, {
      float: true,
      floatAmp: 0.03,
      interactive: index === 0,
      label: index === 0 ? "Defect Risk" : undefined,
      title: index === 0 ? "Particle Cluster" : undefined,
      description: index === 0 ? "Particles on the surface can print defects or scratch later films if the wafer is not cleaned and polished." : undefined,
      why: index === 0 ? "Even tiny contamination can kill die yield when feature sizes are extremely small." : undefined
    });
  }

  if (phase >= 1) {
    const cmpHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.6, 0.18, 40),
      new THREE.MeshPhongMaterial({ color: 0x7bbfd8, shininess: 120 })
    );
    cmpHead.position.set(0, 1.0, 0);
    addObj(cmpHead, {
      float: true,
      floatAmp: 0.02,
      interactive: true,
      label: "Tool",
      title: "CMP Head",
      description: "The CMP head presses the wafer against a polishing pad to improve planarity and remove surface damage.",
      why: "Planarity is critical because later lithography depends on focus staying uniform across the wafer."
    });
  }

  if (phase >= 2) {
    const gauge = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.03, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0x99f0c8, transparent: true, opacity: 0.9 })
    );
    gauge.rotation.x = Math.PI / 2;
    gauge.position.y = 0.18;
    addObj(gauge, {
      spin: true,
      spinSpeed: 0.01,
      interactive: true,
      label: "Metrology",
      title: "Flatness Gauge",
      description: "This metrology ring represents the thickness and flatness checks used to release the wafer to the next module.",
      why: "Front-end processes need the wafer to stay inside strict flatness limits before films and patterns are added."
    });
  }
}

function buildOxideScene(step, phase) {
  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.1, 72),
    new THREE.MeshPhongMaterial({ color: 0x536676, shininess: 120 })
  );
  addObj(wafer, { float: true, floatAmp: 0.04 });

  const oxideHeight = phase === 0 ? 0.05 : phase === 1 ? 0.08 : 0.1;
  const oxide = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.56, oxideHeight, 72),
    new THREE.MeshPhongMaterial({ color: 0xf4b16e, transparent: true, opacity: 0.58, shininess: 140 })
  );
  oxide.position.y = 0.08;
  addObj(oxide, {
    float: true,
    floatAmp: 0.03,
    interactive: true,
    label: "Film",
    title: "Oxide Layer",
    description: "This thin silicon dioxide layer grows directly from the wafer surface during thermal oxidation.",
    why: "Oxide thickness and quality change electrical behavior, insulation, and later process windows."
  });

  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 0.45, 40, 1, true),
    new THREE.MeshPhongMaterial({ color: 0x9c5d24, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  tube.rotation.x = Math.PI / 2;
  tube.position.y = 0.6;
  addObj(tube, {
    interactive: true,
    label: "Equipment",
    title: "Furnace Tube",
    description: "The oxidation furnace provides a clean, controlled hot zone for growing the oxide film.",
    why: "Temperature and ambient chemistry must stay stable to keep thickness and film quality in spec."
  });

  if (phase >= 1) {
    const heatZone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 1.9, 1.2, 40, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff9342, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    heatZone.position.y = 0.65;
    addObj(heatZone, {
      pulse: true,
      pulseAmp: 0.08,
      interactive: true,
      label: "Thermal Zone",
      title: "Growth Region",
      description: "This region represents the controlled hot zone where oxygen reacts with the silicon surface.",
      why: "Thermal uniformity and clean gas flow determine whether the oxide is even across the entire lot."
    });
  }

  if (phase >= 2) {
    const gauge = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.03, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0x8deacc, transparent: true, opacity: 0.88 })
    );
    gauge.rotation.x = Math.PI / 2;
    gauge.position.y = 0.32;
    addObj(gauge, {
      interactive: true,
      spin: true,
      spinSpeed: 0.008,
      label: "Metrology",
      title: "Thickness Check",
      description: "Ellipsometry or reflectometry verifies the finished oxide thickness before the lot is released.",
      why: "A few nanometers of oxide error can shift device performance and upset the next process step."
    });
  }
}

function buildResistScene(step, phase) {
  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.1, 72),
    new THREE.MeshPhongMaterial({ color: 0x4f6476, shininess: 120 })
  );
  addObj(wafer, { float: true, floatAmp: 0.04 });

  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.06, 1.3, 20),
    new THREE.MeshPhongMaterial({ color: 0xaec6d5, shininess: 120 })
  );
  nozzle.position.set(0, 1.3, 0);
  addObj(nozzle, {
    interactive: true,
    label: "Tool",
    title: "Resist Nozzle",
    description: "The dispense nozzle drops a controlled volume of photoresist onto the wafer center.",
    why: "Starting volume and dispense placement influence coating uniformity before the spin cycle spreads the film."
  });

  const filmRadius = phase === 0 ? 0.38 : phase === 1 ? 1.45 : 1.55;
  const film = new THREE.Mesh(
    new THREE.CylinderGeometry(filmRadius, filmRadius, 0.05, 72),
    new THREE.MeshPhongMaterial({ color: 0xb36f5a, transparent: true, opacity: 0.72, shininess: 100 })
  );
  film.position.y = 0.08;
  addObj(film, {
    float: true,
    floatAmp: 0.02,
    interactive: true,
    label: "Material",
    title: "Resist Film",
    description: "This is the light-sensitive polymer layer that will be patterned in lithography.",
    why: "A uniform film is essential so every die field receives the same imaging conditions."
  });

  if (phase >= 1) {
    for (let index = 0; index < 6; index += 1) {
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.22, 6),
        new THREE.MeshBasicMaterial({ color: 0x91d7ff, transparent: true, opacity: 0.45 })
      );
      const angle = (index / 6) * Math.PI * 2;
      arrow.position.set(Math.cos(angle) * 2.0, 0.32, Math.sin(angle) * 2.0);
      arrow.rotation.z = -angle + Math.PI / 2;
      addObj(arrow, { spin: true, spinSpeed: 0.015 });
    }

    const spinRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.03, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0x91d7ff, transparent: true, opacity: 0.65 })
    );
    spinRing.rotation.x = Math.PI / 2;
    spinRing.position.y = 0.14;
    addObj(spinRing, {
      interactive: true,
      label: "Motion",
      title: "Spin Path",
      description: "The spin path shows the centrifugal spreading that thins the resist into a repeatable coating.",
      why: "Spin speed and resist viscosity are key controls for final thickness and edge uniformity."
    });
  }

  if (phase >= 2) {
    const bakePlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 1.9, 0.16, 48),
      new THREE.MeshPhongMaterial({ color: 0x8e4f2f, shininess: 80 })
    );
    bakePlate.position.y = -0.2;
    addObj(bakePlate, {
      interactive: true,
      label: "Thermal Step",
      title: "Soft-Bake Plate",
      description: "The hot plate removes solvent from the resist and prepares it for stable exposure.",
      why: "Soft bake improves film stability and prevents imaging defects caused by excess solvent."
    });
  }
}

function buildLithoScene(step, phase) {
  const waferStage = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.22, 3.2),
    new THREE.MeshPhongMaterial({ color: 0x243846, shininess: 80 })
  );
  waferStage.position.y = -0.08;
  addObj(waferStage, { float: true, floatAmp: 0.02 });

  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.08, 72),
    new THREE.MeshPhongMaterial({ color: 0x71889f, shininess: 160 })
  );
  wafer.position.y = 0.08;
  addObj(wafer, {
    float: true,
    floatAmp: 0.03,
    interactive: true,
    label: "Wafer Stage",
    title: "Exposure Field",
    description: "This wafer field is the target surface where the circuit image is projected into the resist.",
    why: "Accurate field placement determines whether later layers connect properly across the whole die."
  });

  const mask = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.08, 2.8),
    new THREE.MeshPhongMaterial({ color: 0x162430, transparent: true, opacity: 0.82 })
  );
  mask.position.y = 2.35;
  addObj(mask, {
    float: true,
    floatAmp: 0.02,
    interactive: true,
    label: "Pattern Source",
    title: "Photomask",
    description: "The photomask carries the circuit pattern that the scanner projects onto the resist.",
    why: "Any mask or alignment error directly shows up in the printed feature pattern."
  });

  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhongMaterial({ color: 0x8cc6e4, transparent: true, opacity: 0.45, shininess: 200 })
  );
  lens.position.y = 1.3;
  addObj(lens, {
    float: true,
    floatAmp: 0.02,
    interactive: true,
    label: "Optics",
    title: "Projection Lens",
    description: "The lens reduces and focuses the mask image onto the wafer with nanometer precision.",
    why: "Optics, focus, and numerical aperture set the limits for how small the printed pattern can be."
  });

  if (phase >= 1) {
    for (let index = 0; index < 16; index += 1) {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 2.1, 6),
        new THREE.MeshBasicMaterial({ color: 0x85e8ff, transparent: true, opacity: 0.28 })
      );
      const x = -1 + (index % 4) * 0.65;
      const z = -1 + Math.floor(index / 4) * 0.65;
      beam.position.set(x, 1.15, z);
      addObj(beam, { pulse: true, pulseAmp: 0.08 });
    }
  }

  if (phase >= 2) {
    const cdRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.025, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0x98f0bf, transparent: true, opacity: 0.92 })
    );
    cdRing.rotation.x = Math.PI / 2;
    cdRing.position.y = 0.22;
    addObj(cdRing, {
      interactive: true,
      label: "Metrology",
      title: "CD Check Zone",
      description: "Critical-dimension metrology checks that the printed line width matches the target after exposure.",
      why: "If the printed feature size drifts, the next etch step will transfer the wrong geometry into the wafer."
    });
  }
}

function buildEtchScene(step, phase) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.16, 72),
    new THREE.MeshPhongMaterial({ color: 0x4d6574, shininess: 100 })
  );
  base.position.y = -0.02;
  addObj(base, { float: true, floatAmp: 0.03 });

  const oxide = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.56, 0.06, 72),
    new THREE.MeshPhongMaterial({ color: 0xf3af72, transparent: true, opacity: 0.5 })
  );
  oxide.position.y = 0.1;
  addObj(oxide, { float: true, floatAmp: 0.03 });

  const resist = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.56, 0.06, 72),
    new THREE.MeshPhongMaterial({ color: 0x8d4d39, transparent: true, opacity: 0.75 })
  );
  resist.position.y = 0.18;
  addObj(resist, {
    float: true,
    floatAmp: 0.03,
    interactive: true,
    label: "Mask",
    title: "Resist Mask",
    description: "The patterned resist protects selected regions while the exposed material underneath is etched away.",
    why: "The resist image is the template the etch process transfers into the underlying layer."
  });

  const chamber = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.35, 3.0, 48, 1, true),
    new THREE.MeshPhongMaterial({ color: 0x17303f, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  chamber.position.y = 0.45;
  addObj(chamber, {
    interactive: true,
    label: "Equipment",
    title: "Etch Chamber",
    description: "The chamber contains the plasma chemistry and pressure conditions used to etch the patterned layer.",
    why: "Pressure, gas mix, and ion energy decide how directional and selective the etch will be."
  });

  if (phase >= 1) {
    const plasma = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 1.2, 40, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x6ddcff, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    plasma.position.y = 0.82;
    addObj(plasma, {
      pulse: true,
      pulseAmp: 0.08,
      interactive: true,
      label: "Reaction Zone",
      title: "Plasma Region",
      description: "Ionized gases in this region drive the directional etch into the exposed openings.",
      why: "Directional plasma keeps sidewalls vertical instead of letting the pattern widen under the mask."
    });
  }

  if (phase >= 2) {
    for (let index = -2; index <= 2; index += 1) {
      const trench = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.18, 2.1),
        new THREE.MeshPhongMaterial({ color: 0x091117, shininess: 10 })
      );
      trench.position.set(index * 0.48, 0.16, 0);
      addObj(trench, {
        interactive: index === 0,
        label: index === 0 ? "Profile" : undefined,
        title: index === 0 ? "Etched Trench" : undefined,
        description: index === 0 ? "This trench represents the transferred pattern after the plasma etch cuts through the exposed material." : undefined,
        why: index === 0 ? "Engineers inspect trench depth and sidewall profile to confirm the etch stayed inside the process window." : undefined
      });
    }
  }
}

function buildInspectScene(step, phase) {
  const wafer = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 0.1, 72),
    new THREE.MeshPhongMaterial({ color: 0x6b8196, shininess: 160 })
  );
  addObj(wafer, { float: true, floatAmp: 0.03 });

  for (let row = -3; row <= 3; row += 1) {
    for (let column = -3; column <= 3; column += 1) {
      if (row * row + column * column > 10) continue;

      const die = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.025, 0.34),
        new THREE.MeshPhongMaterial({
          color: row === 1 && column === -1 ? 0x733331 : 0x204654,
          shininess: 70
        })
      );
      die.position.set(row * 0.4, 0.08, column * 0.4);
      addObj(die, {
        interactive: row === 0 && column === 0,
        label: row === 0 && column === 0 ? "Die" : undefined,
        title: row === 0 && column === 0 ? "Known-Good Die" : undefined,
        description: row === 0 && column === 0 ? "Each square is an individual die candidate on the wafer. Good die move on to packaging." : undefined,
        why: row === 0 && column === 0 ? "Inspection decides which die are safe to keep and which ones must be screened out." : undefined
      });
    }
  }

  const semBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.12, 2.5, 12),
    new THREE.MeshBasicMaterial({ color: 0x8ee9ff, transparent: true, opacity: 0.18 })
  );
  semBeam.position.y = 1.4;
  addObj(semBeam, {
    pulse: true,
    pulseAmp: 0.08,
    interactive: true,
    label: "Metrology",
    title: "CD-SEM Beam",
    description: "The SEM beam scans local structures to inspect critical dimensions and defect details below optical resolution.",
    why: "When features are tiny, SEM review confirms whether the lot is still centered in the process window."
  });

  if (phase >= 1) {
    const defectMarker = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.02, 10, 60),
      new THREE.MeshBasicMaterial({ color: 0xff8553, transparent: true, opacity: 0.85 })
    );
    defectMarker.rotation.x = Math.PI / 2;
    defectMarker.position.set(0.42, 0.12, -0.42);
    addObj(defectMarker, {
      spin: true,
      spinSpeed: 0.02,
      interactive: true,
      label: "Defect",
      title: "Defect Marker",
      description: "This marker highlights a candidate defect location that needs review and classification.",
      why: "The defect type and its location help engineers decide whether the issue is random, repeatable, or tool-induced."
    });
  }

  if (phase >= 2) {
    const yieldPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.2),
      new THREE.MeshBasicMaterial({ color: 0x4dd7a0, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    yieldPlane.rotation.x = -Math.PI / 2;
    yieldPlane.position.y = 0.24;
    addObj(yieldPlane, {
      interactive: true,
      label: "Analytics",
      title: "Yield Map",
      description: "The yield map aggregates pass and fail locations to reveal spatial signatures across the wafer.",
      why: "Spatial clusters often point to a specific tool issue or edge-effect mechanism instead of random noise."
    });
  }
}

function buildPackageScene(step, phase) {
  const substrate = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.12, 2.9),
    new THREE.MeshPhongMaterial({ color: 0x31452a, shininess: 90 })
  );
  substrate.position.y = -0.06;
  addObj(substrate, {
    interactive: true,
    label: "Base",
    title: "Package Substrate",
    description: "The package substrate routes power and signals between the die and the rest of the system.",
    why: "A good package must support electrical performance, thermal flow, and long-term mechanical reliability."
  });

  if (phase === 0) {
    const looseDie = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.12, 0.95),
      new THREE.MeshPhongMaterial({ color: 0x5d7791, shininess: 160 })
    );
    looseDie.position.set(-0.85, 0.18, 0);
    addObj(looseDie, {
      interactive: true,
      label: "Singulated Die",
      title: "Separated Die",
      description: "This die has been diced from the wafer and is waiting for assembly into the package.",
      why: "Only known-good die should continue because assembly and final test happen late and cost more."
    });
  }

  if (phase >= 1) {
    const die = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.12, 1.1),
      new THREE.MeshPhongMaterial({ color: 0x5d7791, shininess: 160 })
    );
    die.position.y = 0.12;
    addObj(die, {
      interactive: true,
      label: "Active Device",
      title: "Mounted Die",
      description: "The die is attached to the substrate and ready for final interconnect and test.",
      why: "Die attach quality and mechanical stress control influence long-term package reliability."
    });

    for (let row = -3; row <= 3; row += 1) {
      for (let column = -3; column <= 3; column += 1) {
        const bump = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 10, 10),
          new THREE.MeshPhongMaterial({ color: 0xd4b15a, shininess: 220 })
        );
        bump.position.set(row * 0.14, 0.04, column * 0.14);
        addObj(bump, {
          interactive: row === 0 && column === 0,
          label: row === 0 && column === 0 ? "Interconnect" : undefined,
          title: row === 0 && column === 0 ? "Solder Bump Array" : undefined,
          description: row === 0 && column === 0 ? "The solder bump array forms the electrical and mechanical connection between the die and substrate." : undefined,
          why: row === 0 && column === 0 ? "Fine-pitch bumps improve performance but need stress relief and solid process control." : undefined
        });
      }
    }
  }

  if (phase >= 2) {
    for (let index = -1; index <= 1; index += 1) {
      const probe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.4, 12),
        new THREE.MeshPhongMaterial({ color: 0x9be1f4, shininess: 160 })
      );
      probe.position.set(index * 0.42, 1.0, 1.2);
      probe.rotation.x = 0.4;
      addObj(probe, {
        interactive: index === 0,
        label: index === 0 ? "Electrical Test" : undefined,
        title: index === 0 ? "Final Test Probe" : undefined,
        description: index === 0 ? "The final test setup validates that the assembled device meets functional and reliability requirements." : undefined,
        why: index === 0 ? "Late-stage failures are expensive, so final test screens out escapes before shipment." : undefined
      });
    }
  }
}
