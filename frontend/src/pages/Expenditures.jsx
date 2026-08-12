import { useEffect, useState } from "react";

import "../App.css";
import "../styles/assignments.css";

import { apiRequest } from "../services/api.js";

const Expenditures = () => {
  const [expenditures, setExpenditures] = useState([]);
  const [equipment, setEquipment] = useState([]);

  const [expenditureForm, setExpenditureForm] = useState({
    baseId: "",
    equipmentTypeId: "",
    quantity: "",
    reason: ""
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
        expenditureResponse,
        equipmentResponse
      ] = await Promise.all([
        apiRequest("/assignments/expenditure"),
        apiRequest("/equipment")
      ]);

      setExpenditures(
        expenditureResponse.expenditures || []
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

  const createExpenditure = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      await apiRequest(
        "/assignments/expenditure",
        {
          method: "POST",

          body: JSON.stringify({
            baseId: Number(
              expenditureForm.baseId
            ),

            equipmentTypeId: Number(
              expenditureForm.equipmentTypeId
            ),

            quantity: Number(
              expenditureForm.quantity
            ),

            reason:
              expenditureForm.reason.trim()
          })
        }
      );

      setMessage(
        "Expenditure recorded successfully"
      );

      setExpenditureForm({
        baseId: "",
        equipmentTypeId: "",
        quantity: "",
        reason: ""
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
          Loading expenditures...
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
            Equipment Expenditures
          </h1>

          <p>
            Record equipment consumed or expended
            from inventory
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

      {/* Expenditure Form */}

      <div className="expenditure-card">

        <h2>
          Record Expenditure
        </h2>

        <form
          onSubmit={createExpenditure}
          className="expenditure-form"
        >

          {/* Base */}

          <div className="form-field">

            <label htmlFor="expenditure-base">
              Base ID
            </label>

            <input
              id="expenditure-base"
              type="number"
              min="1"
              placeholder="Enter Base ID"
              value={
                expenditureForm.baseId
              }
              onChange={(e) =>
                setExpenditureForm({
                  ...expenditureForm,
                  baseId: e.target.value
                })
              }
              required
            />

          </div>

          {/* Equipment */}

          <div className="form-field">

            <label htmlFor="expenditure-equipment">
              Equipment Type
            </label>

            <select
              id="expenditure-equipment"
              value={
                expenditureForm.equipmentTypeId
              }
              onChange={(e) =>
                setExpenditureForm({
                  ...expenditureForm,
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

          {/* Quantity */}

          <div className="form-field">

            <label htmlFor="expenditure-quantity">
              Quantity
            </label>

            <input
              id="expenditure-quantity"
              type="number"
              min="1"
              placeholder="Enter quantity"
              value={
                expenditureForm.quantity
              }
              onChange={(e) =>
                setExpenditureForm({
                  ...expenditureForm,
                  quantity:
                    e.target.value
                })
              }
              required
            />

          </div>

          {/* Reason */}

          <div className="form-field">

            <label htmlFor="expenditure-reason">
              Reason
            </label>

            <textarea
              id="expenditure-reason"
              placeholder="Enter reason for expenditure"
              value={
                expenditureForm.reason
              }
              onChange={(e) =>
                setExpenditureForm({
                  ...expenditureForm,
                  reason:
                    e.target.value
                })
              }
            />

          </div>

          <button
            type="submit"
            className="expenditure-submit-button"
          >
            Record Expenditure
          </button>

        </form>

      </div>

      {/* Expenditure History */}

      <div className="assignment-history">

        <div className="assignment-history-header">

          <div>

            <h2>
              Expenditure History
            </h2>

            <p>
              Equipment consumed or expended
              from inventory
            </p>

          </div>

          <span className="assignment-count">
            {expenditures.length} Records
          </span>

        </div>

        <div className="table-wrapper">

          <table>

            <thead>

              <tr>
                <th>Base</th>
                <th>Equipment</th>
                <th>Quantity</th>
                <th>Reason</th>
                <th>Date</th>
              </tr>

            </thead>

            <tbody>

              {expenditures.length === 0 ? (

                <tr>

                  <td
                    colSpan="5"
                    className="empty-table"
                  >
                    No expenditure records found
                  </td>

                </tr>

              ) : (

                expenditures.map((item) => (

                  <tr key={item.id}>

                    <td>
                      {item.base_name ||
                        item.base_id}
                    </td>

                    <td className="equipment-name">
                      {item.equipment_name ||
                        item.equipment_type_id}
                    </td>

                    <td className="quantity-cell">
                      {item.quantity}
                    </td>

                    <td>
                      {item.reason || "-"}
                    </td>

                    <td>
                      {item.expenditure_date
                        ? new Date(
                            item.expenditure_date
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

export default Expenditures;