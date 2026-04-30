// UI rendering and interaction functions
let currentStep = 0;
let currentTab = 'learn';
let score = 0;
let stepsCompleted = new Set();
let actionsDone = {};
let quizAnswered = new Set();

function renderSteps() {
    const container = document.getElementById('steps-list');
    container.innerHTML = '';
    STEPS.forEach((step, i) => {
        if (i > 0) {
            const conn = document.createElement('div');
            conn.className = 'step-connector';
            container.appendChild(conn);
        }
        const el = document.createElement('div');
        el.className = `step-item ${i === currentStep ? 'active' : ''} ${stepsCompleted.has(i) ? 'completed' : ''}`;
        el.onclick = () => goToStep(i);
        el.innerHTML = `
      <div class="step-num">${stepsCompleted.has(i) ? '✓' : i + 1}</div>
      <div class="step-label">${step.short}</div>
    `;
        container.appendChild(el);
    });
}

function renderInfoPanel() {
    const step = STEPS[currentStep];
    document.getElementById('learn-goal').textContent = step.goal;
    document.getElementById('learn-concept').textContent = step.concept;
    document.getElementById('learn-physics').textContent = step.physics;
    document.getElementById('learn-realworld').textContent = step.realWorld;
    document.getElementById('learn-kidfriendly').textContent = step.kidFriendly;
    document.getElementById('vp-step-name').textContent = step.name;
    document.getElementById('vp-step-desc').textContent = step.desc;
    document.getElementById('step-pill').textContent = `STEP ${currentStep + 1}/7`;
    document.getElementById('main-progress').style.width = `${((currentStep + 1) / 7) * 100}%`;

    const metricsContainer = document.getElementById('data-metrics');
    metricsContainer.innerHTML = step.metrics.map(m => `
    <div class="metric-row">
      <span class="metric-label">${m.label}</span>
      <span class="metric-value ${m.status}">${m.value}</span>
    </div>
  `).join('');

    renderActions();
    renderQuiz();
}

function renderActions() {
    const step = STEPS[currentStep];
    const done = actionsDone[currentStep] || new Set();
    const container = document.getElementById('action-buttons');
    container.innerHTML = '';

    step.actions.forEach((action, i) => {
        const btn = document.createElement('button');
        btn.className = `btn ${done.has(i) ? 'btn-success' : 'btn-primary'}`;
        btn.textContent = done.has(i) ? `✓ ${action}` : `▶ ${action}`;
        if (!done.has(i)) {
            btn.onclick = () => performAction(i, action);
        }
        container.appendChild(btn);
    });

    if (done.size === step.actions.length) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-primary';
        nextBtn.style.marginTop = '8px';
        nextBtn.style.borderColor = 'var(--success)';
        nextBtn.style.color = 'var(--success)';
        nextBtn.textContent = currentStep < STEPS.length - 1 ? '→ Next Process Step' : '→ Complete Lab';
        nextBtn.onclick = () => {
            stepsCompleted.add(currentStep);
            if (currentStep < STEPS.length - 1) {
                goToStep(currentStep + 1);
            } else {
                showToast('🎉 Lab Complete! You\'ve mastered the semiconductor process!', 'success', 4000);
            }
        };
        container.appendChild(nextBtn);
    }
}

