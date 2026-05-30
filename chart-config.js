// Chart.js Configuration for Premium Admin Panel

let overviewChartInstance = null;
let roleDistributionChartInstance = null;
let analyticsConversionChartInstance = null;

// Mock data presets for different date ranges
const rangeData = {
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    traffic: [1200, 1900, 1500, 2400, 2200, 2800, 3100],
    signups: [80, 110, 95, 140, 130, 160, 195]
  },
  "30d": {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    traffic: [8500, 11200, 9800, 14300],
    signups: [420, 680, 520, 890]
  },
  "1y": {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    traffic: [32000, 38000, 42000, 41000, 47000, 56000, 58000, 62000, 71000, 80000, 85000, 98000],
    signups: [2100, 2600, 2900, 2800, 3200, 4100, 4200, 4500, 5200, 6100, 6400, 7800]
  }
};

// Helper to check current theme colors
function getThemeColors() {
  const isLight = document.body.classList.contains("light-theme");
  return {
    text: isLight ? "#64748b" : "#9ca3af",
    grid: isLight ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.05)",
    accent: getComputedStyle(document.body).getPropertyValue("--primary").trim() || "#3b82f6",
    accentGlow: getComputedStyle(document.body).getPropertyValue("--primary-glow").trim() || "rgba(59, 130, 246, 0.15)"
  };
}

export function initOverviewChart(range = "7d") {
  const ctx = document.getElementById("overviewChart");
  if (!ctx) return;

  const data = rangeData[range];
  const colors = getThemeColors();

  if (overviewChartInstance) {
    overviewChartInstance.destroy();
  }

  // Create gradient fills
  const trafficGradientCtx = ctx.getContext("2d");
  const trafficGrad = trafficGradientCtx.createLinearGradient(0, 0, 0, 300);
  trafficGrad.addColorStop(0, colors.accentGlow);
  trafficGrad.addColorStop(1, "rgba(59, 130, 246, 0)");

  overviewChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: data.labels,
      datasets: [
        {
          label: "Unique Visitors",
          data: data.traffic,
          borderColor: colors.accent,
          backgroundColor: trafficGrad,
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointBackgroundColor: colors.accent,
          pointHoverRadius: 6
        },
        {
          label: "Signups",
          data: data.signups,
          borderColor: "#10b981",
          backgroundColor: "transparent",
          tension: 0.3,
          borderWidth: 2,
          pointBackgroundColor: "#10b981",
          pointHoverRadius: 6,
          yAxisID: "y-signups"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: colors.text,
            font: { family: "Outfit" }
          }
        },
        tooltip: {
          padding: 12,
          fontFamily: "Outfit"
        }
      },
      scales: {
        x: {
          grid: { color: colors.grid },
          ticks: { color: colors.text, font: { family: "Outfit" } }
        },
        y: {
          grid: { color: colors.grid },
          ticks: { color: colors.text, font: { family: "Outfit" } }
        },
        "y-signups": {
          position: "right",
          grid: { drawOnChartArea: false },
          ticks: { color: colors.text, font: { family: "Outfit" } }
        }
      }
    }
  });
}

export function updateRoleDistributionChart(users) {
  const ctx = document.getElementById("roleDistributionChart");
  if (!ctx) return;

  const colors = getThemeColors();

  // Aggregate counts from current user list
  const counts = {
    "Administrator": 0,
    "Editor": 0,
    "Security Analyst": 0,
    "Viewer": 0
  };

  users.forEach(u => {
    if (counts[u.role] !== undefined) {
      counts[u.role]++;
    } else {
      counts["Viewer"]++; // Fallback
    }
  });

  if (roleDistributionChartInstance) {
    roleDistributionChartInstance.destroy();
  }

  roleDistributionChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: [
          colors.accent,
          "#8b5cf6",
          "#ef4444",
          "#10b981"
        ],
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: colors.text,
            font: { family: "Outfit" }
          }
        }
      },
      cutout: "70%"
    }
  });
}

export function initAnalyticsConversionChart() {
  const ctx = document.getElementById("analyticsConversionChart");
  if (!ctx) return;

  const colors = getThemeColors();

  if (analyticsConversionChartInstance) {
    analyticsConversionChartInstance.destroy();
  }

  analyticsConversionChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"],
      datasets: [
        {
          label: "API Operations Successful (x1000)",
          data: [42, 28, 85, 120, 105, 94],
          backgroundColor: colors.accent,
          borderRadius: 6
        },
        {
          label: "API Rate-Limit Throttle Count",
          data: [1, 0, 4, 18, 9, 3],
          backgroundColor: "#f59e0b",
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: colors.text,
            font: { family: "Outfit" }
          }
        }
      },
      scales: {
        x: {
          grid: { color: colors.grid },
          ticks: { color: colors.text, font: { family: "Outfit" } }
        },
        y: {
          grid: { color: colors.grid },
          ticks: { color: colors.text, font: { family: "Outfit" } }
        }
      }
    }
  });
}

// Redraws all charts when accent or theme color configuration is modified
export function refreshAllCharts(currentUsersList) {
  const activeTab = document.querySelector(".nav-link.active");
  const view = activeTab ? activeTab.getAttribute("data-view") : "dashboard";
  
  if (view === "dashboard") {
    const activeRangeBtn = document.querySelector(".segmented-btn.active");
    const activeRange = activeRangeBtn ? activeRangeBtn.getAttribute("data-range") : "7d";
    initOverviewChart(activeRange);
    updateRoleDistributionChart(currentUsersList);
  } else if (view === "analytics") {
    initAnalyticsConversionChart();
  }
}
