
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


/* ==================================
   QUANTUM CIRCUIT BUILDER
   ADVANCED MANUAL GATE PLACEMENT
================================== */

let quantumCircuit = [];

const QUANTUM_API =
    "https://naresh-quantum-lab.onrender.com/api/quantum-circuit";

const circuitQubits = document.getElementById("circuitQubits");
const circuitWorkspace = document.getElementById("circuitWorkspace");
const circuitResults = document.getElementById("circuitResults");

let selectedQubit = 0;

// Create manual qubit selector
if (circuitWorkspace && circuitQubits) {
    const controls = document.createElement("div");
    controls.id = "gatePlacementControls";
    controls.style.cssText =
        "display:flex;gap:12px;align-items:center;" +
        "flex-wrap:wrap;margin-bottom:18px;padding:12px;" +
        "background:rgba(145,120,255,0.08);" +
        "border-radius:10px;";

    controls.innerHTML = `
        <label for="targetQubit"
        style="font-weight:bold;color:inherit;">
            Target Qubit:
        </label>

        <select id="targetQubit"
        style="padding:9px;border-radius:7px;
        background:#20283a;color:white;
        border:1px solid #9274ff;">
        </select>

        <span style="color:#9274ff;font-size:13px;">
            Select a qubit before adding gates
        </span>
    `;

    circuitWorkspace.parentNode.insertBefore(
        controls,
        circuitWorkspace
    );
}

const targetQubitSelect =
    document.getElementById("targetQubit");

// Update qubit selector
function updateQubitSelector() {
    if (!targetQubitSelect || !circuitQubits) return;

    const count = Number(circuitQubits.value);

    targetQubitSelect.innerHTML = "";

    for (let i = 0; i < count; i++) {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = `q${i}`;

        targetQubitSelect.appendChild(option);
    }

    selectedQubit = Math.min(selectedQubit, count - 1);
    targetQubitSelect.value = selectedQubit;
}

if (targetQubitSelect) {
    targetQubitSelect.addEventListener("change", () => {
        selectedQubit = Number(targetQubitSelect.value);
    });
}

// Render circuit
function renderQuantumCircuit() {
    if (!circuitWorkspace || !circuitQubits) return;

    const numberOfQubits = Number(circuitQubits.value);

    circuitWorkspace.innerHTML = "";

    for (let q = 0; q < numberOfQubits; q++) {
        const row = document.createElement("div");
        row.className = "circuit-row";

        const label = document.createElement("div");
        label.className = "qubit-label";
        label.textContent = `q${q}:`;

        row.appendChild(label);

        quantumCircuit.forEach(operation => {
            const wire = document.createElement("div");
            wire.className = "circuit-wire";

            if (
                operation.name !== "CNOT" &&
                operation.qubit === q
            ) {
                const gate = document.createElement("div");
                gate.className = "circuit-gate";
                gate.textContent = operation.name;
                wire.appendChild(gate);
            }

            if (operation.name === "CNOT") {
                if (operation.control === q) {
                    const control = document.createElement("div");
                    control.className = "circuit-gate";
                    control.textContent = "●";
                    wire.appendChild(control);
                }

                if (operation.target === q) {
                    const target = document.createElement("div");
                    target.className = "circuit-gate";
                    target.textContent = "⊕";
                    wire.appendChild(target);
                }
            }

            row.appendChild(wire);
        });

        circuitWorkspace.appendChild(row);
    }
}

// Add quantum gates manually
document.querySelectorAll(".gate-btn").forEach(button => {

    button.addEventListener("click", () => {

        const gateName = button.dataset.gate;
        const numberOfQubits = Number(circuitQubits.value);

        if (!numberOfQubits || numberOfQubits < 1) {
            alert("Please select the number of qubits.");
            return;
        }

        // CNOT gate
        if (gateName === "CNOT") {

            if (numberOfQubits < 2) {
                alert("CNOT requires at least 2 qubits.");
                return;
            }

            const controlInput = prompt(
                `Enter CONTROL qubit (0 to ${numberOfQubits - 1}):`
            );

            if (controlInput === null || controlInput.trim() === "") {
                return;
            }

            const control = Number(controlInput);

            if (
                !Number.isInteger(control) ||
                control < 0 ||
                control >= numberOfQubits
            ) {
                alert("Invalid control qubit.");
                return;
            }

            const targetInput = prompt(
                `Enter TARGET qubit (0 to ${numberOfQubits - 1}):`
            );

            if (targetInput === null || targetInput.trim() === "") {
                return;
            }

            const target = Number(targetInput);

            if (
                !Number.isInteger(target) ||
                target < 0 ||
                target >= numberOfQubits ||
                target === control
            ) {
                alert("Invalid target qubit.");
                return;
            }

            quantumCircuit.push({
                name: "CNOT",
                control: control,
                target: target
            });

        } else {

            // Add gate to manually selected qubit
            const qubit = Number(targetQubitSelect.value);

            quantumCircuit.push({
                name: gateName,
                qubit: qubit
            });
        }

        renderQuantumCircuit();

        if (circuitResults) {
            circuitResults.textContent =
                `${gateName} gate added successfully.\n` +
                `Target: ${gateName === "CNOT"
                    ? `q${quantumCircuit[quantumCircuit.length - 1].control} → q${quantumCircuit[quantumCircuit.length - 1].target}`
                    : `q${selectedQubit}`}\n` +
                `Total operations: ${quantumCircuit.length}`;
        }
    });
});

