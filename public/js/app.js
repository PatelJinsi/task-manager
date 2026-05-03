const state = {
  tasks: [],
  filter: "all",
  editingTaskId: null
};

const elements = {
  form: document.getElementById("task-form"),
  taskId: document.getElementById("task-id"),
  title: document.getElementById("title"),
  description: document.getElementById("description"),
  date: document.getElementById("date"),
  submitBtn: document.getElementById("submit-btn"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),
  list: document.getElementById("task-list"),
  empty: document.getElementById("empty-state"),
  total: document.getElementById("total-count"),
  pending: document.getElementById("pending-count"),
  completed: document.getElementById("completed-count"),
  filters: Array.from(document.querySelectorAll(".filter")),
  toast: document.getElementById("toast")
};

const showToast = (message) => {
  elements.toast.textContent = message;
  elements.toast.classList.remove("hidden");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.add("hidden");
  }, 2400);
};

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatTaskDate = (value) => {
  if (!value) {
    return "";
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
};

const getFilteredTasks = () => {
  if (state.filter === "pending") {
    return state.tasks.filter((task) => !task.completed);
  }

  if (state.filter === "completed") {
    return state.tasks.filter((task) => task.completed);
  }

  return state.tasks;
};

const renderSummary = () => {
  const total = state.tasks.length;
  const completed = state.tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  elements.total.textContent = String(total);
  elements.completed.textContent = String(completed);
  elements.pending.textContent = String(pending);
};

const renderTasks = () => {
  const visibleTasks = getFilteredTasks();
  elements.list.innerHTML = "";

  if (visibleTasks.length === 0) {
    elements.empty.classList.remove("hidden");
    return;
  }

  elements.empty.classList.add("hidden");

  for (const task of visibleTasks) {
    const formattedDate = formatTaskDate(task.date);
    const item = document.createElement("li");
    item.className = `task${task.completed ? " completed" : ""}`;
    item.dataset.id = task._id;

    item.innerHTML = `
      <div class="task-main">
        <div>
          <h3 class="task-title">${escapeHtml(task.title)}</h3>
          <p class="task-desc">${escapeHtml(task.description || "")}</p>
          ${
            formattedDate
              ? `<p class="task-date">Date: ${escapeHtml(formattedDate)}</p>`
              : ""
          }
        </div>
        <span class="badge ${task.completed ? "completed" : "pending"}">
          ${task.completed ? "Completed" : "Pending"}
        </span>
      </div>
      <div class="task-actions">
        <button class="complete" type="button" data-action="complete" ${
          task.completed ? "disabled" : ""
        }>Complete</button>
        <button class="edit" type="button" data-action="edit">Edit</button>
        <button class="delete" type="button" data-action="delete">Delete</button>
      </div>
    `;

    elements.list.appendChild(item);
  }
};

const renderAll = () => {
  renderSummary();
  renderTasks();
};

const resetForm = () => {
  state.editingTaskId = null;
  elements.taskId.value = "";
  elements.form.reset();
  elements.submitBtn.textContent = "Add Task";
  elements.cancelEditBtn.classList.add("hidden");
};

const setEditMode = (task) => {
  state.editingTaskId = task._id;
  elements.taskId.value = task._id;
  elements.title.value = task.title;
  elements.description.value = task.description || "";
  elements.date.value = task.date ? new Date(task.date).toISOString().slice(0, 10) : "";
  elements.submitBtn.textContent = "Save Changes";
  elements.cancelEditBtn.classList.remove("hidden");
  elements.title.focus();
};

const apiRequest = async (path, options = {}) => {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
};

const loadTasks = async () => {
  try {
    const result = await apiRequest("/api/tasks");
    state.tasks = result.data || [];
    renderAll();
  } catch (error) {
    showToast(error.message);
  }
};

const onSubmitTask = async (event) => {
  event.preventDefault();

  const title = elements.title.value.trim();
  const description = elements.description.value.trim();
  const date = elements.date.value;

  if (!title) {
    showToast("Task title cannot be empty.");
    elements.title.focus();
    return;
  }

  const payload = { title, description };
  if (date) {
    payload.date = date;
  } else if (state.editingTaskId) {
    payload.date = null;
  }

  const body = JSON.stringify(payload);

  try {
    if (state.editingTaskId) {
      await apiRequest(`/api/tasks/${state.editingTaskId}`, {
        method: "PATCH",
        body
      });
      showToast("Task updated.");
    } else {
      await apiRequest("/api/tasks", {
        method: "POST",
        body
      });
      showToast("Task created.");
    }

    resetForm();
    await loadTasks();
  } catch (error) {
    showToast(error.message);
  }
};

const onTaskAction = async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const listItem = button.closest(".task");
  if (!listItem) {
    return;
  }

  const taskId = listItem.dataset.id;
  const action = button.dataset.action;
  const selected = state.tasks.find((task) => task._id === taskId);
  if (!selected) {
    return;
  }

  try {
    if (action === "edit") {
      setEditMode(selected);
      return;
    }

    if (action === "complete") {
      await apiRequest(`/api/tasks/${taskId}/complete`, { method: "PATCH" });
      showToast("Task marked as completed.");
    }

    if (action === "delete") {
      const ok = window.confirm("Delete this task permanently?");
      if (!ok) {
        return;
      }
      await apiRequest(`/api/tasks/${taskId}`, { method: "DELETE" });
      showToast("Task deleted.");
    }

    if (state.editingTaskId === taskId) {
      resetForm();
    }

    await loadTasks();
  } catch (error) {
    showToast(error.message);
  }
};

const onChangeFilter = (event) => {
  const button = event.currentTarget;
  state.filter = button.dataset.filter;
  for (const item of elements.filters) {
    item.classList.toggle("is-active", item === button);
  }
  renderTasks();
};

const init = () => {
  elements.form.addEventListener("submit", onSubmitTask);
  elements.list.addEventListener("click", onTaskAction);
  elements.cancelEditBtn.addEventListener("click", resetForm);
  for (const filter of elements.filters) {
    filter.addEventListener("click", onChangeFilter);
  }
  loadTasks();
};

init();
