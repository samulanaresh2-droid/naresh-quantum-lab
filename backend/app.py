
from flask import Flask, request, jsonify
from flask_cors import CORS
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
import traceback

app = Flask(__name__)
CORS(app)

simulator = AerSimulator(method="matrix_product_state")


@app.route("/")
def home():
    return "Naresh Quantum Lab API is Running!"


# =====================================
# QUANTUM RANDOM NUMBER GENERATOR
# =====================================

@app.route("/api/quantum-random", methods=["POST"])
def quantum_random():
    try:
        data = request.get_json(silent=True) or {}

        qubits = int(data.get("qubits", 8))
        shots = int(data.get("shots", 1000))

        if not 1 <= qubits <= 128:
            return jsonify({"error": "Qubits must be between 1 and 128"}), 400

        if not 1 <= shots <= 10000:
            return jsonify({"error": "Shots must be between 1 and 10000"}), 400

        circuit = QuantumCircuit(qubits, qubits)

        for q in range(qubits):
            circuit.h(q)

        circuit.measure(range(qubits), range(qubits))

        compiled = transpile(circuit, simulator)

        result = simulator.run(
            compiled,
            shots=shots,
            memory=True
        ).result()

        memory = result.get_memory()
        counts = result.get_counts()

        return jsonify({
            "success": True,
            "engine": "Qiskit Aer",
            "qubits": qubits,
            "shots": shots,
            "sample_results": memory[:20],
            "unique_outcomes": len(counts),
            "counts": counts
        })

    except Exception as error:
        traceback.print_exc()
        return jsonify({"error": str(error)}), 500


# =====================================
# QUANTUM CIRCUIT SIMULATOR
# =====================================

@app.route("/api/quantum-circuit", methods=["POST"])
def quantum_circuit():
    try:
        data = request.get_json(silent=True) or {}

        qubits = int(data.get("qubits", 2))
        shots = int(data.get("shots", 1000))
        operations = data.get("operations", [])

        if not 1 <= qubits <= 8:
            return jsonify({"error": "Qubits must be between 1 and 8"}), 400

        if not 1 <= shots <= 10000:
            return jsonify({"error": "Shots must be between 1 and 10000"}), 400

        if not isinstance(operations, list) or len(operations) > 100:
            return jsonify({"error": "Maximum 100 gate operations allowed"}), 400

        circuit = QuantumCircuit(qubits, qubits)

        allowed_gates = {
            "H": circuit.h,
            "X": circuit.x,
            "Y": circuit.y,
            "Z": circuit.z,
            "S": circuit.s,
            "T": circuit.t
        }

        for operation in operations:
            if not isinstance(operation, dict):
                return jsonify({"error": "Invalid gate operation"}), 400

            gate = str(operation.get("gate", "")).upper()

            if gate == "CNOT":
                control = int(operation.get("control", -1))
                target = int(operation.get("target", -1))

                if not (0 <= control < qubits and 0 <= target < qubits):
                    return jsonify({"error": "Invalid CNOT qubit"}), 400

                if control == target:
                    return jsonify({"error": "CNOT control and target must differ"}), 400

                circuit.cx(control, target)

            elif gate in allowed_gates:
                qubit = int(operation.get("qubit", -1))

                if not 0 <= qubit < qubits:
                    return jsonify({"error": "Invalid qubit index"}), 400

                allowed_gates[gate](qubit)

            else:
                return jsonify({"error": f"Unsupported gate: {gate}"}), 400

        circuit.measure(range(qubits), range(qubits))

        compiled = transpile(circuit, simulator)

        result = simulator.run(
            compiled,
            shots=shots
        ).result()

        counts = result.get_counts()

        probabilities = {
            state: round(count / shots, 4)
            for state, count in counts.items()
        }

        return jsonify({
            "success": True,
            "engine": "Qiskit Aer",
            "qubits": qubits,
            "shots": shots,
            "gate_count": len(operations),
            "counts": counts,
            "probabilities": probabilities,
            "circuit": str(circuit.draw(output="text"))
        })

    except (ValueError, TypeError) as error:
        return jsonify({"error": f"Invalid input: {str(error)}"}), 400

    except Exception as error:
        traceback.print_exc()
        return jsonify({"error": str(error)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