// Change qubit count
if (circuitQubits) {
    circuitQubits.addEventListener("change", () => {

        quantumCircuit = [];
        selectedQubit = 0;

        updateQubitSelector();
        renderQuantumCircuit();

        if (circuitResults) {
            circuitResults.textContent =
                "New circuit configuration ready.";
        }
    });
}

// Clear circuit
const clearCircuitButton =
    document.getElementById("clearCircuit");

if (clearCircuitButton) {
    clearCircuitButton.addEventListener("click", () => {

        quantumCircuit = [];

        renderQuantumCircuit();

        if (circuitResults) {
            circuitResults.textContent = "Circuit cleared.";
        }
    });
}

// Run circuit using Qiskit backend
const runCircuitButton =
    document.getElementById("runCircuit");

if (runCircuitButton) {

    runCircuitButton.addEventListener("click", async () => {

        if (quantumCircuit.length === 0) {
            alert("Please add at least one quantum gate.");
            return;
        }

        circuitResults.textContent =
            "Running quantum circuit on Qiskit simulator...";

        runCircuitButton.disabled = true;

        try {

            const operations = quantumCircuit.map(operation => {

                if (operation.name === "CNOT") {
                    return {
                        gate: "CNOT",
                        control: operation.control,
                        target: operation.target
                    };
                }

                return {
                    gate: operation.name,
                    qubit: operation.qubit
                };
            });

            const response = await fetch(QUANTUM_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    qubits: Number(circuitQubits.value),
                    shots: 1000,
                    operations: operations
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error || "Simulation failed."
                );
            }

            circuitResults.textContent =
                "QUANTUM SIMULATION SUCCESSFUL\n\n" +
                "Engine: " + data.engine + "\n" +
                "Qubits: " + data.qubits + "\n" +
                "Shots: " + data.shots + "\n" +
                "Gate Operations: " + data.gate_count + "\n\n" +
                "MEASUREMENT COUNTS\n" +
                JSON.stringify(data.counts, null, 2) +
                "\n\nPROBABILITIES\n" +
                JSON.stringify(data.probabilities, null, 2) +
                "\n\nCIRCUIT DIAGRAM\n" +
                data.circuit;

        } catch (error) {

            circuitResults.textContent =
                "SIMULATION ERROR\n\n" + error.message;

        } finally {

            runCircuitButton.disabled = false;
        }
    });
}

// Initialize circuit builder
updateQubitSelector();
renderQuantumCircuit();

/* ==================================
   ADVANCED CIRCUIT VIEWER CONTROLS
================================== */

const circuitOutput = document.getElementById("circuitResults");

const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const zoomLevel = document.getElementById("zoomLevel");

const copyCircuitButton = document.getElementById("copyCircuit");
const downloadCircuitButton = document.getElementById("downloadCircuit");
const fullscreenCircuitButton =
    document.getElementById("fullscreenCircuit");

let circuitZoom = 13;

// Update zoom
function updateCircuitZoom() {
    if (!circuitOutput) return;

    circuitOutput.style.fontSize = circuitZoom + "px";

    if (zoomLevel) {
        zoomLevel.textContent =
            Math.round((circuitZoom / 13) * 100) + "%";
    }
}

// Zoom In
if (zoomInButton) {
    zoomInButton.addEventListener("click", () => {
        circuitZoom = Math.min(circuitZoom + 2, 25);
        updateCircuitZoom();
    });
}

// Zoom Out
if (zoomOutButton) {
    zoomOutButton.addEventListener("click", () => {
        circuitZoom = Math.max(circuitZoom - 2, 7);
        updateCircuitZoom();
    });
}

// Get only the circuit diagram
function getCircuitDiagram() {
    if (!circuitOutput) return "";

    const result = circuitOutput.textContent;
    const marker = "CIRCUIT DIAGRAM";

    const position = result.indexOf(marker);

    if (position === -1) {
        return "";
    }

    return result.substring(position).trim();
}

// Copy circuit diagram
if (copyCircuitButton) {
    copyCircuitButton.addEventListener("click", async () => {
        const diagram = getCircuitDiagram();

        if (!diagram) {
            alert("No circuit diagram available. Run a circuit first.");
            return;
        }

        try {
            await navigator.clipboard.writeText(diagram);

            copyCircuitButton.textContent = "Copied!";

            setTimeout(() => {
                copyCircuitButton.textContent = "Copy Diagram";
            }, 2000);

        } catch (error) {
            alert("Copy failed. Please check browser permissions.");
        }
    });
}

// Download circuit diagram
if (downloadCircuitButton) {
    downloadCircuitButton.addEventListener("click", () => {
        const diagram = getCircuitDiagram();

        if (!diagram) {
            alert("No circuit diagram available. Run a circuit first.");
            return;
        }

        const file = new Blob(
            [diagram],
            { type: "text/plain;charset=utf-8" }
        );

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = "naresh-quantum-circuit.txt";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    });
}

// Full-screen circuit viewer
if (fullscreenCircuitButton && circuitOutput) {
    fullscreenCircuitButton.addEventListener("click", async () => {
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else {
                await circuitOutput.requestFullscreen();
            }
        } catch (error) {
            alert("Full-screen mode is not available.");
        }
    });
}

// Initialize zoom
updateCircuitZoom();
