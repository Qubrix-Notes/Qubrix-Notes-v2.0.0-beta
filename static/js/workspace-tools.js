document.addEventListener("DOMContentLoaded", () => {
  const source = document.getElementById("markdown-input");
  const mode = document.body.dataset.editorMode;
  const canEdit = !source || source.dataset.canEdit !== "false";
  const tasksRoot = document.querySelector(".task-workspace");

  if (tasksRoot && source) {
    let tasks = [];
    try {
      const saved = JSON.parse(source.value || "[]");
      if (Array.isArray(saved)) {
        tasks = saved
          .filter((task) => task && typeof task.text === "string")
          .map((task) => ({ text: task.text, done: Boolean(task.done) }));
      }
    } catch {
      tasks = source.value.split("\n").filter(Boolean).map((text) => ({ text, done: false }));
    }
    const list = tasksRoot.querySelector(".task-items");
    const empty = tasksRoot.querySelector(".task-empty");
    const form = tasksRoot.querySelector(".task-add-form");
    const input = tasksRoot.querySelector(".task-new-input");
    const progress = tasksRoot.querySelector(".checklist-progress");
    const render = () => {
      list.replaceChildren();
      tasks.forEach((task, index) => {
        const item = document.createElement("li");
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.done);
        checkbox.disabled = !canEdit;
        checkbox.addEventListener("change", () => { tasks[index].done = checkbox.checked; render(); });
        const text = document.createElement("span");
        text.textContent = task.text;
        label.append(checkbox, text);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "task-remove";
        remove.hidden = !canEdit;
        remove.setAttribute("aria-label", `Remove ${task.text}`);
        remove.textContent = "×";
        remove.addEventListener("click", () => { tasks.splice(index, 1); render(); });
        item.append(label, remove); list.append(item);
      });
      empty.hidden = tasks.length > 0;
      if (form) form.hidden = !canEdit;
      if (progress) {
        const done = tasks.filter((task) => task.done).length;
        progress.querySelector(".checklist-progress-label").textContent = `${done} of ${tasks.length} complete`;
        progress.querySelector("i").style.width = `${tasks.length ? (done / tasks.length) * 100 : 0}%`;
      }
      source.value = JSON.stringify(tasks);
      source.dispatchEvent(new Event("input", { bubbles: true }));
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      tasks.push({ text, done: false }); input.value = ""; render(); input.focus();
    });
    render();
  }

  if (mode === "word" && source && window.Quill) {
    const quill = new Quill("#quill-editor", { theme: "snow", modules: { toolbar: "#quill-toolbar" }, placeholder: "Write something worth remembering..." });
    quill.enable(canEdit);
    if (!canEdit) {
      document.querySelectorAll("#quill-toolbar button, #quill-toolbar select").forEach((control) => { control.disabled = true; });
    }
    if (source.value.trim()) {
      try { quill.setContents(JSON.parse(source.value)); }
      catch { quill.root.innerHTML = source.value; }
    }
    quill.on("text-change", () => {
      source.value = quill.root.innerHTML;
      source.dispatchEvent(new Event("input", { bubbles: true }));
    });
    document.querySelector(".document-workspace").classList.add("is-ready");
  }
});
