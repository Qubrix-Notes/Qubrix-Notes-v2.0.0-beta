document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form[action]");
  const submitButton = form?.querySelector('button[type="submit"]');

  form?.addEventListener("submit", () => {
    if (!submitButton) return;
    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";
  });
});
