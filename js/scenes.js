// Three.js scene building functions
let renderer, scene, camera, animFrame;
let sceneObjects = [];
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let interactables = [];

function initThree() {
    const canvas = document.getElementById('three-canvas');
    const vp = canvas.parentElement;

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x040a0f, 1);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040a0f, 0.05);

    camera = new THREE.PerspectiveCamera(50, 1, 0.01, 100);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0, 0);

    const ambLight = new THREE.AmbientLight(0x111122, 1);
    scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0x00e5ff, 2);
    dirLight.position.set(5, 10, 5);
    scene.add(dirLight);

    const dirLight2 = new THREE.DirectionalLight(0x7c3aed, 1);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    const gridHelper = new THREE.GridHelper(20, 40, 0x112233, 0x0a1a2a);
    scene.add(gridHelper);

    resizeRenderer();
    window.addEventListener('resize', resizeRenderer);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('mousemove', onCanvasMove);

    buildScene(STEPS[0].sceneType);
    animate();
}

function resizeRenderer() {
    const canvas = document.getElementById('three-canvas');
    const vp = canvas.parentElement;
    const w = vp.clientWidth, h = vp.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
}

let t = 0;
function animate() {
    animFrame = requestAnimationFrame(animate);
    t += 0.012;
    sceneObjects.forEach((obj, i) => {
        if (obj.userData.spin) obj.rotation.y += obj.userData.spinSpeed || 0.005;
        if (obj.userData.float) obj.position.y = obj.userData.baseY + Math.sin(t + i * 0.5) * 0.08;
        if (obj.userData.pulse && obj.material) {
            obj.material.opacity = 0.4 + Math.sin(t * 2 + i) * 0.2;
        }
    });

    camera.position.x = Math.sin(t * 0.15) * 0.8;
    camera.position.y = 2 + Math.sin(t * 0.1) * 0.3;
    camera.lookAt(0, 0.3, 0);

    renderer.render(scene, camera);
}

function clearScene() {
    sceneObjects.forEach(obj => scene.remove(obj));
    sceneObjects = [];
    interactables = [];
}

function buildScene(type) {
    clearScene();

    const scenes = {
        wafer: buildWaferScene,
        oxide: buildOxideScene,
        resist: buildResistScene,
        litho: buildLithoScene,
        etch: buildEtchScene,
        inspect: buildInspectScene,
        package: buildPackageScene
    };

    if (scenes[type]) scenes[type]();
}

function addObj(obj, opts = {}) {
    Object.assign(obj.userData, opts);
    scene.add(obj);
    sceneObjects.push(obj);
    if (opts.interactive) interactables.push(obj);
    return obj;
}

function buildWaferScene() {
    const waferGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.05, 64);
    const waferMat = new THREE.MeshPhongMaterial({ color: 0x8899cc, shininess: 200, specular: 0x4466cc });
    const wafer = new THREE.Mesh(waferGeo, waferMat);
    addObj(wafer, { spin: true, spinSpeed: 0.003, float: true, baseY: 0, interactive: true, info: "This is the silicon wafer, sliced from a pure crystal ingot." });

    const notchGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const notchMat = new THREE.MeshPhongMaterial({ color: 0x334466 });
    const notch = new THREE.Mesh(notchGeo, notchMat);
    notch.position.set(0, 0.04, 1.5);
    wafer.add(notch);

    for (let i = 0; i < 8; i++) {
        const geo = new THREE.PlaneGeometry(3, 0.002);
        const mat = new THREE.MeshBasicMaterial({ color: 0x334499, transparent: true, opacity: 0.4 });
        const line = new THREE.Mesh(geo, mat);
        line.rotation.x = -Math.PI / 2;
        line.rotation.z = (i / 8) * Math.PI;
        line.position.y = 0.03;
        wafer.add(line);
    }

    for (let i = 0; i < 30; i++) {
        const geo = new THREE.SphereGeometry(0.015, 4, 4);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.6 });
        const p = new THREE.Mesh(geo, mat);
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * 1.4;
        p.position.set(Math.cos(ang) * r, 0.5 + Math.random() * 1.5, Math.sin(ang) * r);
        addObj(p, { float: true, baseY: p.position.y, pulse: true, interactive: true, info: "These are atoms or impurities on the wafer surface." });
    }
}

function buildOxideScene() {
    const wGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.05, 64);
    const wMat = new THREE.MeshPhongMaterial({ color: 0x334466, shininess: 100 });
    addObj(new THREE.Mesh(wGeo, wMat), { float: true, baseY: 0 });

    const oxGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.08, 64);
    const oxMat = new THREE.MeshPhongMaterial({ color: 0xffb380, transparent: true, opacity: 0.7 });
    const ox = new THREE.Mesh(oxGeo, oxMat);
    ox.position.y = 0.065;
    addObj(ox, { float: true, baseY: 0.065, pulse: true, interactive: true, info: "This is the SiO₂ oxide layer growing on the silicon." });

    const tubeGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.3, 32, 1, true);
    const tubeMat = new THREE.MeshPhongMaterial({ color: 0x884400, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.5, 0);
    addObj(tube, { spin: true, spinSpeed: 0.001, interactive: true, info: "This is the furnace tube where oxidation happens." });

    for (let i = 0; i < 20; i++) {
        const geo = new THREE.SphereGeometry(0.04, 4, 4);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: Math.random() * 0.6 + 0.2 });
        const p = new THREE.Mesh(geo, mat);
        p.position.set((Math.random() - 0.5) * 3, Math.random() * 2, (Math.random() - 0.5) * 3);
        addObj(p, { float: true, baseY: p.position.y, pulse: true, interactive: true, info: "Heat particles from the furnace." });
    }
}

