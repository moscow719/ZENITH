// 5. THREE.JS 3D CLOTHING RACK & 5 SWEATSHIRTS ENGINE
    // =========================================================================
    const rackSweatshirts = [
      {
        id: 'sw-1',
        sku: 'AW • 01',
        name: 'Warm Oatmeal Crewneck',
        price: 135,
        defaultColorIndex: 0,
        colors: [
          { name: 'Warm Oatmeal', hex: '#DDD4C3' },
          { name: 'Obsidian Black', hex: '#1B1B1D' },
          { name: 'Forest Moss', hex: '#2B3E32' },
          { name: 'Slate Mist', hex: '#8894A0' },
        ],
      },
      {
        id: 'sw-2',
        sku: 'AW • 02',
        name: 'Obsidian Heavy Fleece',
        price: 145,
        defaultColorIndex: 1,
        colors: [
          { name: 'Obsidian Black', hex: '#1B1B1D' },
          { name: 'Warm Oatmeal', hex: '#DDD4C3' },
          { name: 'Espresso Bark', hex: '#3B2B23' },
          { name: 'Charcoal Ash', hex: '#4B4D50' },
        ],
      },
      {
        id: 'sw-3',
        sku: 'AW • 03',
        name: 'Forest Pine Pullover',
        price: 150,
        defaultColorIndex: 2,
        colors: [
          { name: 'Forest Moss', hex: '#2B3E32' },
          { name: 'Sandstone', hex: '#C6B79E' },
          { name: 'Obsidian Black', hex: '#1B1B1D' },
          { name: 'Terracotta Clay', hex: '#9E5A42' },
        ],
      },
      {
        id: 'sw-4',
        sku: 'AW • 04',
        name: 'Sandstone Boxy Sweatshirt',
        price: 140,
        defaultColorIndex: 3,
        colors: [
          { name: 'Sandstone', hex: '#C6B79E' },
          { name: 'Espresso Bark', hex: '#3B2B23' },
          { name: 'Warm Oatmeal', hex: '#DDD4C3' },
          { name: 'Obsidian Black', hex: '#1B1B1D' },
        ],
      },
      {
        id: 'sw-5',
        sku: 'AW • 05',
        name: 'Espresso Studio Crew',
        price: 155,
        defaultColorIndex: 4,
        colors: [
          { name: 'Espresso Bark', hex: '#3B2B23' },
          { name: 'Slate Mist', hex: '#8894A0' },
          { name: 'Forest Moss', hex: '#2B3E32' },
          { name: 'Warm Oatmeal', hex: '#DDD4C3' },
        ],
      },
    ];

    // Normalize defaultColorIndex safely across palette options
    rackSweatshirts.forEach((item, idx) => {
      item.defaultColorIndex = idx % item.colors.length;
    });

    let scene, camera, renderer, raycaster, pointerNDC;
    let rackGroup, railGroup;
    let rackItems = [];
    let hoveredIndex = -1;
    let selectedIndex = -1;
    let isInspecting = false;
    let autoSpinActive = false;

    // 360° inertial rotation & zoom state in inspect mode
    let inspectRotX = 0.06;
    let inspectRotY = 0;
    let velRotX = 0;
    let velRotY = 0;
    let inspectZoom = 1.0;
    let targetZoom = 1.0;

    // Pointer / touch tracking
    let isDraggingPiece = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let pointerDownPos = { x: 0, y: 0 };
    let pinchStartDist = 0;
    let pinchStartZoom = 1.0;

    function createFabricBumpTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 256, 256);

      // Knitted French-terry micro loops
      for (let y = 0; y < 256; y += 4) {
        for (let x = 0; x < 256; x += 4) {
          const offset = (y / 4) % 2 === 0 ? 0 : 2;
          const v = 112 + Math.floor(Math.random() * 34);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.beginPath();
          ctx.ellipse(x + offset + 2, y + 2, 1.8, 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
      return tex;
    }

    function createRibbedBumpTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      for (let x = 0; x < 128; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? '#A6A6A6' : '#646464';
        ctx.fillRect(x, 0, 2, 128);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(10, 1);
      return tex;
    }

    function buildSweatshirtMesh(colorHex, fabricBump, ribBump) {
      const group = new THREE.Group();

      const fabricMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        roughness: 0.86,
        metalness: 0.02,
        bumpMap: fabricBump,
        bumpScale: 0.018,
      });

      const ribMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex).multiplyScalar(0.92),
        roughness: 0.9,
        metalness: 0.02,
        bumpMap: ribBump,
        bumpScale: 0.022,
      });

      const metalMat = new THREE.MeshStandardMaterial({
        color: 0x2a2a2c,
        roughness: 0.35,
        metalness: 0.85,
      });

      // Hanger hook & bar
      const hookCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(0, 0.86, 0),
        new THREE.Vector3(0.08, 0.92, 0),
        new THREE.Vector3(0.14, 0.87, 0),
      ]);
      const hookGeo = new THREE.TubeGeometry(hookCurve, 20, 0.014, 8, false);
      const hookMesh = new THREE.Mesh(hookGeo, metalMat);
      group.add(hookMesh);

      const hangerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, 0.54, 0),
        new THREE.Vector3(-0.22, 0.64, 0),
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(0.22, 0.64, 0),
        new THREE.Vector3(0.46, 0.54, 0),
      ]);
      const hangerGeo = new THREE.TubeGeometry(hangerCurve, 28, 0.015, 8, false);
      const hangerMesh = new THREE.Mesh(hangerGeo, metalMat);
      group.add(hangerMesh);

      // Torso body (boxy relaxed silhouette)
      const torsoGeo = new THREE.BoxGeometry(0.94, 1.08, 0.28, 8, 12, 4);
      const posAttr = torsoGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const vz = posAttr.getZ(i);

        // Subtle organic drape & taper
        const yNorm = (vy + 0.54) / 1.08;
        const widthScale = 0.94 + yNorm * 0.1;
        const depthBulge = Math.sin(yNorm * Math.PI) * 0.035 + 0.02;
        const sidePinch = 1.0 - Math.pow(Math.abs(vx) / 0.47, 2) * 0.12;

        posAttr.setX(i, vx * widthScale);
        posAttr.setZ(i, vz * (1 + depthBulge) * sidePinch);
      }
      torsoGeo.computeVertexNormals();
      const torsoMesh = new THREE.Mesh(torsoGeo, [
        fabricMat,
        fabricMat,
        fabricMat,
        fabricMat,
        fabricMat,
        fabricMat,
      ]);
      torsoMesh.position.set(0, -0.02, 0);
      torsoMesh.castShadow = true;
      torsoMesh.receiveShadow = true;
      group.add(torsoMesh);

      // Ribbed waist band
      const waistGeo = new THREE.BoxGeometry(0.9, 0.12, 0.29);
      const waistMesh = new THREE.Mesh(waistGeo, ribMat);
      waistMesh.position.set(0, -0.58, 0);
      waistMesh.castShadow = true;
      group.add(waistMesh);

      // Ribbed crewneck collar
      const collarGeo = new THREE.TorusGeometry(0.18, 0.034, 14, 28);
      collarGeo.rotateX(Math.PI / 2);
      const collarMesh = new THREE.Mesh(collarGeo, ribMat);
      collarMesh.position.set(0, 0.53, 0.02);
      group.add(collarMesh);

      // Left & Right Sleeves + Cuffs
      [-1, 1].forEach((side) => {
        const sleeveGroup = new THREE.Group();
        sleeveGroup.position.set(side * 0.53, 0.44, 0);
        sleeveGroup.rotation.z = side * -0.24;

        const sleeveGeo = new THREE.CylinderGeometry(0.115, 0.095, 0.78, 16);
        const sleeveMesh = new THREE.Mesh(sleeveGeo, fabricMat);
        sleeveMesh.position.set(side * 0.06, -0.36, 0);
        sleeveMesh.rotation.z = side * 0.1;
        sleeveMesh.castShadow = true;
        sleeveGroup.add(sleeveMesh);

        const cuffGeo = new THREE.CylinderGeometry(0.098, 0.092, 0.11, 16);
        const cuffMesh = new THREE.Mesh(cuffGeo, ribMat);
        cuffMesh.position.set(side * 0.095, -0.76, 0);
        cuffMesh.rotation.z = side * 0.1;
        cuffMesh.castShadow = true;
        sleeveGroup.add(cuffMesh);

        group.add(sleeveGroup);
      });

      // Tag all child meshes with sweatshirt reference for raycasting
      group.traverse((child) => {
        if (child.isMesh) {
          child.userData.sweatshirtGroup = group;
        }
      });

      return { group, fabricMat, ribMat };
    }

    function buildMetalRack() {
      rackGroup = new THREE.Group();
      railGroup = new THREE.Group();

      const chromeMat = new THREE.MeshStandardMaterial({
        color: 0x262628,
        roughness: 0.28,
        metalness: 0.88,
      });

      const accentBrassMat = new THREE.MeshStandardMaterial({
        color: 0x9c8b70,
        roughness: 0.35,
        metalness: 0.78,
      });

      // Horizontal hanging bar
      const barLength = 6.2;
      const barGeo = new THREE.CylinderGeometry(0.032, 0.032, barLength, 24);
      barGeo.rotateZ(Math.PI / 2);
      const barMesh = new THREE.Mesh(barGeo, chromeMat);
      barMesh.position.set(0, 1.32, 0);
      barMesh.castShadow = true;
      railGroup.add(barMesh);

      // End caps
      [-1, 1].forEach((side) => {
        const capGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.06, 20);
        capGeo.rotateZ(Math.PI / 2);
        const capMesh = new THREE.Mesh(capGeo, accentBrassMat);
        capMesh.position.set(side * (barLength / 2 + 0.02), 1.32, 0);
        railGroup.add(capMesh);

        // Vertical upright post
        const postGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.52, 20);
        const postMesh = new THREE.Mesh(postGeo, chromeMat);
        postMesh.position.set(side * (barLength / 2 - 0.18), 0.06, 0);
        postMesh.castShadow = true;
        railGroup.add(postMesh);

        // Base foot bar
        const footGeo = new THREE.BoxGeometry(0.1, 0.04, 1.15);
        const footMesh = new THREE.Mesh(footGeo, chromeMat);
        footMesh.position.set(side * (barLength / 2 - 0.18), -1.18, 0);
        footMesh.receiveShadow = true;
        railGroup.add(footMesh);
      });

      rackGroup.add(railGroup);
      scene.add(rackGroup);
    }

    function initThreeScene() {
      const canvas = document.getElementById('threeCanvas');
      const container = document.getElementById('rackSection');
      if (!canvas || !container || typeof THREE === 'undefined') return;

      scene = new THREE.Scene();
      scene.background = new THREE.Color('#F5F1EA');

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.25, 7.6);

      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;

      // Studio lighting setup
      const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe3dcd0, 0.95);
      hemiLight.position.set(0, 10, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfffcf7, 1.25);
      keyLight.position.set(3.5, 6.5, 6.0);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      const d = 4.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xf3ece1, 0.55);
      fillLight.position.set(-4.5, 2.5, 4.0);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 0.45);
      rimLight.position.set(0, 4.0, -5.0);
      scene.add(rimLight);

      // Subtle floor shadow receiver
      const floorGeo = new THREE.PlaneGeometry(24, 24);
      floorGeo.rotateX(-Math.PI / 2);
      const floorMat = new THREE.ShadowMaterial({ opacity: 0.08 });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.position.y = -1.2;
      floorMesh.receiveShadow = true;
      scene.add(floorMesh);

      buildMetalRack();

      const fabricBump = createFabricBumpTexture();
      const ribBump = createRibbedBumpTexture();

      // Create 5 sweatshirts hanging on the horizontal metal rack
      const spacing = 1.22;
      const startX = -((rackSweatshirts.length - 1) * spacing) / 2;

      rackSweatshirts.forEach((data, idx) => {
        const activeColor = data.colors[data.defaultColorIndex];
        const built = buildSweatshirtMesh(activeColor.hex, fabricBump, ribBump);

        const homePos = new THREE.Vector3(startX + idx * spacing, 0.42, 0);
        const homeRot = new THREE.Euler(0, (idx - 2) * 0.04, 0);

        built.group.position.copy(homePos);
        built.group.rotation.copy(homeRot);
        scene.add(built.group);

        rackItems.push({
          index: idx,
          data,
          group: built.group,
          fabricMat: built.fabricMat,
          ribMat: built.ribMat,
          homePos,
          homeRot,
          selectedSize: 'M',
          selectedColorIndex: data.defaultColorIndex,
        });
      });

      raycaster = new THREE.Raycaster();
      pointerNDC = new THREE.Vector2();

      renderRackQuickPills();
      bindEvents(canvas);
      handleResize();
      animateLoop();
    }

    function renderRackQuickPills() {
      const container = document.getElementById('rackPillsContainer');
      if (!container) return;
      container.innerHTML = rackSweatshirts
        .map((item, idx) => {
          const swatch = item.colors[item.defaultColorIndex]?.hex || '#DDD4C3';
          return `
            <button
              type="button"
              onclick="selectSweatshirt(${idx})"
              class="px-2.5 sm:px-3 py-1.5 rounded-full bg-[#F5F1EA]/90 hover:bg-[#141413] text-[#141413] hover:text-[#F5F1EA] text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <span class="w-2.5 h-2.5 rounded-full border border-[#141413]/25 shrink-0" style="background-color: ${swatch};"></span>
              <span>0${idx + 1}</span>
            </button>
          `;
        })
        .join('');
    }

    function getIntersectedSweatshirt(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const allMeshes = [];
      rackItems.forEach((item) => {
        item.group.traverse((child) => {
          if (child.isMesh) allMeshes.push(child);
        });
      });

      const hits = raycaster.intersectObjects(allMeshes, false);
      if (hits.length > 0) {
        const hitGroup = hits[0].object.userData.sweatshirtGroup;
        const foundIdx = rackItems.findIndex((item) => item.group === hitGroup);
        if (foundIdx !== -1) return foundIdx;
      }
      return -1;
    }

    function selectSweatshirt(index) {
      if (index < 0 || index >= rackItems.length) return;
      selectedIndex = index;
      isInspecting = true;
      autoSpinActive = false;
      updateAutoSpinButton();

      inspectRotX = 0.05;
      inspectRotY = 0;
      velRotX = 0;
      velRotY = 0;
      inspectZoom = 1.0;
      targetZoom = 1.0;

      // Hide rack UI & show inspect UI
      const rackCaption = document.getElementById('rackCaptionBar');
      const rackPills = document.getElementById('rackQuickPills');
      const topBar = document.getElementById('inspectTopBar');
      const sideNav = document.getElementById('inspectSideNav');
      const bottomCard = document.getElementById('inspectBottomCard');

      if (rackCaption) rackCaption.classList.add('opacity-0', '-translate-y-3');
      if (rackPills) rackPills.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');

      if (topBar) {
        topBar.classList.remove('opacity-0', '-translate-y-3', 'pointer-events-none');
        topBar.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
      }
      if (sideNav) {
        sideNav.classList.remove('opacity-0', 'pointer-events-none');
        sideNav.classList.add('opacity-100');
      }
      if (bottomCard) {
        bottomCard.classList.remove('translate-y-full', 'opacity-0', 'pointer-events-none');
        bottomCard.classList.add('translate-y-0', 'opacity-100', 'pointer-events-auto');
      }

      populateInspectCard(rackItems[selectedIndex]);
    }

    function returnToRack() {
      if (!isInspecting) return;
      isInspecting = false;
      selectedIndex = -1;
      autoSpinActive = false;
      isDraggingPiece = false;
      updateAutoSpinButton();

      const rackCaption = document.getElementById('rackCaptionBar');
      const rackPills = document.getElementById('rackQuickPills');
      const topBar = document.getElementById('inspectTopBar');
      const sideNav = document.getElementById('inspectSideNav');
      const bottomCard = document.getElementById('inspectBottomCard');

      if (rackCaption) rackCaption.classList.remove('opacity-0', '-translate-y-3');
      if (rackPills) rackPills.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');

      if (topBar) {
        topBar.classList.add('opacity-0', '-translate-y-3', 'pointer-events-none');
        topBar.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
      }
      if (sideNav) {
        sideNav.classList.add('opacity-0', 'pointer-events-none');
        sideNav.classList.remove('opacity-100');
      }
      if (bottomCard) {
        bottomCard.classList.add('translate-y-full', 'opacity-0', 'pointer-events-none');
        bottomCard.classList.remove('translate-y-0', 'opacity-100', 'pointer-events-auto');
      }
    }

    function stepInspectPiece(delta) {
      if (!isInspecting || rackItems.length === 0) return;
      const nextIdx = (selectedIndex + delta + rackItems.length) % rackItems.length;
      selectSweatshirt(nextIdx);
    }

    function toggleAutoSpin() {
      autoSpinActive = !autoSpinActive;
      updateAutoSpinButton();
    }

    function updateAutoSpinButton() {
      const btn = document.getElementById('autoSpinToggleBtn');
      if (!btn) return;
      btn.textContent = autoSpinActive ? 'Auto 360°: On' : 'Auto 360°: Off';
      if (autoSpinActive) {
        btn.classList.add('bg-[#141413]', 'text-[#F5F1EA]');
        btn.classList.remove('bg-[#EDE7DC]/95', 'text-[#141413]');
      } else {
        btn.classList.remove('bg-[#141413]', 'text-[#F5F1EA]');
        btn.classList.add('bg-[#EDE7DC]/95', 'text-[#141413]');
      }
    }

    function adjustZoom(delta) {
      if (!isInspecting) return;
      targetZoom = Math.max(0.65, Math.min(1.85, targetZoom + delta));
    }

    function resetInspectionAngle() {
      if (!isInspecting) return;
      inspectRotX = 0.05;
      inspectRotY = 0;
      velRotX = 0;
      velRotY = 0;
      targetZoom = 1.0;
      autoSpinActive = false;
      updateAutoSpinButton();
    }

    function populateInspectCard(item) {
      const skuEl = document.getElementById('inspectSku');
      const titleEl = document.getElementById('inspectTitle');
      const priceEl = document.getElementById('inspectPrice');
      const addPriceEl = document.getElementById('addToCartPrice');
      const sizeLabelEl = document.getElementById('selectedSizeLabel');
      const colorLabelEl = document.getElementById('selectedColorLabel');
      const sizeGroup = document.getElementById('sizeButtonsGroup');
      const colorGroup = document.getElementById('colorButtonsGroup');

      if (skuEl) skuEl.textContent = item.data.sku;
      if (titleEl) titleEl.textContent = item.data.name;
      if (priceEl) priceEl.textContent = `$${item.data.price}`;
      if (addPriceEl) addPriceEl.textContent = `$${item.data.price}`;
      if (sizeLabelEl) sizeLabelEl.textContent = item.selectedSize;

      const activeColor = item.data.colors[item.selectedColorIndex] || item.data.colors[0];
      if (colorLabelEl) colorLabelEl.textContent = activeColor.name;

      if (sizeGroup) {
        sizeGroup.innerHTML = SIZES.map((sz) => {
          const active = item.selectedSize === sz;
          return `
            <button
              type="button"
              onclick="selectInspectSize('${sz}')"
              class="min-h-10 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                active
                  ? 'bg-[#141413] text-[#F5F1EA] border-[#141413]'
                  : 'bg-[#EDE7DC] text-[#141413] border-[#141413]/12 hover:border-[#141413]/40'
              }"
            >
              ${sz}
            </button>
          `;
        }).join('');
      }

      if (colorGroup) {
        colorGroup.innerHTML = item.data.colors
          .map((col, cIdx) => {
            const active = item.selectedColorIndex === cIdx;
            return `
              <button
                type="button"
                onclick="selectInspectColor(${cIdx})"
                title="${col.name}"
                aria-label="${col.name}"
                class="w-10 h-10 rounded-full transition-transform cursor-pointer ${
                  active ? 'ring-2 ring-offset-2 ring-[#F5F1EA] ring-offset-[#141413] scale-110' : 'border border-[#141413]/25 hover:scale-105'
                }"
                style="background-color: ${col.hex};"
              ></button>
            `;
          })
          .join('');
      }
    }

    function selectInspectSize(size) {
      if (!isInspecting || selectedIndex < 0) return;
      rackItems[selectedIndex].selectedSize = size;
      populateInspectCard(rackItems[selectedIndex]);
    }

    function selectInspectColor(colorIdx) {
      if (!isInspecting || selectedIndex < 0) return;
      const item = rackItems[selectedIndex];
      const chosen = item.data.colors[colorIdx];
      if (!chosen) return;
      item.selectedColorIndex = colorIdx;
      item.fabricMat.color.set(chosen.hex);
      item.ribMat.color.set(chosen.hex).multiplyScalar(0.92);
      populateInspectCard(item);
    }

    function handleAddToCart() {
      if (!isInspecting || selectedIndex < 0) return;
      const item = rackItems[selectedIndex];
      const color = item.data.colors[item.selectedColorIndex] || item.data.colors[0];

      addItemToCart({
        id: `${item.data.id}-${color.name}`,
        name: item.data.name,
        price: item.data.price,
        size: item.selectedSize,
        colorName: color.name,
        colorHex: color.hex,
      });

      showToast(`Added ${item.data.name} (${item.selectedSize}) to Bag`);
    }

    // =========================================================================
    // 6. POINTER, TOUCH, SCROLL & KEYBOARD INTERACTIONS
    // =========================================================================
    function bindEvents(canvas) {
      window.addEventListener('resize', handleResize);

      canvas.addEventListener('pointerdown', (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };

        if (isInspecting) {
          isDraggingPiece = true;
          autoSpinActive = false;
          updateAutoSpinButton();
          lastDragX = e.clientX;
          lastDragY = e.clientY;
          velRotX = 0;
          velRotY = 0;
        }
      });

      window.addEventListener('pointermove', (e) => {
        if (isInspecting && isDraggingPiece) {
          const dx = e.clientX - lastDragX;
          const dy = e.clientY - lastDragY;
          lastDragX = e.clientX;
          lastDragY = e.clientY;

          const rotSpeed = 0.0085;
          inspectRotY += dx * rotSpeed;
          inspectRotX = Math.max(-1.15, Math.min(1.15, inspectRotX + dy * rotSpeed));

          velRotY = dx * rotSpeed * 0.75;
          velRotX = dy * rotSpeed * 0.65;
          return;
        }

        if (!isInspecting && e.target === canvas) {
          const hitIdx = getIntersectedSweatshirt(e.clientX, e.clientY);
          hoveredIndex = hitIdx;
          canvas.style.cursor = hitIdx !== -1 ? 'pointer' : 'grab';

          const badge = document.getElementById('rackHoverBadge');
          if (badge) {
            if (hitIdx !== -1 && rackItems[hitIdx]) {
              const hItem = rackItems[hitIdx];
              const hColor = hItem.data.colors[hItem.selectedColorIndex] || hItem.data.colors[0];
              const nameEl = document.getElementById('hoverItemName');
              const metaEl = document.getElementById('hoverItemMeta');
              if (nameEl) nameEl.textContent = hItem.data.name;
              if (metaEl) metaEl.textContent = `${hColor.name} • $${hItem.data.price}`;
              badge.style.left = `${e.clientX}px`;
              badge.style.top = `${Math.max(76, e.clientY - 14)}px`;
              badge.classList.remove('opacity-0');
              badge.classList.add('opacity-100');
            } else {
              badge.classList.remove('opacity-100');
              badge.classList.add('opacity-0');
            }
          }
        } else {
          hoveredIndex = -1;
          const badge = document.getElementById('rackHoverBadge');
          if (badge) {
            badge.classList.remove('opacity-100');
            badge.classList.add('opacity-0');
          }
        }
      });

      canvas.addEventListener('pointerleave', () => {
        hoveredIndex = -1;
        const badge = document.getElementById('rackHoverBadge');
        if (badge) {
          badge.classList.remove('opacity-100');
          badge.classList.add('opacity-0');
        }
      });

      window.addEventListener('pointerup', (e) => {
        const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);

        if (isInspecting) {
          // Clicking outside the centered piece when no drag occurred returns to rack
          if (moveDist < 6 && e.target === canvas) {
            const hitIdx = getIntersectedSweatshirt(e.clientX, e.clientY);
            if (hitIdx !== selectedIndex) {
              returnToRack();
            }
          }
          isDraggingPiece = false;
          return;
        }

        if (e.target === canvas && moveDist < 7) {
          const hitIdx = getIntersectedSweatshirt(e.clientX, e.clientY);
          if (hitIdx !== -1) {
            selectSweatshirt(hitIdx);
          }
        }
      });

      // Touch pinch-to-zoom in inspect mode
      canvas.addEventListener(
        'touchstart',
        (e) => {
          if (isInspecting && e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            pinchStartDist = Math.hypot(dx, dy);
            pinchStartZoom = targetZoom;
          }
        },
        { passive: true }
      );

      canvas.addEventListener(
        'touchmove',
        (e) => {
          if (isInspecting && e.touches.length === 2 && pinchStartDist > 0) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            const scale = dist / pinchStartDist;
            targetZoom = Math.max(0.65, Math.min(1.85, pinchStartZoom * scale));
          }
        },
        { passive: true }
      );

      canvas.addEventListener('touchend', () => {
        pinchStartDist = 0;
      });

      // Scroll-to-zoom on desktop when inspecting
      canvas.addEventListener(
        'wheel',
        (e) => {
          if (!isInspecting) return;
          e.preventDefault();
          const zoomDelta = -e.deltaY * 0.0012;
          targetZoom = Math.max(0.65, Math.min(1.85, targetZoom + zoomDelta));
        },
        { passive: false }
      );

      // Keyboard shortcuts
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeSizeGuide();
          closeOrderReceipt();
          closeCartDrawer();
          if (isInspecting) returnToRack();
        } else if (isInspecting && e.key === 'ArrowRight') {
          stepInspectPiece(1);
        } else if (isInspecting && e.key === 'ArrowLeft') {
          stepInspectPiece(-1);
        }
      });
    }

    function handleResize() {
      const container = document.getElementById('rackSection');
      if (!container || !renderer || !camera) return;
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      camera.aspect = width / height;
      // Pull camera back slightly on narrower portrait screens so all 5 pieces remain visible
      if (width < 640) {
        camera.position.z = 10.6;
      } else if (width < 1024) {
        camera.position.z = 8.8;
      } else {
        camera.position.z = 7.6;
      }
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    // =========================================================================
    // 7. ANIMATION LOOP
    // =========================================================================
    const clock = new THREE.Clock();

    function animateLoop() {
      requestAnimationFrame(animateLoop);
      if (!renderer || !scene || !camera) return;

      const elapsed = clock.getElapsedTime();
      inspectZoom += (targetZoom - inspectZoom) * 0.14;

      if (railGroup) {
        const targetRailY = isInspecting ? -4.2 : 0;
        railGroup.position.y += (targetRailY - railGroup.position.y) * 0.08;
      }

      rackItems.forEach((item, idx) => {
        if (isInspecting && idx === selectedIndex) {
          if (!isDraggingPiece) {
            if (autoSpinActive) {
              inspectRotY += 0.015;
            } else {
              inspectRotY += velRotY;
              inspectRotX = Math.max(-1.15, Math.min(1.15, inspectRotX + velRotX));
              velRotY *= 0.92;
              velRotX *= 0.92;
            }
          }

          const isMobile = window.innerWidth < 640;
          const centerTargetPos = new THREE.Vector3(
            0,
            isMobile ? 0.95 : 0.78,
            3.35
          );
          item.group.position.lerp(centerTargetPos, 0.11);

          item.group.rotation.x += (inspectRotX - item.group.rotation.x) * 0.18;
          item.group.rotation.y += (inspectRotY - item.group.rotation.y) * 0.18;
          item.group.rotation.z += (0 - item.group.rotation.z) * 0.15;

          const baseScale = isMobile ? 1.05 : 1.25;
          const finalScale = baseScale * inspectZoom;
          item.group.scale.lerp(new THREE.Vector3(finalScale, finalScale, finalScale), 0.14);
        } else {
          // Gentle living-rack sway + instant hover highlight when on rack
          const isHovered = !isInspecting && idx === hoveredIndex;
          const swayZ = Math.sin(elapsed * 1.15 + idx * 0.9) * 0.025;
          const swayRotY = Math.sin(elapsed * 0.9 + idx * 1.1) * 0.035;
          const recedeZ = isInspecting ? -2.4 : (isHovered ? 0.55 : 0);
          const recedeY = isInspecting ? -1.4 : (isHovered ? 0.14 : 0);
          const hoverTiltY = isHovered ? 0.22 : 0;

          const desiredPos = new THREE.Vector3(
            item.homePos.x,
            item.homePos.y + recedeY,
            item.homePos.z + swayZ + recedeZ
          );

          item.group.position.lerp(desiredPos, 0.11);
          item.group.rotation.x += (item.homeRot.x - item.group.rotation.x) * 0.12;
          item.group.rotation.y += (item.homeRot.y + swayRotY + hoverTiltY - item.group.rotation.y) * 0.12;
          item.group.rotation.z += (item.homeRot.z - item.group.rotation.z) * 0.12;

          const targetScale = isInspecting ? 0.78 : (isHovered ? 1.07 : 1.0);
          item.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
        }
      });

      renderer.render(scene, camera);
    }

    // =========================================================================
