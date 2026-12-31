
from flask import Flask, request, jsonify
from flask_cors import CORS
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
import traceback
import math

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
            return jsonify({"error": "Invalid shots"}), 400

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
            return jsonify({"error": "Invalid shots"}), 400

        if not isinstance(operations, list) or len(operations) > 100:
            return jsonify({"error": "Maximum 100 operations allowed"}), 400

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
                    return jsonify({
                        "error": "Control and target must differ"
                    }), 400

                circuit.cx(control, target)

            elif gate in allowed_gates:

                qubit = int(operation.get("qubit", -1))

                if not 0 <= qubit < qubits:
                    return jsonify({"error": "Invalid qubit index"}), 400

                allowed_gates[gate](qubit)

            else:
                return jsonify({
                    "error": f"Unsupported gate: {gate}"
                }), 400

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


# =====================================
# QUANTUM TELEPORTATION ENGINE
# =====================================

@app.route("/api/quantum-teleportation", methods=["POST"])
def quantum_teleportation():

    try:
        data = request.get_json(silent=True) or {}

        theta = float(data.get("theta", 1.57079632679))
        phi = float(data.get("phi", 0.0))
        shots = int(data.get("shots", 1000))

        if not math.isfinite(theta) or not math.isfinite(phi):
            return jsonify({
                "error": "Angles must be finite numbers"
            }), 400

        if not 1 <= shots <= 10000:
            return jsonify({
                "error": "Shots must be between 1 and 10000"
            }), 400

        # Three qubits:
        # q0 = Alice original state
        # q1 = Alice entangled qubit
        # q2 = Bob entangled qubit
        #
        # Three classical bits:
        # c0 = Alice q0 measurement
        # c1 = Alice q1 measurement
        # c2 = Bob verification measurement

        circuit = QuantumCircuit(3, 3)

        # ---------------------------------
        # STEP 1: Prepare Alice's state
        # ---------------------------------

        circuit.ry(theta, 0)
        circuit.rz(phi, 0)

        # ---------------------------------
        # STEP 2: Create Bell pair
        # ---------------------------------

        circuit.h(1)
        circuit.cx(1, 2)

        # ---------------------------------
        # STEP 3: Alice's Bell operations
        # ---------------------------------

        circuit.cx(0, 1)
        circuit.h(0)

        # ---------------------------------
        # STEP 4: Alice's measurements
        # ---------------------------------

        circuit.measure(0, 0)
        circuit.measure(1, 1)

        # ---------------------------------
        # STEP 5: Bob's conditional X
        # If Alice's q1 result is 1
        # ---------------------------------

        with circuit.if_test((circuit.clbits[1], 1)):
            circuit.x(2)

        # ---------------------------------
        # STEP 6: Bob's conditional Z
        # If Alice's q0 result is 1
        # ---------------------------------

        with circuit.if_test((circuit.clbits[0], 1)):
            circuit.z(2)

        # ---------------------------------
        # STEP 7: Verify Bob's state
        #
        # Undo Alice's preparation:
        # U = RZ(phi) RY(theta)
        # U-dagger = RY(-theta) RZ(-phi)
        # ---------------------------------

        circuit.rz(-phi, 2)
        circuit.ry(-theta, 2)

        # Measure Bob's recovered state.
        # Expected result is 0.
        circuit.measure(2, 2)

        # ---------------------------------
        # STEP 8: Execute Qiskit simulation
        # ---------------------------------

        compiled = transpile(
            circuit,
            simulator
        )

        result = simulator.run(
            compiled,
            shots=shots
        ).result()

        counts = result.get_counts()

        # Qiskit displays classical bits as c2 c1 c0.
        # Bob verification bit is the leftmost bit.

        success_count = 0

        for state, count in counts.items():

            bits = state.replace(" ", "")

            if len(bits) == 3 and bits[0] == "0":
                success_count += count

        fidelity = success_count / shots

        return jsonify({

            "success": True,

            "engine": "Qiskit Aer",

            "algorithm": "Quantum Teleportation",

            "qubits": 3,

            "classical_bits": 3,

            "shots": shots,

            "input_state": {
                "theta": theta,
                "phi": phi
            },

            "measurement_counts": counts,

            "verification_success": success_count,

            "verification_failure": shots - success_count,

            "fidelity": round(fidelity, 4),

            "fidelity_percentage": round(fidelity * 100, 2),

            "circuit": str(
                circuit.draw(output="text")
            )

        })

    except (ValueError, TypeError) as error:

        return jsonify({
            "error": f"Invalid input: {str(error)}"
        }), 400

    except Exception as error:

        traceback.print_exc()

        return jsonify({
            "error": str(error)
        }), 500


# =====================================
# SERVER START
# =====================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
