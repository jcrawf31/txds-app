import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabase = createClient(
  "https://haofevubmgoanhixshvc.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhhb2ZldnVibWdvYW5oaXhzaHZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMjM4MzcsImV4cCI6MjA5Njc5OTgzN30.3wBQIt6JJJW77gFZftMMLCfjzu1C0KxTwDfhVlEhl_U"
);

document.addEventListener("DOMContentLoaded", async function () {

  // ---------------------------------------------------------
  // AUTH CHECK
  // ---------------------------------------------------------
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    window.location.href = "login.html";
    return;
  }

  // ---------------------------------------------------------
  // FETCH JOBS FROM SUPABASE
  // ---------------------------------------------------------
  const { data: jobs, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase fetch error:", error);
    return;
  }

  // ---------------------------------------------------------
  // POPULATE JOBS TABLE
  // ---------------------------------------------------------
  const tableBody = document.querySelector(".jobs-table-body");
  tableBody.innerHTML = "";

  jobs.forEach(job => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${job.id}</td>
      <td>${job.clientName}</td>
      <td>${job.clientCity}</td>
      <td>${job.clientState}</td>
      <td>${job.status || "Pending"}</td>
      <td>${job.jobName}</td>
      <td>${formatCurrency(job.materialCost)}</td>
      <td>${formatPercent(job.materialMarkup)}</td>
      <td>${formatCurrency(job.labor)}</td>
      <td>${formatCurrency(job.totalBilled)}</td>
      <td>${job.scheduledEndDate || ""}</td>
    `;

    row.addEventListener("click", () => {
      localStorage.setItem("selectedJob", JSON.stringify(job));
      window.location.href = "job-details.html";
    });

    tableBody.appendChild(row);
  });

  // ---------------------------------------------------------
  // STATUS COUNTS
  // ---------------------------------------------------------
  const pendingCount = jobs.filter(j =>
    !j.scheduledStartDate &&
    !j.scheduledEndDate &&
    j.status !== "Complete"
  ).length;

  const scheduledCount = jobs.filter(j =>
    (j.scheduledStartDate || j.scheduledEndDate) &&
    j.status !== "Complete"
  ).length;

  const completedCount = jobs.filter(j =>
    j.status === "Complete"
  ).length;

  document.querySelector(".pending-count").textContent = pendingCount;
  document.querySelector(".scheduled-count").textContent = scheduledCount;
  document.querySelector(".completed-count").textContent = completedCount;

  // ---------------------------------------------------------
  // MONTH-TO-DATE INCOME
  // ---------------------------------------------------------
  const today = new Date();
  document.querySelector(".today-date").textContent = today.toLocaleDateString();

  const month = today.getMonth();
  const year = today.getFullYear();

  const monthJobs = jobs.filter(j => {
    if (j.status !== "Complete") return false;
    if (!j.scheduledEndDate) return false;

    const d = new Date(j.scheduledEndDate);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const mtdIncome = monthJobs.reduce((sum, j) => sum + j.totalBilled, 0);
  document.querySelector(".mtd-income").textContent = formatCurrency(mtdIncome);

  // ---------------------------------------------------------
  // INCOME CHART
  // ---------------------------------------------------------
  const ctx = document.getElementById("incomeChart");

  const dailyTotals = {};
  monthJobs.forEach(job => {
    const d = new Date(job.scheduledEndDate).getDate();
    dailyTotals[d] = (dailyTotals[d] || 0) + job.totalBilled;
  });

  const labels = Array.from({ length: 31 }, (_, i) => i + 1);
  const data = labels.map(day => dailyTotals[day] || 0);

  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Income",
        data,
        borderColor: "#ff7a00",
        backgroundColor: "rgba(255,122,0,0.2)",
        borderWidth: 3,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  // ---------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------
  function formatCurrency(num) {
    return Number(num || 0).toLocaleString("en-US", {
      style: "currency",
      currency: "USD"
    });
  }

  function formatPercent(num) {
    return `${(num * 100).toFixed(0)}%`;
  }

});
