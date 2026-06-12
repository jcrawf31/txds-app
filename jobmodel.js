// ---------------------------------------------------------
// TXDS Job Data Model
// ---------------------------------------------------------

export const JobModel = {
  // Create a new job object from form data
  create(data) {
    return {
      jobId: this.generateJobId(),
      createdDate: new Date().toLocaleDateString(),

      // Client Info
      clientName: data.clientName || "",
      clientAddress: data.clientAddress || "",
      clientCity: data.clientCity || "",
      clientState: data.clientState || "",
      clientZip: data.clientZip || "",
      clientPhone: data.clientPhone || "",
      clientEmail: data.clientEmail || "",

      // Job Info
      jobName: data.jobName || "",
      jobDescription: data.jobDescription || "",
      photos: data.photos || [],

      // Materials
      materialCost: data.materialCost || 0,
      materialMarkup: data.materialMarkup || 0, // decimal (0.15 = 15%)

      // Labor
      labor: data.labor || 0,

      // Totals
      total: (data.materialCost || 0) + (data.labor || 0),

      // Scheduling
      scheduledStartDate: data.scheduledStartDate || "",
      scheduledEndDate: data.scheduledEndDate || "",

      // Status
      status: this.determineStatus(data)
    };
  },

  // Determine job status based on scheduling + completion
  determineStatus(data) {
    if (data.status === "Complete") return "Complete";
    if (data.scheduledStartDate || data.scheduledEndDate) return "Scheduled";
    return "Pending";
  },

  // Generate a unique job ID
  generateJobId() {
    return String(Date.now()).slice(-6);
  }
};

// ---------------------------------------------------------
// TXDS Job Storage Manager (CRUD)
// ---------------------------------------------------------

export const JobStore = {
  key: "jobs",

  getAll() {
    return JSON.parse(localStorage.getItem(this.key)) || [];
  },

  saveAll(jobs) {
    localStorage.setItem(this.key, JSON.stringify(jobs));
  },

  add(job) {
    const jobs = this.getAll();
    jobs.push(job);
    this.saveAll(jobs);
  },

  update(jobId, updates) {
    const jobs = this.getAll();
    const index = jobs.findIndex(j => j.jobId === jobId);
    if (index !== -1) {
      jobs[index] = { ...jobs[index], ...updates };
      this.saveAll(jobs);
    }
  },

  delete(jobId) {
    const jobs = this.getAll().filter(j => j.jobId !== jobId);
    this.saveAll(jobs);
  }
};

// ---------------------------------------------------------
// Optional: Seed Test Jobs
// ---------------------------------------------------------

export function seedTestJobs() {
  const sample = [
    {
      jobId: "0001",
      createdDate: "06/01/2026",
      clientName: "Karen Dillon",
      clientAddress: "123 Main St",
      clientCity: "Temperance",
      clientState: "MI",
      clientZip: "48182",
      clientPhone: "555-1234",
      clientEmail: "karen@example.com",
      jobName: "Hang Shutter",
      jobDescription: "Install exterior shutters",
      photos: [],
      materialCost: 0,
      materialMarkup: 0.15,
      labor: 50,
      total: 50,
      scheduledStartDate: "06/12/2026",
      scheduledEndDate: "06/13/2026",
      status: "Scheduled"
    }
  ];

  localStorage.setItem("jobs", JSON.stringify(sample));
}