function buildResistScene() {
    const wGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.05, 64);
    addObj(new THREE.Mesh(wGeo, new THREE.MeshPhongMaterial({ color: 0x334466, shininess: 100 })), { float: true, baseY: 0 });

    for (let i = 0; i < 5; i++) {
        const rGeo = new THREE.TorusGeometry(0.3 + i * 0.24, 0.008, 8, 64);
        const rMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 1 - i * 0.15 });
        const ring = new THREE.Mesh(rGeo, rMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.04;
        addObj(ring, { float: true, baseY: ring.position.y, interactive: true, info: "Photoresist spreading during spin coating." });
    }

    const blobGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.04, 32);
    const blobMat = new THREE.MeshPhongMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.9 });
    const blob = new THREE.Mesh(blobGeo, blobMat);
    blob.position.y = 0.065;
    addObj(blob, { float: true, baseY: 0.065, interactive: true, info: "Initial photoresist blob before spinning." });

    for (let i = 0; i < 12; i++) {
        const geo = new THREE.ConeGeometry(0.03, 0.15, 6);
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
        const arrow = new THREE.Mesh(geo, mat);
        const ang = (i / 12) * Math.PI * 2;
        arrow.position.set(Math.cos(ang) * 1.8, 0.8, Math.sin(ang) * 1.8);
        arrow.rotation.z = -ang + Math.PI / 2;
        addObj(arrow, { spin: true, spinSpeed: 0.02, interactive: true, info: "Spin direction arrows." });
    }
}

function buildLithoScene() {
    const wGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.1, 64);
    addObj(new THREE.Mesh(wGeo, new THREE.MeshPhongMaterial({ color: 0x444466, shininess: 200 })), { float: true, baseY: 0 });

    const maskGeo = new THREE.BoxGeometry(3, 0.05, 3);
    const maskMat = new THREE.MeshPhongMaterial({ color: 0x222244, transparent: true, opacity: 0.7 });
    const mask = new THREE.Mesh(maskGeo, maskMat);
    mask.position.y = 2.5;
    addObj(mask, { float: true, baseY: 2.5, interactive: true, info: "Photomask with circuit patterns." });

    const pts = [[-0.5, -0.5], [0.5, -0.5], [0, -0.5], [0.5, 0.5], [-0.5, 0.5], [0, 0.3]];
    pts.forEach(([x, z]) => {
        const g = new THREE.BoxGeometry(0.3, 0.06, 0.3);
        const m = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const sq = new THREE.Mesh(g, m);
        sq.position.set(x, 2.52, z);
        addObj(sq, { interactive: true, info: "Chrome pattern on the mask." });
    });

    for (let i = 0; i < 20; i++) {
        const x = (Math.random() - 0.5) * 2.5;
        const z = (Math.random() - 0.5) * 2.5;
        const geo = new THREE.CylinderGeometry(0.005, 0.005, 2.5, 4);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.3 });
        const beam = new THREE.Mesh(geo, mat);
        beam.position.set(x, 1.25, z);
        addObj(beam, { pulse: true, interactive: true, info: "UV light beams projecting the pattern." });
    }

    const lensGeo = new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const lensMat = new THREE.MeshPhongMaterial({ color: 0x88ccff, transparent: true, opacity: 0.4, shininess: 300 });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.y = 1.5;
    addObj(lens, { float: true, baseY: 1.5, interactive: true, info: "Reduction lens focusing the light." });
}

