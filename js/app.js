document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    const loading = document.getElementById("loading");
    loading.classList.add("hidden");
    setTimeout(() => loading.remove(), 500);

    initThree();
    renderSteps();
    renderInfoPanel();

    showToast("Virtual lab ready. Inspect the labels in the scene and complete the current mission tasks.", "info", 4200);
  }, 1400);
});
