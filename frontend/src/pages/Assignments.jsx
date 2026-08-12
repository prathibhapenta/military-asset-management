import { useEffect, useState } from "react";

import "../App.css";
import "../styles/assignments.css";

import { apiRequest } from "../services/api.js";

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [equipment, setEquipment] = useState([]);

  const [assignmentForm, setAssignmentForm] = useState({
    baseId: "",
    equipmentTypeId: "",
    personnelName: "",
    quantity: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        assignmentResponse,
        equipmentResponse
      ] = await Promise.all([
        apiRequest("/assignments"),
        apiRequest("/equipment")
      ]);

      setAssignments(
        assignmentResponse.assignments || []
      );

      setEquipment(
        equipmentResponse.equipment ||
        equipmentResponse.data ||
        []
      );

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const createAssignment = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await apiRequest("/assignments", {
        method: "POST",

        body: JSON.stringify({
          baseId: Number(assignmentForm.baseId),

          equipmentTypeId: Number(
            assignmentForm.equipmentTypeId
          ),

          personnelName:
            assignmentForm.personnelName.trim(),

          quantity: Number(
            assignmentForm.quantity
          )
        })
      });

      setMessage(
        "Assignment recorded successfully"
      );

      setAssignmentForm({
        baseId: "",
        equipmentTypeId: "",
        personnelName: "",
        quantity: ""
      });

      await loadData();

    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return (
      <div className="assignments-page">
        <div className="assignments-loading">
          Loading assignments...
        </div>
      </div>
    );
  }

  return (
    <div className="assignments-page">

      {/* Header */}

      <div className="assignments-header">

        <div>
          <h1>
            Equipment Assignments
          </h1>

          <p>
            Assign equipment to military personnel
          </p>
        </div>

      </div>

      {/* Messages */}

      {message && (
        <div className="assignment-message success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="assignment-message error-message">
          {error}
        </div>
      )}

      {/* Assignment Form */}

      <div className="assignment-card">

        <h2>
          Assign Equipment
        </h2>

        <form
          onSubmit={createAssignment}
          className="assignment-form"
        >

          {/* Base */}

          <div className="form-field">

            <label htmlFor="assignment-base">
              Base ID
            </label>

            <input
              id="assignment-base"
              type="number"
              min="1"
              placeholder="Enter Base ID"
              value={assignmentForm.baseId}
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  baseId: e.target.value
                })
              }
              required
            />

          </div>

          {/* Equipment */}

          <div className="form-field">

            <label htmlFor="assignment-equipment">
              Equipment Type
            </label>

            <select
              id="assignment-equipment"
              value={
                assignmentForm.equipmentTypeId
              }
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  equipmentTypeId:
                    e.target.value
                })
              }
              required
            >

              <option value="">
                Select Equipment
              </option>

              {equipment.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              ))}

            </select>

          </div>

          {/* Personnel */}

          <div className="form-field">

            <label htmlFor="personnel-name">
              Personnel Name
            </label>

            <input
              id="personnel-name"
              type="text"
              placeholder="Enter personnel name"
              value={
                assignmentForm.personnelName
              }
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  personnelName:
                    e.target.value
                })
              }
              required
            />

          </div>

          {/* Quantity */}

          <div className="form-field">

            <label htmlFor="assignment-quantity">
              Quantity
            </label>

            <input
              id="assignment-quantity"
              type="number"
              min="1"
              placeholder="Enter quantity"
              value={
                assignmentForm.quantity
              }
              onChange={(e) =>
                setAssignmentForm({
                  ...assignmentForm,
                  quantity:
                    e.target.value
                })
              }
              required
            />

          </div>

          <button
            type="submit"
            className="assignment-submit-button"
          >
            Record Assignment
          </button>

        </form>

      </div>

      {/* Assignment History */}

      <div className="assignment-history">

        <div className="assignment-history-header">

          <div>

            <h2>
              Assignment History
            </h2>

            <p>
              Equipment currently or previously
              assigned to personnel
            </p>

          </div>

          <span className="assignment-count">
            {assignments.length} Records
          </span>

        </div>

        <div className="table-wrapper">

          <table>

            <thead>

              <tr>
                <th>Base</th>
                <th>Equipment</th>
                <th>Personnel</th>
                <th>Quantity</th>
                <th>Date</th>
              </tr>

            </thead>

            <tbody>

              {assignments.length === 0 ? (

                <tr>
                  <td
                    colSpan="5"
                    className="empty-table"
                  >
                    No assignment records found
                  </td>
                </tr>

              ) : (

                assignments.map((item) => (

                  <tr key={item.id}>

                    <td>
                      {item.base_name ||
                        item.base_id}
                    </td>

                    <td className="equipment-name">
                      {item.equipment_name ||
                        item.equipment_type_id}
                    </td>

                    <td>
                      {item.personnel_name}
                    </td>

                    <td className="quantity-cell">
                      {item.quantity}
                    </td>

                    <td>
                      {item.assignment_date
                        ? new Date(
                            item.assignment_date
                          ).toLocaleString()
                        : "-"}
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
};

export default Assignments;