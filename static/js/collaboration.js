document.addEventListener("DOMContentLoaded", () => {
  const shareButton = document.getElementById("share-doc-btn");
  const dialog = document.getElementById("share-dialog");
  const form = document.getElementById("share-invite-form");
  const input = document.getElementById("share-email");
  const permission = document.getElementById("share-permission");
  const list = document.getElementById("collaborator-list");
  const feedback = document.getElementById("share-feedback");
  const closeButton = document.getElementById("close-share-dialog");
  const markdownInput = document.getElementById("markdown-input");

  if (!shareButton || !dialog || !form || !markdownInput) return;

  const apiUrl = () => {
    const id = markdownInput.dataset.documentId;
    if (!id) throw new Error("Save the note before sharing it.");
    return `/documents/${encodeURIComponent(id)}/collaborators`;
  };
  const showMessage = (message) => { feedback.textContent = message; };

  const loadCollaborators = async () => {
    list.replaceChildren();
    const response = await fetch(apiUrl());
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not load collaborators.");

    if (!result.collaborators.length) {
      const empty = document.createElement("li");
      empty.textContent = "No collaborators yet.";
      list.appendChild(empty);
      return;
    }

    result.collaborators.forEach((collaborator) => {
      const item = document.createElement("li");
      const details = document.createElement("span");
      const name = document.createElement("strong");
      const email = document.createElement("span");
      const role = document.createElement("small");
      const remove = document.createElement("button");

      name.textContent = collaborator.name;
      email.textContent = collaborator.email;
      role.textContent = collaborator.permission === "edit" ? "Can edit" : "Can view";
      remove.type = "button";
      remove.className = "collaborator-remove";
      remove.textContent = "Remove";
      remove.addEventListener("click", async () => {
        remove.disabled = true;
        try {
          const removeResponse = await fetch(`${apiUrl()}/${encodeURIComponent(collaborator.user_id)}`, { method: "DELETE" });
          const removeResult = await removeResponse.json();
          if (!removeResponse.ok) throw new Error(removeResult.message || "Could not remove collaborator.");
          showMessage("Access removed.");
          await loadCollaborators();
        } catch (error) {
          showMessage(error.message || "Could not remove collaborator.");
          remove.disabled = false;
        }
      });

      details.className = "collaborator-details";
      details.append(name, email, role);
      item.append(details, remove);
      list.appendChild(item);
    });
  };

  shareButton.addEventListener("click", async () => {
    showMessage("");
    if (!markdownInput.dataset.documentId) {
      showMessage("Save the note before sharing it.");
      return;
    }
    dialog.showModal();
    try {
      await loadCollaborators();
    } catch (error) {
      showMessage(error.message || "Could not load collaborators.");
    }
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    showMessage("Sending invitation...");
    try {
      const response = await fetch(apiUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: input.value.trim(), permission: permission.value }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not share this note.");
      input.value = "";
      showMessage("Note shared successfully.");
      await loadCollaborators();
    } catch (error) {
      showMessage(error.message || "Could not share this note.");
    } finally {
      submitButton.disabled = false;
    }
  });
});
