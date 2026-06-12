import { JobStore } from "./jobModel.js";

document.addEventListener("DOMContentLoaded", function () {

  // ---------------------------------------------------------
  // LOAD JOBS FROM JOBSTORE
  // ---------------------------------------------------------
  const jobs = JobStore.getAll();

  // ---------------------------------------------------------
  // POPULATE JOBS TABLE
  // ---------------------------------------------------------
  const tableBody = document.querySelector(".jobs-table-body");
  tableBody.innerHTML = "";

  jobs.forEach(job => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${job.jobId}</td>
      <td>${job.clientName}</td>
      <td>${job.clientCity}</td>
      <td>${job.clientState}</td>
      <td>${job.status}</td>
      <td>${job.jobName}</td>
      <td>${formatCurrency(job.materialCost)}</td>
      <td>${formatPercent(job.materialMarkup)}</td>
      <td>${formatCurrency(job.labor)}</td>
      <td>${formatCurrency(job.total)}</td>
      <td>${job.scheduledEndDate || ""}</td>
    `;

    // Click → Job Details Page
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

  const mtdIncome = monthJobs.reduce((sum, j) => sum + j.total, 0);
  document.querySelector(".mtd-income").textContent = formatCurrency(mtdIncome);

  // ---------------------------------------------------------
  // INCOME CHART
  // ---------------------------------------------------------
  const ctx = document.getElementById("incomeChart");

  const dailyTotals = {};
  monthJobs.forEach(job => {
    const d = new Date(job.scheduledEndDate).getDate();
    dailyTotals[d] = (dailyTotals[d] || 0) + job.total;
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
    return num.toLocaleString("en-US", {
      style: "currency",
      currency: "USD"
    });
  }

  function formatPercent(num) {
    return `${(num * 100).toFixed(0)}%`;
  }

});