function performAction(actionIdx, actionName) {
    if (!actionsDone[currentStep]) actionsDone[currentStep] = new Set();
    actionsDone[currentStep].add(actionIdx);

    const messages = {
        "Inspect Wafer Surface": "Surface roughness: 0.08 nm RMS — within spec ✓",
        "Run CMP Polish": "Chemical Mechanical Planarization complete. Global planarity achieved.",
        "Verify Flatness": "GBIR: 0.5 μm — Excellent flatness confirmed ✓",
        "Load Furnace": "Wafer inserted into horizontal furnace tube at 200°C. Ramping to 1050°C.",
        "Set Temperature 1050°C": "Target temperature reached. Stabilizing for 2 minutes before gas flow.",
        "Measure Oxide Thickness": "Ellipsometry reading: 12.4 nm SiO₂ grown — within ±0.5 nm target ✓",
        "Dispense Resist": "Positive chemically-amplified resist (CAR) dispensed: 3 mL at wafer center.",
        "Spin at 3000 RPM": "Wafer spinning. Centrifugal spreading in progress. Target thickness: 200 nm.",
        "Soft Bake 90°C": "Hotplate bake 90°C for 60s. Solvent evaporated. Resist ready for exposure.",
        "Align Photomask": "Overlay alignment to previous layer: 0.4 nm — within ±1.5 nm budget ✓",
        "Expose Pattern": "EUV 13.5 nm, 30 mJ/cm² dose. 92 die fields exposed in 44 seconds.",
        "Check Critical Dimension": "CD-SEM measurement: 6.8 nm half-pitch — on target ✓",
        "Develop Resist": "TMAH developer applied 30s. Exposed regions dissolved. Pattern revealed.",
        "Load Etch Chamber": "Loading into ICP-RIE chamber. Base pressure: 5×10⁻⁷ Torr achieved.",
        "Measure Etch Depth": "Profilometer scan complete: 45 nm etch depth, 98% anisotropy ✓",
        "Load to SEM": "Wafer loaded to CD-SEM stage. Vacuum pumping to 10⁻⁶ Torr.",
        "Run Defect Scan": "Optical inspection complete: 3 defects/cm² detected. Classifying...",
        "Analyze Yield Map": "Die yield: 94.7%. 3 killer defects identified at die edges.",
        "Dice Wafer": "Diamond saw dicing complete. 847 die from 300mm wafer. Edge exclusion: 3mm.",
        "Bond Die": "Flip-chip bonding at 250°C. 2048 solder bumps formed. Underfill dispensed.",
        "Run Functional Test": "Final test at 125°C burn-in: 97.2% passing. 23 units failed spec."
    };

    const msg = messages[actionName] || `${actionName} completed successfully ✓`;
    showToast(msg, 'success');

    const scanLine = document.getElementById('scan-line');
    scanLine.classList.remove('active');
    void scanLine.offsetWidth;
    scanLine.classList.add('active');

    document.getElementById('vp-hud').textContent = `PROCESS: ${actionName.toUpperCase()} — COMPLETE`;

    renderActions();
    score += 10;
    document.getElementById('score-pill').textContent = `SCORE ${score}`;
}

function renderQuiz() {
    const step = STEPS[currentStep];
    document.getElementById('quiz-question').textContent = step.quiz.question;

    const container = document.getElementById('quiz-options');
    const letters = ['A', 'B', 'C', 'D'];
    const alreadyAnswered = quizAnswered.has(currentStep);

    container.innerHTML = step.quiz.options.map((opt, i) => {
        let cls = 'quiz-option';
        if (alreadyAnswered) {
            if (i === step.quiz.answer) cls += ' correct';
        }
        return `
      <div class="${cls}" onclick="answerQuiz(${i})">
        <div class="quiz-letter">${letters[i]}</div>
        <span>${opt}</span>
      </div>
    `;
    }).join('');

    const pips = document.getElementById('score-pips');
    pips.innerHTML = STEPS.map((_, i) => `
    <div class="score-pip ${quizAnswered.has(i) ? 'filled' : ''}"></div>
  `).join('');
}

function answerQuiz(idx) {
    if (quizAnswered.has(currentStep)) return;
    const step = STEPS[currentStep];
    const correct = idx === step.quiz.answer;

    quizAnswered.add(currentStep);
    if (correct) {
        score += 25;
        showToast(`✓ Correct! ${step.quiz.explanation}`, 'success', 5000);
    } else {
        showToast(`✗ Not quite. ${step.quiz.explanation}`, 'error', 5000);
    }

    document.getElementById('score-pill').textContent = `SCORE ${score}`;
    renderQuiz();
}

function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.info-tab').forEach((el, i) => {
        el.classList.toggle('active', ['learn', 'data', 'quiz'][i] === tab);
    });
    document.querySelectorAll('.info-section').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
}

function goToStep(idx) {
    currentStep = idx;
    const step = STEPS[idx];
    buildScene(step.sceneType);
    renderSteps();
    renderInfoPanel();
    document.getElementById('vp-hud').textContent = `MODULE: ${step.name.toUpperCase()}`;
    showToast(`Entering: ${step.name}`, 'info', 2000);
}

function showToast(msg, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = `feedback-toast ${type} show`;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), duration);
}
