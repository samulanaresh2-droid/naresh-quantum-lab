
document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector(".sidebar");
  const menuToggle = document.getElementById("menuToggle");
  const pageTitle = document.getElementById("pageTitle");
  const themeToggle = document.getElementById("themeToggle");

  // Dashboard navigation
  function showPage(pageName) {
    const pages = document.querySelectorAll(".page");
    const links = document.querySelectorAll(".nav-link");

    pages.forEach(page => {
      page.style.display = page.id === pageName ? "block" : "none";
    });

    links.forEach(link => {
      link.classList.toggle(
        "active",
        link.dataset.page === pageName
      );
    });

    const activeLink = document.querySelector(
      `.nav-link[data-page="${pageName}"]`
    );

    if (pageTitle) {
      pageTitle.textContent = activeLink
        ? activeLink.textContent.trim()
        : pageName;
    }

    if (sidebar) sidebar.classList.remove("open");
  }

  document.querySelectorAll(".nav-link[data-page]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      showPage(link.dataset.page);
    });
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
      showPage(button.dataset.go);
    });
  });

  // Mobile sidebar
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
  }

  // Theme toggle
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("light-theme");

      const isLight = document.body.classList.contains("light-theme");
      localStorage.setItem("nqlTheme", isLight ? "light" : "dark");
    });
  }

  // Restore saved theme
  if (localStorage.getItem("nqlTheme") === "light") {
    document.body.classList.add("light-theme");
  }

  // Dashboard statistics
  const stats = {
    totalExperiments: 0,
    totalCircuits: 0,
    totalSimulations: 0,
    totalProjects: 0
  };

  Object.entries(stats).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });

  // Quantum engine connection status
  const engineStatus = document.getElementById("engineStatus");

  if (engineStatus) {
    engineStatus.textContent = "Backend not connected yet";
  }

  // Activity chart (illustrative demo data)
  const chartCanvas = document.getElementById("activityChart");

  if (chartCanvas && typeof Chart !== "undefined") {
    new Chart(chartCanvas, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Demo simulations",
          data: [4, 7, 5, 9, 6, 11, 8],
          borderColor: "#9b7bff",
          backgroundColor: "rgba(155, 123, 255, 0.15)",
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: "#cbd5e1"
            }
          }
        },
        scales: {
          x: {
            ticks: { color: "#94a3b8" },
            grid: { color: "rgba(148,163,184,0.08)" }
          },
          y: {
            beginAtZero: true,
            ticks: { color: "#94a3b8" },
            grid: { color: "rgba(148,163,184,0.08)" }
          }
        }
      }
    });
  }

// ===================================
// QUANTUM RANDOM GENERATOR
// ===================================

const generateButton = document.getElementById("generateQuantum");
const quantumOutput = document.getElementById("quantumOutput");
const quantumStatus = document.getElementById("quantumStatus");
const copyButton = document.getElementById("copyQuantum");

let quantumChart = null;

if (generateButton) {
    generateButton.addEventListener("click", async () => {

        const qubits = Number(document.getElementById("qubitCount").value);
        const shots = Number(document.getElementById("shotCount").value);
        const mode = document.getElementById("simulationMode").value;

        if (!Number.isInteger(qubits) || qubits < 1 || qubits > 128) {
            alert("Please select between 1 and 128 qubits.");
            return;
        }

        if (
            (mode === "standard" && qubits > 32) ||
            (mode === "advanced" && (qubits < 33 || qubits > 64)) ||
            (mode === "research" && qubits < 65)
        ) {
            alert("Selected qubits do not match the simulation mode.");
            return;
        }

        quantumStatus.textContent = "Running local demo simulation...";
        quantumOutput.textContent = "Generating...";

        
        generateButton.disabled = true;
        generateButton.textContent = "Running Qiskit...";

        quantumStatus.textContent = "Connecting to Qiskit backend...";
        quantumOutput.textContent = "Please wait...";

        try {
            const response = await fetch(
                "https://naresh-quantum-lab.onrender.com/api/quantum-random",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        qubits: qubits,
                        shots: shots
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Backend error");
            }

            quantumOutput.textContent =
                "Engine: " + data.engine +
                "\nQubits: " + data.qubits +
                "\nShots: " + data.shots +
                "\nUnique outcomes: " + data.unique_outcomes +
                "\n\nSample results:\n" +
                data.sample_results.join("\n");

            quantumStatus.textContent =
                "Qiskit simulation completed successfully.";

            const labels = Object.keys(data.counts).slice(0, 15);
            const values = labels.map(key => data.counts[key]);

            const canvas = document.getElementById("quantumChart");

            if (canvas && typeof Chart !== "undefined") {
                if (quantumChart) quantumChart.destroy();

                quantumChart = new Chart(canvas, {
                    type: "bar",
                    data: {
                        labels: labels,
                        datasets: [{
                            label: "Measurement frequency",
                            data: values,
                            backgroundColor: "#9274ff"
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false
                    }
                });
            }

        } catch (error) {
            quantumStatus.textContent =
                "Backend connection failed: " + error.message;

            quantumOutput.textContent =
                "Check that your Flask server is running.";
        } finally {
            generateButton.disabled = false;
            generateButton.textContent = "Generate Quantum Numbers";
        }

        // Display outcome frequencies
        const labels = Object.keys(counts).slice(0, 15);
        const values = labels.map(key => counts[key]);

        const canvas = document.getElementById("quantumChart");

        if (canvas && typeof Chart !== "undefined") {
            if (quantumChart) quantumChart.destroy();

            quantumChart = new Chart(canvas, {
                type: "bar",
                data: {
                    labels: labels,
                    datasets: [{
                        label: "Measurement frequency",
                        data: values,
                        backgroundColor: "#9274ff"
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: { color: "#cbd5e1" }
                        }
                    },
                    scales: {
                        x: {
                            ticks: { color: "#cbd5e1" }
                        },
                        y: {
                            beginAtZero: true,
                            ticks: { color: "#cbd5e1" }
                        }
                    }
                }
            });
        }
    });
}

if (copyButton) {
    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(
                quantumOutput.textContent
            );
            alert("Results copied!");
        } catch (error) {
            alert("Copy not available in this browser.");
        }
    });
}

  // Open dashboard by default
  showPage("dashboard");
});
