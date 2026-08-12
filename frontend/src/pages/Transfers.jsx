import { useEffect, useState } from "react";
import { ArrowRightLeft, Send } from "lucide-react";

import "../App.css"
import "../styles/transfer.css"

import { apiRequest } from "../services/api.js";

const Transfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [equipment, setEquipment] = useState([]);

  const [form, setForm] = useState({
    sourceBaseId: "",
    destinationBaseId: "",
    equipmentTypeId: "",
    quantity: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError("");

      const [transferResponse, equipmentResponse] =
        await Promise.all([
          apiRequest("/transfers"),
          apiRequest("/equipment")
        ]);

      setTransfers(
        Array.isArray(transferResponse)
          ? transferResponse
          : transferResponse.transfers || []
      );

      setEquipment(
        equipmentResponse.equipment ||
          equipmentResponse.data ||
          []
      );
    } catch (error) {
      setError(error.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      if (
        Number(form.sourceBaseId) ===
        Number(form.destinationBaseId)
      ) {
        setError(
          "Source and destination bases must be different"
        );
        setLoading(false);
        return;
      }

      await apiRequest("/transfers", {
        method: "POST",
        body: JSON.stringify({
          sourceBaseId: Number(form.sourceBaseId),
          destinationBaseId: Number(
            form.destinationBaseId
          ),
          equipmentTypeId: Number(
            form.equipmentTypeId
          ),
          quantity: Number(form.quantity)
        })
      });

      setMessage(
        "Transfer completed successfully"
      );

      setForm({
        sourceBaseId: "",
        destinationBaseId: "",
        equipmentTypeId: "",
        quantity: ""
      });

      await loadData();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transfer-page">

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1>Transfers</h1>
          <p>
            Transfer equipment between military bases
          </p>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* TRANSFER FORM */}
      <div className="transfer-form">

        <div className="transfer-form-header">
          <div className="transfer-icon">
            <ArrowRightLeft size={22} />
          </div>

          <div>
            <h2>Create Transfer</h2>
            <p>
              Move equipment from one base to another
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="transfer-grid">

            {/* SOURCE BASE */}
            <div className="form-group">
              <label htmlFor="sourceBaseId">
                Source Base
              </label>

              <input
                id="sourceBaseId"
                type="number"
                name="sourceBaseId"
                placeholder="Enter source base ID"
                value={form.sourceBaseId}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            {/* DESTINATION BASE */}
            <div className="form-group">
              <label htmlFor="destinationBaseId">
                Destination Base
              </label>

              <input
                id="destinationBaseId"
                type="number"
                name="destinationBaseId"
                placeholder="Enter destination base ID"
                value={form.destinationBaseId}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

            {/* EQUIPMENT */}
            <div className="form-group">
              <label htmlFor="equipmentTypeId">
                Equipment Type
              </label>

              <select
                id="equipmentTypeId"
                name="equipmentTypeId"
                value={form.equipmentTypeId}
                onChange={handleChange}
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

            {/* QUANTITY */}
            <div className="form-group">
              <label htmlFor="quantity">
                Quantity
              </label>

              <input
                id="quantity"
                type="number"
                name="quantity"
                placeholder="Enter quantity"
                value={form.quantity}
                onChange={handleChange}
                min="1"
                required
              />
            </div>

          </div>

          {/* FORM ACTION */}
          <div className="transfer-actions">
            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              <Send size={17} />

              {loading
                ? "Processing..."
                : "Complete Transfer"}
            </button>
          </div>

        </form>
      </div>

      {/* TRANSFER HISTORY */}
      <div className="transfer-history">

        <div className="table-card-header">
          <div>
            <h2>Transfer History</h2>
            <p>
              Previous equipment movements
            </p>
          </div>
        </div>

        <div className="table-wrapper">

          <table>

            <thead>
              <tr>
                <th>ID</th>
                <th>Source Base</th>
                <th>Destination Base</th>
                <th>Equipment</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              {transfers.length > 0 ? (
                transfers.map((item) => (
                  <tr key={item.id}>

                    <td>
                      #{item.id}
                    </td>

                    <td>
                      {item.source_base}
                    </td>

                    <td>
                      {item.destination_base}
                    </td>

                    <td className="equipment-name">
                      {item.equipment_name}
                    </td>

                    <td>
                      <span className="category-badge">
                        {item.category}
                      </span>
                    </td>

                    <td className="quantity">
                      {item.quantity}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          item.status === "COMPLETED"
                            ? "status-completed"
                            : item.status ===
                              "IN_TRANSIT"
                            ? "status-transit"
                            : "status-pending"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {item.transfer_date
                        ? new Date(
                            item.transfer_date
                          ).toLocaleString()
                        : "-"}
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="empty-state"
                  >
                    No transfer records found
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
};

export default Transfers;