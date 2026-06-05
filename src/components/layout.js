export default function layout() {
  const user = JSON.parse(localStorage.getItem("user"));
  const path = window.location.pathname;

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>` },
    { href: "/projects",  label: "Projects",  icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>` },
  ];

  const navHTML = navLinks.map(link => {
    const isActive = path === link.href;
    return `
      <a href="${link.href}" class="nav-link ${isActive ? 'active' : ''}">
        ${link.icon}
        ${link.label}
      </a>
    `;
  }).join("");

  const isDark = document.documentElement.classList.contains("dark");

  return `
  <header class="app-header flex flex-col md:flex-row justify-between items-center gap-3 px-6 py-3">
    <div class="flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      <span class="text-white font-bold text-lg tracking-tight">
        ProjectManager
      </span>
    </div>

    <div class="flex items-center gap-3">
      <button id="theme-toggle">
        <span id="theme-icon">${isDark ? '☀️' : '🌙'}</span>
        <span id="theme-label">${isDark ? 'Light' : 'Dark'}</span>
      </button>

      <div class="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20">
        <div class="w-7 h-7 rounded-full bg-indigo-300 flex items-center justify-center text-indigo-900 text-xs font-bold">
          ${user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <span class="text-indigo-200 text-xs font-medium">
          ${user?.name} <span class="opacity-60">— ${user?.role}</span>
        </span>
      </div>

      <button id="btn-logout">
        Logout
      </button>
    </div>
  </header>

  <section class="flex flex-col md:flex-row min-h-[calc(100vh-56px)]">
    <aside class="app-sidebar w-full md:w-52 py-4 px-3 flex flex-row md:flex-col gap-1">
      ${navHTML}
    </aside>

    <main
      id="principal_content"
      class="flex-1 p-6 fade-in"
    ></main>
  </section>
  `;
}
