// Mock Data for Premium Admin Panel UI

export const initialUsers = [
  {
    id: "USR-001",
    name: "Alexander Wright",
    email: "alexander.w@omega.dev",
    role: "Administrator",
    status: "Active",
    joinedDate: "2025-01-15",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "USR-002",
    name: "Marcus Vance",
    email: "marcus.v@omega.dev",
    role: "Editor",
    status: "Active",
    joinedDate: "2025-02-10",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "USR-003",
    name: "Elena Rostova",
    email: "elena.r@omega.dev",
    role: "Security Analyst",
    status: "Active",
    joinedDate: "2025-03-01",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "USR-004",
    name: "Derrick Kim",
    email: "derrick.k@omega.dev",
    role: "Viewer",
    status: "Suspended",
    joinedDate: "2025-03-24",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "USR-005",
    name: "Sofia Thorne",
    email: "sofia.t@omega.dev",
    role: "Editor",
    status: "Inactive",
    joinedDate: "2025-04-12",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "USR-006",
    name: "Lucas Mercer",
    email: "lucas.m@omega.dev",
    role: "Viewer",
    status: "Active",
    joinedDate: "2025-04-30",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80"
  },
  {
    id: "USR-007",
    name: "Aria Chen",
    email: "aria.c@omega.dev",
    role: "Administrator",
    status: "Active",
    joinedDate: "2025-05-02",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80"
  }
];

export const initialActivities = [
  {
    id: "ACT-101",
    user: "Alexander Wright",
    action: "Updated general system configuration settings",
    category: "system",
    time: "10 mins ago"
  },
  {
    id: "ACT-102",
    user: "Elena Rostova",
    action: "Blocked suspicious IP address (198.51.100.42)",
    category: "security",
    time: "45 mins ago"
  },
  {
    id: "ACT-103",
    user: "Marcus Vance",
    action: "Published new release notes document",
    category: "content",
    time: "2 hours ago"
  },
  {
    id: "ACT-104",
    user: "Derrick Kim",
    action: "Failed login attempt (Incorrect security code)",
    category: "security",
    time: "4 hours ago"
  },
  {
    id: "ACT-105",
    user: "Aria Chen",
    action: "Added user Aria Chen to Administrators group",
    category: "users",
    time: "1 day ago"
  }
];

export const staticMetrics = {
  activeUsers: { value: "1,248", change: "+12.4%", trend: "up" },
  dailySignups: { value: "142", change: "+8.2%", trend: "up" },
  systemLoad: { value: "32.4%", change: "-2.1%", trend: "down" },
  activeAlerts: { value: "3", change: "0%", trend: "flat" }
};

export const sampleLogs = [
  { level: "info", category: "Auth", message: "User session authenticated successfully for USR-001" },
  { level: "info", category: "Database", message: "Connection pool scaled up to 15 connections" },
  { level: "warning", category: "API", message: "API Gateway rate limit reached for client IP 203.0.113.11" },
  { level: "info", category: "Billing", message: "Recurring invoice subscription processed for client #9382" },
  { level: "error", category: "Deployment", message: "Static file distribution CDN failed synchronization for edge cluster EU-West" },
  { level: "info", category: "Cache", message: "Redis memory cache optimized. Freed up 142.6MB" },
  { level: "warning", category: "Security", message: "Multiple unauthorized attempts on SSH port 22 from 198.51.100.74" },
  { level: "info", category: "Scheduler", message: "Cron database backup job completed in 14.8 seconds" },
  { level: "error", category: "Auth", message: "Invalid signature validation on OAuth callback token" },
  { level: "info", category: "System", message: "Garbage collection execution: reclaimed 18.2MB memory" }
];