function buildEtchScene() {
    const layers = [
        { y: 0, color: 0x334466, h: 0.12 },
        { y: 0.12, color: 0xff9966, h: 0.06 },
        { y: 0.18, color: 0x6644aa, h: 0.06, hasPattern: true }
    ];

    layers.forEach(({ y, color: c, h, hasPattern }) => {
        const geo = new THREE.CylinderGeometry(1.5, 1.5, h, 64);
        const mat = new THREE.MeshPhongMaterial({ color: c, shininess: 100 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.y = y + h / 2;
        addObj(mesh, { float: true, baseY: mesh.position.y, interactive: true, info: hasPattern ? "Patterned layer being etched." : "Material layer." });

        if (hasPattern) {
            for (let i = -3; i <= 3; i++) {
                const cGeo = new THREE.BoxGeometry(0.15, 0.07, 3);
                const cMat = new THREE.MeshPhongMaterial({ color: 0x040a0f });
                const channel = new THREE.Mesh(cGeo, cMat);
                channel.position.set(i * 0.4, y + h / 2, 0);
                addObj(channel, { interactive: true, info: "Etched channel in the material." });
            }
        }
    });

    for (let i = 0; i < 40; i++) {
        const geo = new THREE.SphereGeometry(0.02, 4, 4);
        const mat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x00e5ff : 0xff6b35, transparent: true, opacity: 0.8 });
        const ion = new THREE.Mesh(geo, mat);
        ion.position.set((Math.random() - 0.5) * 3, Math.random() * 2.5, (Math.random() - 0.5) * 3);
        addObj(ion, { float: true, baseY: ion.position.y, interactive: true, info: "Plasma ions etching the surface." });
    }

    const wallGeo = new THREE.CylinderGeometry(2.5, 2.5, 4, 32, 1, true);
    const wallMat = new THREE.MeshPhongMaterial({ color: 0x112233, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    addObj(new THREE.Mesh(wallGeo, wallMat), { float: true, baseY: 0, interactive: true, info: "Etch chamber walls." });
}

function buildInspectScene() {
    const wGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.06, 64);
    const wMat = new THREE.MeshPhongMaterial({ color: 0x445577, shininess: 200, specular: 0x223355 });
    addObj(new THREE.Mesh(wGeo, wMat), { float: true, baseY: 0 });

    for (let r = -3; r <= 3; r++) {
        for (let c = -3; c <= 3; c++) {
            if (r * r + c * c > 10) continue;
            const dieGeo = new THREE.BoxGeometry(0.38, 0.02, 0.38);
            const good = Math.random() > 0.12;
            const dieMat = new THREE.MeshPhongMaterial({ color: good ? 0x1a4444 : 0x441111, shininess: 50 });
            const die = new THREE.Mesh(dieGeo, dieMat);
            die.position.set(r * 0.42, 0.04, c * 0.42);
            addObj(die, { interactive: true, info: good ? "Good die ready for packaging." : "Defective die." });
        }
    }

    const beamGeo = new THREE.CylinderGeometry(0.01, 0.15, 3, 12);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.15 });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 1.5;
    addObj(beam, { spin: true, spinSpeed: 0.02, float: true, baseY: 1.5, interactive: true, info: "SEM electron beam scanning the wafer." });

    const scanGeo = new THREE.TorusGeometry(0.2, 0.005, 4, 32);
    const scanMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.8 });
    const scanRing = new THREE.Mesh(scanGeo, scanMat);
    scanRing.position.y = 0.1;
    addObj(scanRing, { spin: true, spinSpeed: 0.04, float: true, baseY: 0.1, interactive: true, info: "Scan area for defect detection." });
}

function buildPackageScene() {
    const subGeo = new THREE.BoxGeometry(2.5, 0.1, 2.5);
    const subMat = new THREE.MeshPhongMaterial({ color: 0x1a3300, shininess: 80 });
    addObj(new THREE.Mesh(subGeo, subMat), { float: true, baseY: 0, interactive: true, info: "Package substrate." });

    const dieGeo = new THREE.BoxGeometry(1.2, 0.12, 1.2);
    const dieMat = new THREE.MeshPhongMaterial({ color: 0x334466, shininess: 200 });
    const die = new THREE.Mesh(dieGeo, dieMat);
    die.position.y = 0.11;
    addObj(die, { float: true, baseY: 0.11, interactive: true, info: "Silicon die attached to substrate." });

    for (let r = -3; r <= 3; r++) {
        for (let c = -3; c <= 3; c++) {
            const bump = new THREE.SphereGeometry(0.04, 8, 8);
            const bMat = new THREE.MeshPhongMaterial({ color: 0xccaa44, shininess: 300 });
            const bMesh = new THREE.Mesh(bump, bMat);
            bMesh.position.set(r * 0.18, 0.05, c * 0.18);
            scene.add(bMesh);
            sceneObjects.push(bMesh);
        }
    }

    for (let side = 0; side < 4; side++) {
        for (let i = 0; i < 4; i++) {
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(Math.cos(side * Math.PI / 2) * 0.6, 0.17, Math.sin(side * Math.PI / 2) * 0.6 + i * 0.15 - 0.2),
                new THREE.Vector3(Math.cos(side * Math.PI / 2) * 0.9, 0.5, Math.sin(side * Math.PI / 2) * 0.9 + i * 0.15 - 0.2),
                new THREE.Vector3(Math.cos(side * Math.PI / 2) * 1.15, 0.05, Math.sin(side * Math.PI / 2) * 1.15 + i * 0.15 - 0.2)
            );
            const pts = curve.getPoints(20);
            const geo = new THREE.BufferGeometry().setFromPoints(pts);
            const mat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.7 });
            const line = new THREE.Line(geo, mat);
            scene.add(line);
            sceneObjects.push(line);
        }
    }
}

function onCanvasClick(event) {
    const canvas = document.getElementById('three-canvas');
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactables);

    if (intersects.length > 0) {
        const obj = intersects[0].object;
        if (obj.userData.info) {
            showToast(obj.userData.info, 'info', 3000);
        }
    }
}

function onCanvasMove(event) {
    const canvas = document.getElementById('three-canvas');
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactables);

    canvas.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
}
