import { Request, Response } from "express";
import Query from "../../models/query.model";
import { User } from "../../models/user.model";

// Category color mapping (update as needed)
const categoryColors: Record<string, string> = {
  "startup": "#3b82f6",
  "property dispute": "#10b981",
  "Legal aid": "#f59e0b",
  "miscellaneous": "#ef4444",
  "ADR": "#8b5cf6"
};

// Helper: Get date X days ago
function getDateDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    // Fetch all queries and users
    const [queries, users] = await Promise.all([Query.find(), User.find()]);

    // ---- QUERIES ----
    const totalQueries = queries.length;

    // Month labels for last 6 months
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: date.toLocaleString("default", { month: "short" }),
        year: date.getFullYear(),
        month: date.getMonth(),
      });
    }

    // Query Trends
    const queryTrends = months.map(({ label, year, month }) => {
      const submitted = queries.filter(q => {
        const d = q.createdAt ? new Date(q.createdAt) : null;
        return d && d.getFullYear() === year && d.getMonth() === month;
      }).length;
      const resolved = queries.filter(q => {
        if (q.status !== "answered" && q.status !== "closed") return false;
        const d = q.updatedAt ? new Date(q.updatedAt) : null;
        return d && d.getFullYear() === year && d.getMonth() === month;
      }).length;
      return { month: label, queries: submitted, resolved };
    });

    // Query Categories
    const categoryMap: { [k: string]: number } = {};
    queries.forEach(q => {
      if (!q.issueCategory) return;
      categoryMap[q.issueCategory] = (categoryMap[q.issueCategory] || 0) + 1;
    });
    const categoryData = Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value,
      color: categoryColors[name] || "#8884d8",
    }));

    // Cases resolved
    const casesResolved = queries.filter(q => q.status === "answered" || q.status === "closed").length;

    // Resolution rate
    const resolutionRate = totalQueries === 0 ? 0 : (casesResolved / totalQueries) * 100;

    // ---- USERS ----

    // User Growth
    const userGrowth = months.map(({ label, year, month }) => {
      const count = users.filter(u => {
        const d = u.createdAt ? new Date(u.createdAt) : null;
        return d && d.getFullYear() === year && d.getMonth() === month;
      }).length;
      return { month: label, users: count };
    });

    // Active users (lastActive within 30 days)
    const activeSince = getDateDaysAgo(30);
    const activeUsers = users.filter(u => u.lastActive && new Date(u.lastActive) >= activeSince).length;

    // ---- STATIC ----
    const userSatisfaction = 95; // %
    const platformUptime = "24/7";

    // ---- RESPONSE ----
    res.json({
      totalQueries,
      queryTrends,
      categoryData,
      activeUsers,
      userGrowth,
      resolutionRate: resolutionRate.toFixed(1) + "%",
      casesResolved,
      userSatisfaction: userSatisfaction + "%",
      platformUptime,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch analytics", error: err instanceof Error ? err.message : err });
  }
};