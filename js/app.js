// Main application entry point
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        document.getElementById('loading').classList.add('hidden');
        setTimeout(() => document.getElementById('loading').remove(), 600);

        initThree();
        renderSteps();
        renderInfoPanel();
        showToast('Welcome to FabLearn XR — Click a process step or action to begin!', 'info', 4000);
    }, 2000);
});