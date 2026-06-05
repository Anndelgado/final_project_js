import { showToast } from "../components/toast.js";
import { showLoader, hideLoader } from "../components/loader.js";
import {
  getProjects,
  getProjectsByUser,
  createProject,
  updateProject,
  deleteProject,
  patchProjectStatus,
  getUsers,
  createActivity,
} from "../services/api.js";

export async function projects() {
  const user = JSON.parse(localStorage.getItem("user"));
  const list =
    user.role === "manager"
      ? await getProjects()
      : await getProjectsByUser(user.id);
  renderProjects(list, user);
}

function statusBadge(status) {
  if (status === "In Progress")
    return `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
      <span class="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>${status}</span>`;
  if (status === "Done")
    return `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>${status}</span>`;
  return `<span class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
      <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>${status}</span>`;
}

function renderProjects(list, user) {
  const isManager = user.role === "manager";

  const cards = list.map((p) => `
    <div class="project-card fade-in">
      <div class="flex justify-between items-start mb-2">
        <h3 class="font-bold text-base leading-tight" style="color: var(--color-text-primary)">${p.name}</h3>
        ${statusBadge(p.status)}
      </div>
      <p class="text-sm mb-3 leading-relaxed" style="color: var(--color-text-secondary)">${p.description}</p>
      <p class="text-xs mb-4" style="color: var(--color-text-secondary); opacity: 0.7">
        <span>📅 Created:</span> ${p.createdAt}
      </p>
      <div class="flex gap-2 pt-3" style="border-top: 1px solid var(--color-border)">
        ${
          isManager
            ? `<button class="btn-edit" data-id="${p.id}">✏️ Edit</button>
               <button class="btn-delete" data-id="${p.id}">🗑️ Delete</button>`
            : `<button class="btn-status" data-id="${p.id}">🔄 Update Status</button>`
        }
      </div>
    </div>
  `).join("");

  document.getElementById("principal_content").innerHTML = `
    <div class="fade-in">
      <div class="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-bold" style="color: var(--color-text-primary)">Projects</h1>
          <p class="text-sm mt-0.5" style="color: var(--color-text-secondary)">${list.length} project${list.length !== 1 ? 's' : ''} found</p>
        </div>

        <div class="flex flex-col sm:flex-row gap-2">
          <input
            id="search-project"
            type="text"
            placeholder="🔍 Search project..."
            class="search-input"
          >
          <select id="filter-status" class="filter-select">
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
          ${
            isManager
              ? `<button id="btn-new" class="btn-primary">+ New Project</button>`
              : ""
          }
        </div>
      </div>

      <div id="projects-grid" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${cards || `<div class="col-span-full text-center py-12" style="color: var(--color-text-secondary)">No projects found</div>`}
      </div>
    </div>
    <div id="modal"></div>
  `;

  document.getElementById("btn-new")?.addEventListener("click", () => showModal(null, list, user));

  document.querySelectorAll(".btn-edit").forEach((btn) =>
    btn.addEventListener("click", () => {
      const project = list.find((p) => p.id === Number(btn.dataset.id));
      showModal(project, list, user);
    })
  );

  document.querySelectorAll(".btn-delete").forEach((btn) =>
    btn.addEventListener("click", async () => {
      if (confirm("Delete this project?")) {
        showLoader();
        await deleteProject(btn.dataset.id);
        await createActivity({ user: user.name, action: `deleted a project`, date: new Date().toISOString() });
        hideLoader();
        showToast("Project deleted", "warning");
        projects();
      }
    })
  );

  document.querySelectorAll(".btn-status").forEach((btn) =>
    btn.addEventListener("click", () => showStatusModal(btn.dataset.id, list, user))
  );

  setupFilters(list, user);
}

function setupFilters(list, user) {
  const searchInput = document.getElementById("search-project");
  const statusFilter = document.getElementById("filter-status");

  const applyFilters = () => {
    const search = searchInput.value.toLowerCase().trim();
    const status = statusFilter.value;
    let filtered = [...list];
    filtered = filtered.filter(
      (p) => p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search)
    );
    if (status !== "all") filtered = filtered.filter((p) => p.status === status);
    renderFilteredCards(filtered, user);
  };

  searchInput.addEventListener("input", applyFilters);
  statusFilter.addEventListener("change", applyFilters);
}

