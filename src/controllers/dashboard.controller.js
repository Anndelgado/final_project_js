import {
  getProjects,
  getProjectsByUser,
  getActivities
} from "../services/api.js"

export async function dashboard() {
  const user = JSON.parse(localStorage.getItem("user"))

  const projects = user.role === "manager"
    ? await getProjects()
    : await getProjectsByUser(user.id)

  const activities = await getActivities()

  const total = projects.length
  const active = projects.filter(p => p.status === "In Progress").length
  const done = projects.filter(p => p.status === "Done").length
  const pending = projects.filter(p => p.status === "Pending").length

  const recentActivities = activities
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)

  const activitiesHTML = recentActivities.length
    ? recentActivities.map(activity => `
        <div class="activity-item">
          <p class="text-sm" style="color: var(--color-text-primary)">
            <span class="font-semibold">${activity.user}</span>
            <span style="color: var(--color-text-secondary)"> ${activity.action}</span>
          </p>
          <p class="text-xs mt-1" style="color: var(--color-text-secondary)">
            ${new Date(activity.date).toLocaleString()}
          </p>
        </div>
      `).join("")
    : `<p class="text-sm py-4 text-center" style="color: var(--color-text-secondary)">No recent activity</p>`

  const statCards = [
    { label: "Total Projects", value: total,   color: "#6366f1", bg: "rgba(99,102,241,0.1)"  },
    { label: "In Progress",    value: active,  color: "#3b82f6", bg: "rgba(59,130,246,0.1)"  },
    { label: "Completed",      value: done,    color: "#10b981", bg: "rgba(16,185,129,0.1)"  },
    { label: "Pending",        value: pending, color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  ].map(s => `
    <div class="stat-card">
      <div class="flex items-center justify-between mb-3">
        <p class="text-xs font-semibold uppercase tracking-wider" style="color: var(--color-text-secondary)">${s.label}</p>
        <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background: ${s.bg}">
          <div class="w-3 h-3 rounded-sm" style="background: ${s.color}"></div>
        </div>
      </div>
      <p class="text-4xl font-bold" style="color: ${s.color}">${s.value}</p>
    </div>
  `).join("")

  document.getElementById("principal_content").innerHTML = `
    <div class="fade-in">
      <h1 class="text-2xl font-bold mb-1" style="color: var(--color-text-primary)">Dashboard</h1>
      <p class="text-sm mb-6" style="color: var(--color-text-secondary)">Welcome back, ${user.name}</p>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        ${statCards}
      </div>

      <div class="project-card">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-base font-bold" style="color: var(--color-text-primary)">Recent Activity</h2>
          <span class="text-xs px-2 py-1 rounded-full font-medium" style="background: rgba(99,102,241,0.1); color: #6366f1">Last 5 actions</span>
        </div>
        ${activitiesHTML}
      </div>
    </div>
  `
}
