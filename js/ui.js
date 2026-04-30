let currentStep = 0;
let currentTab = "learn";
let score = 0;
let streak = 0;
let bestStreak = 0;
let stepsCompleted = new Set();
let actionsDone = {};
let quizResponses = {};
let selectedHotspot = null;

function isStepCleared(stepIndex) {
  return areAllActionsDone(stepIndex) && Boolean(quizResponses[stepIndex]);
}

function getActionSet(stepIndex) {
  return actionsDone[stepIndex] || new Set();
}

function getActionCount(stepIndex) {
  return getActionSet(stepIndex).size;
}

function areAllActionsDone(stepIndex) {
  return getActionCount(stepIndex) === STEPS[stepIndex].actions.length;
}

function getCompletedStepsCount() {
  return STEPS.reduce((count, _, index) => count + (isStepCleared(index) ? 1 : 0), 0);
}

function getMissionProgressPercent() {
  const totalActions = STEPS.reduce((sum, step) => sum + step.actions.length, 0);
  const finishedActions = STEPS.reduce((sum, _, index) => sum + getActionCount(index), 0);
  const finishedQuizzes = Object.keys(quizResponses).length;
  const totalUnits = totalActions + STEPS.length;
  return Math.round(((finishedActions + finishedQuizzes) / totalUnits) * 100);
}

function getCurrentRank() {
  let rank = LAB_RANKS[0];
  LAB_RANKS.forEach((candidate) => {
    if (score >= candidate.min) rank = candidate;
  });
  return rank.name;
}

function getUnlockedBadges() {
  const completedSteps = getCompletedStepsCount();
  return BADGE_LIBRARY.filter((badge) => {
    if (badge.id === "first-clear") return completedSteps >= 1;
    if (badge.id === "streak-two") return bestStreak >= 2;
    if (badge.id === "mid-fab") return completedSteps >= Math.ceil(STEPS.length / 2);
    if (badge.id === "lab-complete") return completedSteps === STEPS.length;
    return false;
  });
}

function renderSteps() {
  const container = document.getElementById("steps-list");
  const completedSteps = getCompletedStepsCount();

  container.innerHTML = "";
  STEPS.forEach((step, index) => {
    if (index > 0) {
      const connector = document.createElement("div");
      connector.className = "step-connector";
      container.appendChild(connector);
    }

    const actionCount = getActionCount(index);
    const isComplete = isStepCleared(index);
    const item = document.createElement("button");
    item.className = `step-item ${index === currentStep ? "active" : ""} ${isComplete ? "completed" : ""}`;
    item.type = "button";
    item.onclick = () => goToStep(index);
    item.innerHTML = `
      <div class="step-num">${isComplete ? "OK" : index + 1}</div>
      <div class="step-copy">
        <div class="step-label">${step.short}</div>
        <div class="step-desc">${step.desc}</div>
      </div>
      <div class="step-status">${actionCount}/${step.actions.length}</div>
    `;
    container.appendChild(item);
  });

  document.getElementById("step-completion-copy").textContent = `${completedSteps} of ${STEPS.length} steps cleared`;
}

function renderLabBrief(step) {
  document.getElementById("brief-step-name").textContent = step.name;
  document.getElementById("brief-summary").textContent = step.scenario;
  document.getElementById("status-progress").textContent = `${getMissionProgressPercent()}%`;
  document.getElementById("status-streak").textContent = `${streak}`;
  document.getElementById("status-rank").textContent = getCurrentRank();
  document.getElementById("rank-pill").textContent = `RANK ${getCurrentRank().toUpperCase()}`;

  const unlocked = getUnlockedBadges();
  const badgeStrip = document.getElementById("badge-strip");
  badgeStrip.innerHTML = BADGE_LIBRARY.map((badge) => {
    const active = unlocked.some((item) => item.id === badge.id);
    return `
      <div class="badge-item ${active ? "active" : ""}">
        <div class="badge-title">${badge.title}</div>
        <div class="badge-desc">${badge.description}</div>
      </div>
    `;
  }).join("");
  document.getElementById("badge-count").textContent = `${unlocked.length} unlocked`;
}

