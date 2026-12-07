document.addEventListener("DOMContentLoaded", () => {
  const menuContainer = document.querySelector(".editor-menu");
  const triggerBtn = document.getElementById("editor-menu-trigger");
  const menuOptions = document.getElementById("editor-menu-options");
  const savedDocumentsList = document.getElementById(
    "sidebar-saved-documents-list",
  );
  const savedDocumentsStatus = document.getElementById(
    "sidebar-saved-documents-status",
  );
  let closeTimeout;

  if (menuContainer && triggerBtn && menuOptions) {
    const openMenu = () => {
      clearTimeout(closeTimeout);
      menuContainer.classList.add("is-open");
      menuOptions.classList.add("is-open");
      triggerBtn.setAttribute("aria-expanded", "true");
      menuOptions.setAttribute("aria-hidden", "false");
    };

    const closeMenu = () => {
      closeTimeout = setTimeout(() => {
        menuContainer.classList.remove("is-open");
        menuOptions.classList.remove("is-open");
        triggerBtn.setAttribute("aria-expanded", "false");
        menuOptions.setAttribute("aria-hidden", "true");
      }, 150);
    };

    triggerBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (triggerBtn.getAttribute("aria-expanded") === "true") {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener("click", (event) => {
      if (!menuContainer.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        triggerBtn.focus();
      }
    });

    menuContainer.addEventListener("mouseenter", openMenu);
    menuContainer.addEventListener("mouseleave", closeMenu);

    menuContainer.addEventListener("focusin", openMenu);
    menuContainer.addEventListener("focusout", (e) => {
      if (!menuContainer.contains(e.relatedTarget)) {
        closeMenu();
      }
    });
  }

  if (!savedDocumentsList || !savedDocumentsStatus) return;

  const markdownInput = document.getElementById("markdown-input");
  const currentDocumentId = markdownInput?.dataset.documentId || "";

  fetch("/documents")
    .then((response) => {
      if (!response.ok) throw new Error("Could not load saved documents.");
      return response.json();
    })
    .then((result) => {
      const documents = Array.isArray(result.documents)
        ? result.documents
        : [];
      savedDocumentsList.replaceChildren();

      if (!documents.length) {
        savedDocumentsStatus.textContent = "No saved documents";
        return;
      }

      savedDocumentsStatus.textContent =
        `${documents.length} ${documents.length === 1 ? "document" : "documents"}`;

      documents.forEach((savedDocument) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.className = "sidebar-saved-document";
        link.href = `/editor?document_id=${encodeURIComponent(savedDocument.id)}`;
        link.textContent = savedDocument.title || "Untitled";
        link.title = savedDocument.title || "Untitled";
        if (currentDocumentId === String(savedDocument.id)) {
          link.setAttribute("aria-current", "page");
        }
        item.appendChild(link);
        savedDocumentsList.appendChild(item);
      });
    })
    .catch((error) => {
      savedDocumentsStatus.textContent =
        error.message || "Could not load saved documents.";
    });
});
