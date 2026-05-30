// Core Controller for Premium Admin Panel UI

import { initialUsers, initialActivities, staticMetrics, sampleLogs } from "./data.js";
import { 
  initOverviewChart, 
  updateRoleDistributionChart, 
  initAnalyticsConversionChart, 
  refreshAllCharts 
} from "./chart-config.js";

// Global In-Memory State
let users = [...initialUsers];
let activities = [...initialActivities];
let logs = [...sampleLogs];
let activeDeleteUserId = null;
let activeEditUserId = null;
let currentView = "dashboard";

let todos = [
  { id: 1, text: "Verify database replication node health", completed: false },
  { id: 2, text: "Rotate edge cluster validation keys", completed: true },
  { id: 3, text: "Audit pending editor profile invitations", completed: false }
];

// Document Elements
const bodyEl = document.body;
const sidebarEl = document.getElementById("sidebar");
const sidebarToggleBtn = document.getElementById("sidebarToggle");
const themeToggleBtn = document.getElementById("themeToggle");
const themeIconEl = document.getElementById("themeIcon");
const pageTitleEl = document.getElementById("pageTitle");
const globalSearchEl = document.getElementById("globalSearch");
const toastContainerEl = document.getElementById("toastContainer");

// Dropdowns
const notificationToggleBtn = document.getElementById("notificationToggle");
const notificationDropdownEl = document.getElementById("notificationDropdown");
const userMenuToggleBtn = document.getElementById("userMenuToggle");
const profileDropdownEl = document.getElementById("profileDropdown");
const menuGoSettingsBtn = document.getElementById("menuGoSettings");

// View Sections
const views = {
  dashboard: document.getElementById("dashboard-view"),
  users: document.getElementById("users-view"),
  analytics: document.getElementById("analytics-view"),
  logs: document.getElementById("logs-view"),
  settings: document.getElementById("settings-view")
};

// Users View Elements
const userTableBody = document.getElementById("userTableBody");
const userSearchInput = document.getElementById("userSearchInput");
const roleFilter = document.getElementById("roleFilter");
const statusFilter = document.getElementById("statusFilter");
const addUserBtn = document.getElementById("addUserBtn");
const tablePaginationInfo = document.getElementById("tablePaginationInfo");

// Modals
const addUserModal = document.getElementById("addUserModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const saveUserBtn = document.getElementById("saveUserBtn");
const addUserForm = document.getElementById("addUserForm");
const modalTitle = document.getElementById("modalTitle");

const deleteConfirmModal = document.getElementById("deleteConfirmModal");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

// Settings Elements
const profileForm = document.getElementById("profileForm");
const profileInputName = document.getElementById("profileInputName");
const profileInputEmail = document.getElementById("profileInputEmail");
const profileInputAvatar = document.getElementById("profileInputAvatar");
const accentPickerBubbles = document.querySelectorAll(".accent-bubble");
const contrastToggle = document.getElementById("contrastToggle");
const motionToggle = document.getElementById("motionToggle");
const maintenanceToggle = document.getElementById("maintenanceToggle");
const smtpToggle = document.getElementById("smtpToggle");
const apiKeyDisplay = document.getElementById("apiKeyDisplay");
const toggleApiKeyBtn = document.getElementById("toggleApiKeyBtn");
const rotateApiKeyBtn = document.getElementById("rotateApiKeyBtn");

// Logs Console Elements
const terminalConsole = document.getElementById("terminalConsole");
const logLevelFilter = document.getElementById("logLevelFilter");
const clearConsoleBtn = document.getElementById("clearConsoleBtn");
const streamLogsToggle = document.getElementById("streamLogsToggle");
const logTerminalPulse = document.getElementById("logTerminalPulse");
const logStatusText = document.getElementById("logStatusText");

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupSidebar();
  setupDropdowns();
  setupViewRouting();
  setupDashboardMetrics();
  setupRecentActivities();
  setupTodoList();
  setupUserTable();
  setupUserModals();
  setupLogsConsole();
  setupSettingsHandlers();
  
  // Render default view charts
  initOverviewChart("7d");
  updateRoleDistributionChart(users);

  showToast("Omega Administrator Command Console loaded successfully", "success");
});