function renderInfoPanel() {
  const step = STEPS[currentStep];
  const actionCount = getActionCount(currentStep);
  const actionProgress = Math.round((actionCount / step.actions.length) * 100);
  const metricsContainer = document.getElementById("data-metrics");
  const qualityChecks = document.getElementById("quality-checks");
  const missionLog = document.getElementById("mission-log");
  const productTags = document.getElementById("product-tags");

  renderLabBrief(step);

  document.getElementById("learn-goal").textContent = step.goal;
  document.getElementById("learn-scenario").textContent = step.realWorld;
  document.getElementById("learn-concept").textContent = step.concept;
  document.getElementById("learn-physics").textContent = step.physics;
  document.getElementById("learn-operator-note").textContent = step.operatorNote;

  productTags.innerHTML = step.products
    .map((product) => `<span class="tag-chip">${product}</span>`)
    .join("");

  metricsContainer.innerHTML = step.metrics.map((metric) => `
    <div class="metric-row">
      <span class="metric-label">${metric.label}</span>
      <span class="metric-value ${metric.status}">${metric.value}</span>
    </div>
  `).join("");

  qualityChecks.innerHTML = step.checks
    .map((check) => `<div class="check-item">${check}</div>`)
    .join("");

  missionLog.innerHTML = step.actions.map((action, index) => `
    <div class="mission-entry ${getActionSet(currentStep).has(index) ? "done" : ""}">
      <div class="mission-entry-title">${action.label}</div>
      <div class="mission-entry-meta">${getActionSet(currentStep).has(index) ? "Completed" : "Pending"} | ${action.xp} XP</div>
    </div>
  `).join("");

  document.getElementById("vp-step-name").textContent = step.name;
  document.getElementById("vp-step-desc").textContent = step.desc;
  document.getElementById("vp-phase").textContent = `MISSION TASKS ${actionCount}/${step.actions.length}`;
  document.getElementById("vp-products").textContent = step.products.slice(0, 3).join(" | ").toUpperCase();
  document.getElementById("step-pill").textContent = `STEP ${currentStep + 1}/${STEPS.length}`;
  document.getElementById("score-pill").textContent = `SCORE ${score}`;
  document.getElementById("main-progress").style.width = `${getMissionProgressPercent()}%`;
  document.getElementById("action-context").textContent = step.scenario;
  document.getElementById("action-progress-label").textContent = `${actionCount} of ${step.actions.length} tasks complete`;
  document.getElementById("action-progress-fill").style.width = `${actionProgress}%`;

  if (!selectedHotspot) {
    setDefaultFocus(step);
  } else {
    renderFocusCard(selectedHotspot);
  }

  renderActions();
  renderQuiz();
}

function renderActions() {
  const step = STEPS[currentStep];
  const done = getActionSet(currentStep);
  const container = document.getElementById("action-buttons");
  const quizDone = Boolean(quizResponses[currentStep]);

  container.innerHTML = "";

  step.actions.forEach((action, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `btn ${done.has(index) ? "btn-success" : "btn-primary"}`;
    button.innerHTML = `
      <span class="btn-label">${action.label}</span>
      <span class="btn-meta">${done.has(index) ? "Done" : `${action.xp} XP`}</span>
    `;
    if (!done.has(index)) {
      button.onclick = () => performAction(index);
    } else {
      button.disabled = true;
    }
    container.appendChild(button);
  });

  if (areAllActionsDone(currentStep) && !quizDone) {
    const quizButton = document.createElement("button");
    quizButton.type = "button";
    quizButton.className = "btn btn-secondary";
    quizButton.innerHTML = `
      <span class="btn-label">Open Module Quiz</span>
      <span class="btn-meta">Required</span>
    `;
    quizButton.onclick = () => switchTab("quiz");
    container.appendChild(quizButton);
  }

  if (areAllActionsDone(currentStep) && quizDone) {
    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "btn btn-advance";
    nextButton.textContent = currentStep < STEPS.length - 1 ? "Advance to Next Module" : "Finalize Lab Run";
    nextButton.onclick = () => {
      if (currentStep < STEPS.length - 1) {
        goToStep(currentStep + 1);
      } else {
        showToast("Virtual lab complete. Review your scores and badges before restarting.", "success", 4500);
      }
    };
    container.appendChild(nextButton);
  }
}

function performAction(actionIndex) {
  const step = STEPS[currentStep];
  const action = step.actions[actionIndex];

  if (!actionsDone[currentStep]) actionsDone[currentStep] = new Set();
  actionsDone[currentStep].add(actionIndex);
  score += action.xp;

  document.getElementById("score-pill").textContent = `SCORE ${score}`;
  document.getElementById("vp-hud").textContent = `PROCESS: ${action.hud.toUpperCase()}`;

  const scanLine = document.getElementById("scan-line");
  scanLine.classList.remove("active");
  void scanLine.offsetWidth;
  scanLine.classList.add("active");

  buildScene(step, getActionCount(currentStep));
  renderSteps();
  renderInfoPanel();

  if (areAllActionsDone(currentStep) && !quizResponses[currentStep]) {
    switchTab("quiz");
    showToast(`${action.result} Module quiz unlocked. Answer it to continue.`, "success", 4200);
  } else {
    showToast(action.result, "success", 3600);
  }
}