function renderFilteredCards(list, user) {
  const isManager = user.role === "manager";
  const cards = list.map((p) => `
    <div class="project-card">
      <div class="flex justify-between items-start mb-2">
        <h3 class="font-bold text-base" style="color: var(--color-text-primary)">${p.name}</h3>
        ${statusBadge(p.status)}
      </div>
      <p class="text-sm mb-3" style="color: var(--color-text-secondary)">${p.description}</p>
      <p class="text-xs" style="color: var(--color-text-secondary); opacity: 0.7">📅 Created: ${p.createdAt}</p>
    </div>
  `).join("");

  document.getElementById("projects-grid").innerHTML =
    cards || `<div class="col-span-full text-center py-12" style="color: var(--color-text-secondary)">No projects match your filters</div>`;
}

async function showModal(project, list, user) {
  const users = await getUsers();
  const usersOptions = users.map((u) =>
    `<option value="${u.id}" ${Number(project?.assignedTo) === u.id ? "selected" : ""}>${u.name}</option>`
  ).join("");

  const isEdit = !!project;

  document.getElementById("modal").innerHTML = `
    <div class="modal-overlay fixed inset-0 flex items-center justify-center z-10">
      <div class="modal-card w-full max-w-md mx-4">
        <h2 class="text-lg font-bold mb-5" style="color: var(--color-text-primary)">
          ${isEdit ? "✏️ Edit" : "➕ New"} Project
        </h2>

        <div class="flex flex-col gap-4">
          <div>
            <label class="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style="color: var(--color-text-secondary)">Name</label>
            <input id="p-name" class="form-input" placeholder="Project name" value="${project?.name || ""}">
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style="color: var(--color-text-secondary)">Description</label>
            <textarea id="p-desc" class="form-input resize-none" rows="3" placeholder="Brief description">${project?.description || ""}</textarea>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style="color: var(--color-text-secondary)">Status</label>
            <select id="p-status" class="form-input">
              <option ${project?.status === "Pending" ? "selected" : ""}>Pending</option>
              <option ${project?.status === "In Progress" ? "selected" : ""}>In Progress</option>
              <option ${project?.status === "Done" ? "selected" : ""}>Done</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style="color: var(--color-text-secondary)">Assigned To</label>
            <select id="p-assigned" class="form-input">${usersOptions}</select>
          </div>
        </div>

        <div class="flex gap-3 justify-end mt-6">
          <button id="btn-cancel" class="px-4 py-2 rounded-9 text-sm font-medium transition-all hover:opacity-80" style="background: var(--color-border); color: var(--color-text-secondary); border-radius: 9px; border: none; cursor: pointer;">
            Cancel
          </button>
          <button id="btn-save" class="btn-primary">
            ${isEdit ? "Save Changes" : "Create Project"}
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("btn-cancel").addEventListener("click", () => {
    document.getElementById("modal").innerHTML = "";
  });

  document.getElementById("btn-save").addEventListener("click", async () => {
    const data = {
      name: document.getElementById("p-name").value,
      description: document.getElementById("p-desc").value,
      status: document.getElementById("p-status").value,
      assignedTo: Number(document.getElementById("p-assigned").value),
      createdAt: project?.createdAt || new Date().toISOString().split("T")[0],
    };

    showLoader();
    if (isEdit) {
      await updateProject(project.id, data);
      await createActivity({ user: user.name, action: `updated project "${data.name}"`, date: new Date().toISOString() });
      hideLoader();
      showToast("Project updated successfully");
    } else {
      await createProject(data);
      await createActivity({ user: user.name, action: `created project "${data.name}"`, date: new Date().toISOString() });
      hideLoader();
      showToast("Project created successfully");
    }
    projects();
  });
}

function showStatusModal(id, list, user) {
  document.getElementById("modal").innerHTML = `
    <div class="modal-overlay fixed inset-0 flex items-center justify-center z-10">
      <div class="modal-card w-80">
        <h2 class="text-lg font-bold mb-4" style="color: var(--color-text-primary)">🔄 Update Status</h2>
        <select id="new-status" class="form-input mb-5">
          <option>Pending</option>
          <option>In Progress</option>
          <option>Done</option>
        </select>
        <div class="flex gap-3 justify-end">
          <button id="btn-cancel" class="px-4 py-2 rounded text-sm font-medium transition-all hover:opacity-80" style="background: var(--color-border); color: var(--color-text-secondary); border: none; border-radius: 9px; cursor: pointer;">
            Cancel
          </button>
          <button id="btn-save-status" class="btn-status">Save Status</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("btn-cancel").addEventListener("click", () => {
    document.getElementById("modal").innerHTML = "";
  });

  document.getElementById("btn-save-status").addEventListener("click", async () => {
    const status = document.getElementById("new-status").value;
    showLoader();
    await patchProjectStatus(id, status);
    await createActivity({ user: user.name, action: `changed project status to "${status}"`, date: new Date().toISOString() });
    hideLoader();
    showToast("Status updated", "info");
    projects();
  });
}