// Toast System
export function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  let iconSVG = "";
  if (type === "success") {
    iconSVG = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
  } else if (type === "warning") {
    iconSVG = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/><circle cx="12" cy="12" r="10"/></svg>`;
  } else if (type === "error") {
    iconSVG = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>`;
  } else {
    iconSVG = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>`;
  }

  toast.innerHTML = `
    ${iconSVG}
    <span>${message}</span>
  `;

  toastContainerEl.appendChild(toast);

  // Auto remove after duration
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(50px)";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Theme Controls
function setupTheme() {
  const savedTheme = localStorage.getItem("omega-theme") || "dark";
  const savedAccent = localStorage.getItem("omega-accent") || "blue";
  const savedContrast = localStorage.getItem("omega-contrast") === "true";
  const savedMotion = localStorage.getItem("omega-motion") !== "false";

  // Theme
  if (savedTheme === "light") {
    bodyEl.classList.add("light-theme");
    updateThemeIcon("light");
  } else {
    bodyEl.classList.remove("light-theme");
    updateThemeIcon("dark");
  }

  // Accent Color
  accentPickerBubbles.forEach(b => {
    b.classList.remove("active");
    if (b.getAttribute("data-accent") === savedAccent) {
      b.classList.add("active");
    }
  });
  setAccentColorClass(savedAccent);

  // Contrast & Motion settings
  if (savedContrast) {
    bodyEl.style.setProperty("--border-color", "rgba(255, 255, 255, 0.16)");
    contrastToggle.checked = true;
  }
  if (!savedMotion) {
    bodyEl.style.setProperty("--transition-smooth", "none");
    motionToggle.checked = false;
  }

  // Bind Switch Theme Action
  themeToggleBtn.addEventListener("click", () => {
    const isCurrentlyLight = bodyEl.classList.contains("light-theme");
    if (isCurrentlyLight) {
      bodyEl.classList.remove("light-theme");
      localStorage.setItem("omega-theme", "dark");
      updateThemeIcon("dark");
      showToast("Applied Terminal Dark color mode");
    } else {
      bodyEl.classList.add("light-theme");
      localStorage.setItem("omega-theme", "light");
      updateThemeIcon("light");
      showToast("Applied Editorial Light color mode");
    }
    refreshAllCharts(users);
  });
}

function updateThemeIcon(theme) {
  if (theme === "light") {
    // Render Moon SVG inside themeIconEl
    themeIconEl.innerHTML = `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`;
  } else {
    // Render Sun SVG
    themeIconEl.innerHTML = `
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/>
      <path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/>
      <path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
    `;
  }
}

function setAccentColorClass(accent) {
  bodyEl.classList.remove("accent-emerald", "accent-purple", "accent-rose", "accent-amber");
  if (accent !== "blue") {
    bodyEl.classList.add(`accent-${accent}`);
  }
}

// Sidebar Setup
function setupSidebar() {
  sidebarToggleBtn.addEventListener("click", () => {
    sidebarEl.classList.toggle("collapsed");
  });
}

// Dropdowns Handling
function setupDropdowns() {
  notificationToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    notificationDropdownEl.classList.toggle("show");
    profileDropdownEl.classList.remove("show");
  });

  userMenuToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    profileDropdownEl.classList.toggle("show");
    notificationDropdownEl.classList.remove("show");
  });

  // Clicking profile menu settings
  menuGoSettingsBtn.addEventListener("click", (e) => {
    e.preventDefault();
    triggerViewSwitch("settings");
    profileDropdownEl.classList.remove("show");
  });

  // Close dropdowns clicking outside
  document.addEventListener("click", () => {
    notificationDropdownEl.classList.remove("show");
    profileDropdownEl.classList.remove("show");
  });
}

// View Routing Configuration
function setupViewRouting() {
  const sidebarLinks = document.querySelectorAll(".nav-link");

  sidebarLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetView = link.getAttribute("data-view");
      triggerViewSwitch(targetView);
    });
  });
}

function triggerViewSwitch(targetView) {
  // Update link styling
  document.querySelectorAll(".nav-link").forEach(l => {
    l.classList.remove("active");
    if (l.getAttribute("data-view") === targetView) {
      l.classList.add("active");
    }
  });

  // Hide current view, show target
  Object.keys(views).forEach(vKey => {
    if (vKey === targetView) {
      views[vKey].classList.add("active");
    } else {
      views[vKey].classList.remove("active");
    }
  });

  currentView = targetView;

  // Custom views header title & chart triggers
  if (targetView === "dashboard") {
    pageTitleEl.innerText = "Dashboard";
    initOverviewChart("7d");
    updateRoleDistributionChart(users);
  } else if (targetView === "users") {
    pageTitleEl.innerText = "User Management";
    renderUserTable();
  } else if (targetView === "analytics") {
    pageTitleEl.innerText = "Analytics & System Performance";
    initAnalyticsConversionChart();
  } else if (targetView === "logs") {
    pageTitleEl.innerText = "Real-time Node Console";
    scrollToBottomTerminal();
  } else if (targetView === "settings") {
    pageTitleEl.innerText = "General System Configurations";
  }
}

// Render Metrics Values
function setupDashboardMetrics() {
  document.getElementById("valActiveUsers").innerText = staticMetrics.activeUsers.value;
  document.getElementById("valDailySignups").innerText = staticMetrics.dailySignups.value;
  document.getElementById("valSystemLoad").innerText = staticMetrics.systemLoad.value;
  document.getElementById("valActiveAlerts").innerText = staticMetrics.activeAlerts.value;

  // Setup Date Range changes on chart
  const rangeBtns = document.querySelectorAll(".segmented-btn");
  rangeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      rangeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const rangeVal = btn.getAttribute("data-range");
      initOverviewChart(rangeVal);
      showToast(`Refreshed visitors overview for past ${rangeVal.toUpperCase()}`);
    });
  });
}

// Render Activities timeline
function setupRecentActivities() {
  const container = document.getElementById("recentActivitiesList");
  if (!container) return;

  container.innerHTML = "";
  activities.forEach(act => {
    const item = document.createElement("div");
    item.className = "timeline-item";
    item.innerHTML = `
      <div class="timeline-marker">
        <div class="timeline-dot ${act.category}"></div>
        <div class="timeline-line"></div>
      </div>
      <div class="timeline-content">
        <div class="timeline-header">
          <span class="timeline-user">${act.user}</span>
          <span class="timeline-time">${act.time}</span>
        </div>
        <div class="timeline-action">${act.action}</div>
      </div>
    `;
    container.appendChild(item);
  });
}

// Todo checklist actions
function setupTodoList() {
  const todoContainer = document.getElementById("todoListContainer");
  const todoInput = document.getElementById("todoInput");
  const todoAddBtn = document.getElementById("todoAddBtn");

  function renderTodos() {
    todoContainer.innerHTML = "";
    todos.forEach(todo => {
      const item = document.createElement("div");
      item.className = `todo-item ${todo.completed ? "completed" : ""}`;
      item.innerHTML = `
        <div class="todo-left">
          <input type="checkbox" class="todo-checkbox" ${todo.completed ? "checked" : ""} data-id="${todo.id}">
          <span class="todo-text">${todo.text}</span>
        </div>
        <button class="todo-delete-btn" data-id="${todo.id}" title="Remove Item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:14px; height:14px;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
      `;
      todoContainer.appendChild(item);
    });

    // Checkbox toggles
    todoContainer.querySelectorAll(".todo-checkbox").forEach(box => {
      box.addEventListener("change", (e) => {
        const id = parseInt(e.target.getAttribute("data-id"));
        const todo = todos.find(t => t.id === id);
        if (todo) {
          todo.completed = e.target.checked;
          renderTodos();
          if (todo.completed) {
            showToast(`Completed task: "${todo.text}"`, "success");
          }
        }
      });
    });

    // Delete buttons
    todoContainer.querySelectorAll(".todo-delete-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"));
        const taskText = todos.find(t => t.id === id)?.text;
        todos = todos.filter(t => t.id !== id);
        renderTodos();
        showToast(`Removed operational checklist: "${taskText}"`, "warning");
      });
    });
  }

  // Create new task
  function addNewTodo() {
    const text = todoInput.value.trim();
    if (!text) return;

    todos.push({
      id: Date.now(),
      text: text,
      completed: false
    });
    todoInput.value = "";
    renderTodos();
    showToast(`Registered new workflow check: "${text}"`, "success");
  }

  todoAddBtn.addEventListener("click", addNewTodo);
  todoInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addNewTodo();
  });

  renderTodos();
}

// User Management Actions
function setupUserTable() {
  // Bind filters keypresses
  userSearchInput.addEventListener("input", renderUserTable);
  roleFilter.addEventListener("change", renderUserTable);
  statusFilter.addEventListener("change", renderUserTable);
  
  // Bind global search input in header to User list if user searches there
  globalSearchEl.addEventListener("input", (e) => {
    const term = e.target.value;
    if (currentView !== "users") {
      triggerViewSwitch("users");
    }
    userSearchInput.value = term;
    renderUserTable();
  });
}

function renderUserTable() {
  const searchTerm = userSearchInput.value.toLowerCase().trim();
  const selectedRole = roleFilter.value;
  const selectedStatus = statusFilter.value;

  // Filters data
  const filteredUsers = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(searchTerm) || 
                        u.email.toLowerCase().includes(searchTerm) || 
                        u.id.toLowerCase().includes(searchTerm);
    const matchRole = selectedRole === "All" || u.role === selectedRole;
    const matchStatus = selectedStatus === "All" || u.status === selectedStatus;

    return matchSearch && matchRole && matchStatus;
  });

  userTableBody.innerHTML = "";

  if (filteredUsers.length === 0) {
    userTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">
          No verified credentials matches search filters.
        </td>
      </tr>
    `;
    tablePaginationInfo.innerText = "Showing 0 of 0 members";
    return;
  }

  filteredUsers.forEach(u => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="user-identity">
          <img src="${u.avatar}" alt="${u.name}" class="profile-avatar">
          <div>
            <div class="user-cell-name">${u.name}</div>
            <div class="user-cell-email">${u.email}</div>
          </div>
        </div>
      </td>
      <td><span style="font-family: monospace; font-weight:600;">${u.id}</span></td>
      <td><span class="badge role-badge">${u.role}</span></td>
      <td>
        <span class="badge status-${u.status.toLowerCase()}">${u.status}</span>
      </td>
      <td><span style="color:var(--text-muted); font-size:0.85rem;">${u.joinedDate}</span></td>
      <td>
        <div class="actions-cell">
          <button class="icon-action-btn edit-btn" data-id="${u.id}" title="Edit User">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px; height:14px;"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="icon-action-btn delete-btn" data-id="${u.id}" title="Revoke Permissions">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px; height:14px;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    `;
    userTableBody.appendChild(tr);
  });

  tablePaginationInfo.innerText = `Showing 1-${filteredUsers.length} of ${filteredUsers.length} members`;

  // Bind Actions (Edit, Delete)
  userTableBody.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      openEditModal(id);
    });
  });

  userTableBody.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      openDeleteConfirmModal(id);
    });
  });
}