function renderQuiz() {
  const step = STEPS[currentStep];
  const quizModuleCopy = document.getElementById("quiz-module-copy");
  const quizStatus = document.getElementById("quiz-status");
  const quizFeedback = document.getElementById("quiz-feedback");
  const quizOptions = document.getElementById("quiz-options");
  const quizNav = document.getElementById("quiz-nav");
  const scorePips = document.getElementById("score-pips");
  const response = quizResponses[currentStep];
  const unlocked = areAllActionsDone(currentStep);

  quizModuleCopy.textContent = `Module Quiz ${currentStep + 1} of ${STEPS.length}`;
  document.getElementById("quiz-question").textContent = step.quiz.question;
  quizNav.innerHTML = "";

  if (!unlocked) {
    quizStatus.textContent = "Quiz locked until all current mission tasks are complete.";
    quizFeedback.textContent = "Clear the action list to unlock the module question and earn more score.";
    quizOptions.innerHTML = "";
  } else {
    if (response) {
      quizStatus.textContent = response.correct ? "Quiz complete: correct answer recorded." : "Quiz complete: review the explanation and move on.";
      quizFeedback.textContent = step.quiz.explanation;

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "btn btn-advance";
      nextButton.textContent = currentStep < STEPS.length - 1 ? "Continue to Next Module" : "Finish Virtual Lab";
      nextButton.onclick = () => {
        if (currentStep < STEPS.length - 1) {
          switchTab("learn");
          goToStep(currentStep + 1);
        } else {
          showToast("Virtual lab complete. You finished every module quiz.", "success", 4500);
        }
      };
      quizNav.appendChild(nextButton);
    } else {
      quizStatus.textContent = "Quiz ready. Select the best answer to earn bonus score.";
      quizFeedback.textContent = "Each module has its own quiz. Correct answers add 30 points and extend your streak.";
    }

    quizOptions.innerHTML = step.quiz.options.map((option, index) => {
      let className = "quiz-option";
      if (response) {
        if (index === step.quiz.answer) className += " correct";
        else if (index === response.selected && !response.correct) className += " wrong";
      }
      return `
        <button class="${className}" type="button" onclick="answerQuiz(${index})" ${response ? "disabled" : ""}>
          <span class="quiz-letter">${String.fromCharCode(65 + index)}</span>
          <span>${option}</span>
        </button>
      `;
    }).join("");
  }

  scorePips.innerHTML = STEPS.map((_, index) => {
    const entry = quizResponses[index];
    const status = entry ? (entry.correct ? "correct" : "wrong") : "";
    return `<div class="score-pip ${status}"></div>`;
  }).join("");
}

function answerQuiz(index) {
  const step = STEPS[currentStep];

  if (!areAllActionsDone(currentStep)) return;
  if (quizResponses[currentStep]) return;

  const correct = index === step.quiz.answer;
  quizResponses[currentStep] = { selected: index, correct };
  if (isStepCleared(currentStep)) stepsCompleted.add(currentStep);

  if (correct) {
    score += 30;
    streak += 1;
    bestStreak = Math.max(bestStreak, streak);
    showToast(`Correct. ${step.quiz.explanation}`, "success", 5000);
  } else {
    streak = 0;
    showToast(`Review needed. ${step.quiz.explanation}`, "error", 5000);
  }

  document.getElementById("score-pill").textContent = `SCORE ${score}`;
  renderSteps();
  renderInfoPanel();
}

function switchTab(tab) {
  currentTab = tab;

  document.querySelectorAll(".info-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  document.querySelectorAll(".info-section").forEach((section) => {
    section.classList.toggle("active", section.id === `tab-${tab}`);
  });
}

function renderFocusCard(payload) {
  document.getElementById("focus-title").textContent = payload.title;
  document.getElementById("focus-body").textContent = payload.description;
  document.getElementById("focus-why").textContent = payload.why;
}

function setDefaultFocus(step) {
  renderFocusCard({
    title: "Inspect the labeled simulation objects",
    description: "The viewport includes labels for the main wafer, tooling, and measurements that matter in this module.",
    why: step.operatorNote
  });
}

function handleHotspotSelection(payload) {
  selectedHotspot = payload;
  renderFocusCard(payload);
  document.getElementById("vp-hud").textContent = `INSPECT: ${payload.title.toUpperCase()}`;
  showToast(payload.description, "info", 3200);
}

function goToStep(index) {
  currentStep = index;
  selectedHotspot = null;

  renderSteps();
  renderInfoPanel();
  buildScene(STEPS[index], getActionCount(index));

  document.getElementById("vp-hud").textContent = `MODULE: ${STEPS[index].name.toUpperCase()}`;
  showToast(`Entering module: ${STEPS[index].name}`, "info", 2200);
}

function showToast(message, type = "info", duration = 3000) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `feedback-toast ${type} show`;
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

window.switchTab = switchTab;
window.answerQuiz = answerQuiz;
window.handleHotspotSelection = handleHotspotSelection;