// User Modals Logic
function setupUserModals() {
  addUserBtn.addEventListener("click", () => openAddModal());

  // Modal close triggers
  closeModalBtn.addEventListener("click", () => addUserModal.classList.remove("show"));
  cancelModalBtn.addEventListener("click", () => addUserModal.classList.remove("show"));
  cancelDeleteBtn.addEventListener("click", () => deleteConfirmModal.classList.remove("show"));

  // Form Submit Action
  addUserForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("userName").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const role = document.getElementById("userRole").value;
    const status = document.getElementById("userStatus").value;

    if (activeEditUserId) {
      // Edit User Action
      const user = users.find(u => u.id === activeEditUserId);
      if (user) {
        user.name = name;
        user.email = email;
        user.role = role;
        user.status = status;
        showToast(`User credentials updated: "${name}"`, "success");
      }
    } else {
      // Add User Action
      const newId = `USR-${Math.floor(100 + Math.random() * 900)}`;
      users.push({
        id: newId,
        name: name,
        email: email,
        role: role,
        status: status,
        joinedDate: new Date().toISOString().split("T")[0],
        avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 500000)}?auto=format&fit=crop&w=150&q=80`
      });

      // Register system activity
      activities.unshift({
        id: `ACT-${Math.floor(100 + Math.random() * 900)}`,
        user: "Alexander Wright",
        action: `Provisioned access keys for profile: ${name} (${role})`,
        category: "users",
        time: "Just now"
      });
      setupRecentActivities();

      showToast(`Provisioned active directory keys: "${name}"`, "success");
    }

    addUserModal.classList.remove("show");
    renderUserTable();
    updateRoleDistributionChart(users);
  });

  // Confirm delete trigger
  confirmDeleteBtn.addEventListener("click", () => {
    if (activeDeleteUserId) {
      const user = users.find(u => u.id === activeDeleteUserId);
      const name = user ? user.name : "Member";
      users = users.filter(u => u.id !== activeDeleteUserId);
      
      // Register activity
      activities.unshift({
        id: `ACT-${Math.floor(100 + Math.random() * 900)}`,
        user: "Alexander Wright",
        action: `Revoked credential access codes for user: ${name}`,
        category: "security",
        time: "Just now"
      });
      setupRecentActivities();

      showToast(`Revoked credentials key block for: "${name}"`, "warning");
      deleteConfirmModal.classList.remove("show");
      activeDeleteUserId = null;
      renderUserTable();
      updateRoleDistributionChart(users);
    }
  });
}

function openAddModal() {
  activeEditUserId = null;
  modalTitle.innerText = "Provision New Member";
  saveUserBtn.innerText = "Add Member";
  
  // Clear forms
  addUserForm.reset();
  
  addUserModal.classList.add("show");
}

function openEditModal(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;

  activeEditUserId = userId;
  modalTitle.innerText = `Edit Access Scope: ${user.name}`;
  saveUserBtn.innerText = "Save Changes";

  document.getElementById("userName").value = user.name;
  document.getElementById("userEmail").value = user.email;
  document.getElementById("userRole").value = user.role;
  document.getElementById("userStatus").value = user.status;

  addUserModal.classList.add("show");
}

function openDeleteConfirmModal(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;

  activeDeleteUserId = userId;
  document.getElementById("deleteConfirmMessage").innerText = 
    `Are you sure you want to suspend and revoke all access roles for ${user.name} (${user.id})? This operations is immediate and terminates active daemon sessions.`;
  deleteConfirmModal.classList.add("show");
}

// Logs Console & Simulator Setup
function setupLogsConsole() {
  renderConsoleLogs();

  // Clear Console
  clearConsoleBtn.addEventListener("click", () => {
    logs = [];
    renderConsoleLogs();
    showToast("Cleared active cluster logging buffer");
  });

  // Filter logs level
  logLevelFilter.addEventListener("change", renderConsoleLogs);

  // Streaming toggle switch
  streamLogsToggle.addEventListener("change", (e) => {
    if (e.target.checked) {
      logTerminalPulse.style.backgroundColor = "var(--success)";
      logStatusText.innerText = "STREAMING";
      logStatusText.style.color = "var(--success)";
      showToast("Enabled node audit log streaming");
    } else {
      logTerminalPulse.style.backgroundColor = "var(--text-dimmed)";
      logStatusText.innerText = "PAUSED";
      logStatusText.style.color = "var(--text-dimmed)";
      showToast("Suspended real-time log streaming", "warning");
    }
  });

  // Simulator interval stream
  const logCategories = ["Auth", "Database", "Security", "Scheduler", "API", "Cache", "Backup"];
  const logMessages = {
    info: [
      "Access authorization token refreshed for microservice route /v1/telemetry",
      "Elastic search index sync completed successfully. Indexed 248 documents",
      "Worker container daemon node-node03 reported active healthy status",
      "SMTP server handshake validation completed for dispatcher mailer",
      "Successfully scaled up docker cluster pods dynamically. Status: OK"
    ],
    warning: [
      "Slow query query execution detected on index metadata_index: 340ms limit exceeded",
      "Degraded connection pools detected on replica DB node-db02. Attempting auto-retry",
      "File uploads storage cluster storage-eu approaching 85% volumetric threshold limit",
      "Client TLS handshaking took longer than ordinary average: 4.8ms"
    ],
    error: [
      "Failed to allocate memory resources for microservice cluster edge-worker",
      "Network proxy handshake timed out on upstream endpoint client-router",
      "Security authorization key validation failed: invalid bearer signature checksum",
      "Storage drive mount failed on node server-node09: drive unreadable"
    ]
  };

  setInterval(() => {
    if (!streamLogsToggle.checked) return;

    // Random levels
    const roll = Math.random();
    let level = "info";
    if (roll > 0.85) level = "error";
    else if (roll > 0.65) level = "warning";

    const cat = logCategories[Math.floor(Math.random() * logCategories.length)];
    const msgList = logMessages[level];
    const message = msgList[Math.floor(Math.random() * msgList.length)];

    logs.push({ level, category: cat, message });
    
    // Keep cap
    if (logs.length > 100) logs.shift();

    if (currentView === "logs") {
      renderConsoleLogs();
    }
  }, 2500);

  // Command prompt emulator inside terminal console
  // We'll append a permanent input line at the bottom
  appendTerminalConsoleInput();
}

function renderConsoleLogs() {
  const selectedLevel = logLevelFilter.value;
  
  // Remove existing lines but keep input if present
  const lines = terminalConsole.querySelectorAll(".log-line");
  lines.forEach(l => l.remove());

  // Filter logs list
  const filtered = logs.filter(l => selectedLevel === "all" || l.level === selectedLevel);

  filtered.forEach(log => {
    const div = document.createElement("div");
    div.className = "log-line";
    const ts = new Date().toISOString().split("T")[1].substring(0, 8);
    div.innerHTML = `
      <span class="log-timestamp">[${ts}]</span>
      <span class="log-level ${log.level}">${log.level}</span>
      <span class="log-cat">[${log.category}]</span>
      <span class="log-msg">${log.message}</span>
    `;
    
    // Insert before the input line
    const inputLine = terminalConsole.querySelector(".terminal-input-line");
    if (inputLine) {
      terminalConsole.insertBefore(div, inputLine);
    } else {
      terminalConsole.appendChild(div);
    }
  });

  scrollToBottomTerminal();
}

function appendTerminalConsoleInput() {
  // Check if already exists
  if (terminalConsole.querySelector(".terminal-input-line")) return;

  const div = document.createElement("div");
  div.className = "terminal-input-line";
  div.innerHTML = `
    <span class="terminal-prompt">omega-node01:~$</span>
    <input type="text" class="terminal-console-input" placeholder="Type help to view cluster commands..." id="terminalConsoleInput">
  `;
  terminalConsole.appendChild(div);

  // Bind Enter event to console input
  const inputEl = div.querySelector("#terminalConsoleInput");
  inputEl.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      const command = inputEl.value.trim();
      if (!command) return;

      inputEl.value = "";
      processTerminalCommand(command);
    }
  });
}

function scrollToBottomTerminal() {
  terminalConsole.scrollTop = terminalConsole.scrollHeight;
}

function processTerminalCommand(cmd) {
  const ts = new Date().toISOString().split("T")[1].substring(0, 8);
  
  // Helper to print message instantly
  function echo(text, isError = false) {
    const div = document.createElement("div");
    div.className = "log-line";
    div.innerHTML = `
      <span class="log-timestamp">[${ts}]</span>
      <span class="log-msg" style="color: ${isError ? "#ef4444" : "#10b981"};">${text}</span>
    `;
    const inputLine = terminalConsole.querySelector(".terminal-input-line");
    terminalConsole.insertBefore(div, inputLine);
  }

  echo(`omega-node01:~$ ${cmd}`);

  const lowerCmd = cmd.toLowerCase().trim();

  if (lowerCmd === "help") {
    echo("Cluster Admin Shell commands available:");
    echo(" - help                  Show cluster operational command guides");
    echo(" - status                Output cluster resources, active nodes, and loads");
    echo(" - clear                 Clear terminal buffer screen logs");
    echo(" - ping [node]           Perform latency tests to cluster elements");
    echo(" - metrics               Output JSON representation of core stats");
  } else if (lowerCmd === "status") {
    echo("Access System Nodes: node01: Active, node02: Active, node03: Active");
    echo(`System metrics state: Active Users: ${users.length}, Load Factor: 32.4%, Uptime: 99.98%`);
  } else if (lowerCmd === "clear") {
    logs = [];
    renderConsoleLogs();
  } else if (lowerCmd.startsWith("ping")) {
    const parts = lowerCmd.split(" ");
    const node = parts[1] || "node01";
    echo(`PINGing cluster ${node}...`);
    setTimeout(() => {
      echo(`64 bytes from ${node}.omega.dev: icmp_seq=1 ttl=64 time=1.42ms`);
      echo(`64 bytes from ${node}.omega.dev: icmp_seq=2 ttl=64 time=1.18ms`);
      echo(`--- ${node} ping statistics ---`);
      echo("2 packets transmitted, 2 received, 0% packet loss, time 1002ms");
      scrollToBottomTerminal();
    }, 800);
  } else if (lowerCmd === "metrics") {
    echo(JSON.stringify(staticMetrics, null, 2));
  } else {
    echo(`Command not found: "${cmd}". Type "help" for a list of operational tasks.`, true);
  }

  scrollToBottomTerminal();
}

// Settings Handlers
function setupSettingsHandlers() {
  // Navigation
  const settingsBtns = document.querySelectorAll(".settings-nav-btn");
  settingsBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      settingsBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      const target = btn.getAttribute("data-target");
      document.querySelectorAll(".settings-card").forEach(card => {
        card.style.display = card.id === target ? "block" : "none";
      });
      showToast(`Switched settings view: ${btn.querySelector("span").innerText}`);
    });
  });

  // Profile Form submit
  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = profileInputName.value.trim();
    const email = profileInputEmail.value.trim();
    const avatar = profileInputAvatar.value.trim();

    if (!name || !email) {
      showToast("Profile name and email cannot be empty", "error");
      return;
    }

    // Update displays
    document.getElementById("sidebarName").innerText = name;
    document.getElementById("sidebarAvatar").src = avatar;
    document.getElementById("topbarName").innerText = name.split(" ")[0];
    document.getElementById("topbarAvatar").src = avatar;

    showToast("System administrator profile details updated", "success");
  });

  // Accent Color Picking
  accentPickerBubbles.forEach(bubble => {
    bubble.addEventListener("click", () => {
      accentPickerBubbles.forEach(b => b.classList.remove("active"));
      bubble.classList.add("active");
      
      const accent = bubble.getAttribute("data-accent");
      setAccentColorClass(accent);
      localStorage.setItem("omega-accent", accent);
      showToast(`Applied accent visual theme: ${accent.toUpperCase()}`);
      
      // Update charts because accent changes color parameters
      refreshAllCharts(users);
    });
  });

  // Toggles (Contrast, Motion, SMTP, Maintenance)
  contrastToggle.addEventListener("change", (e) => {
    if (e.target.checked) {
      bodyEl.style.setProperty("--border-color", "rgba(255, 255, 255, 0.16)");
      localStorage.setItem("omega-contrast", "true");
      showToast("High contrast boundaries enabled");
    } else {
      bodyEl.style.setProperty("--border-color", "rgba(255, 255, 255, 0.08)");
      localStorage.setItem("omega-contrast", "false");
      showToast("Standard contrast modes applied");
    }
  });

  motionToggle.addEventListener("change", (e) => {
    if (e.target.checked) {
      bodyEl.style.setProperty("--transition-smooth", "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)");
      localStorage.setItem("omega-motion", "true");
      showToast("Visual transitions and animations enabled");
    } else {
      bodyEl.style.setProperty("--transition-smooth", "none");
      localStorage.setItem("omega-motion", "false");
      showToast("Animations and transitions deactivated");
    }
  });

  maintenanceToggle.addEventListener("change", (e) => {
    if (e.target.checked) {
      showToast("Cluster maintenance mode is now ACTIVE", "warning");
    } else {
      showToast("Cluster returned online. Traffic streaming normal", "success");
    }
  });

  smtpToggle.addEventListener("change", (e) => {
    if (e.target.checked) {
      showToast("Automated email summaries enabled");
    } else {
      showToast("Daily SMTP digests paused", "warning");
    }
  });

  // API Key Toggle and Rotate
  let apiVisible = false;
  let currentKey = "pk_live_0f52d9a3b2c5e8f47a6d8c91a0f3d5e2";

  toggleApiKeyBtn.addEventListener("click", () => {
    apiVisible = !apiVisible;
    if (apiVisible) {
      apiKeyDisplay.innerText = currentKey;
      toggleApiKeyBtn.innerText = "HIDE";
    } else {
      apiKeyDisplay.innerText = "••••••••••••••••••••••••••••••••";
      toggleApiKeyBtn.innerText = "SHOW";
    }
  });

  rotateApiKeyBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to rotate this node's API credential keys? Old keys will immediately fail.")) {
      const hex = "0123456789abcdef";
      let key = "pk_live_";
      for (let i = 0; i < 32; i++) {
        key += hex[Math.floor(Math.random() * 16)];
      }
      currentKey = key;
      if (apiVisible) {
        apiKeyDisplay.innerText = currentKey;
      }
      showToast("API Access credentials rotated successfully", "success");
    }
  });

  // Analytics view action
  const exportBtn = document.getElementById("exportReportBtn");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      showToast("Assembling data metrics for export...", "info");
      exportBtn.disabled = true;
      exportBtn.style.opacity = "0.7";
      exportBtn.innerText = "Generating PDF...";
      
      setTimeout(() => {
        showToast("System performance report generated successfully!", "success");
        exportBtn.disabled = false;
        exportBtn.style.opacity = "1";
        exportBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px; height:16px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
          <span>Export Report</span>
        `;
        alert("Omega performance report successfully compiled and downloaded (simulated).");
      }, 2000);
    });
  }
}
