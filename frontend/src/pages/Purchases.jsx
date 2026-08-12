import { useEffect, useState } from "react";

import "../styles/purchases.css"
import "../App.css"

import { apiRequest } from "../services/api.js";

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);

  const [equipment, setEquipment] = useState([]);

  const [form, setForm] = useState({
    baseId: "",
    equipmentTypeId: "",
    quantity: ""
  });

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);


  // =========================
  // Load Purchases & Equipment
  // =========================

  useEffect(() => {
    loadData();
  }, []);


  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        purchaseResponse,
        equipmentResponse
      ] = await Promise.all([
        apiRequest("/purchases"),
        apiRequest("/equipment")
      ]);

      setPurchases(
        purchaseResponse.purchases || []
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


  // =========================
  // Handle Form
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };


  // =========================
  // Submit Purchase
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      await apiRequest(
        "/purchases",
        {
          method: "POST",

          body: JSON.stringify({
            baseId: Number(form.baseId),

            equipmentTypeId:
              Number(form.equipmentTypeId),

            quantity:
              Number(form.quantity)
          })
        }
      );

      setMessage(
        "Purchase recorded successfully"
      );

      setForm({
        baseId: "",
        equipmentTypeId: "",
        quantity: ""
      });

      await loadData();

    } catch (error) {
      setError(error.message);

    } finally {
      setSubmitting(false);
    }
  };


  // =========================
  // Loading
  // =========================

  if (loading) {
    return (
      <div className="purchases-page">

        <div className="purchases-loading">
          Loading purchases...
        </div>

      </div>
    );
  }


  return (
    <div className="purchases-page">


      {/* =========================
          Header
      ========================= */}

      <div className="page-header">

        <div>
          <h1>
            Purchases
          </h1>

          <p>
            Record incoming equipment and
            view purchase history
          </p>
        </div>

      </div>


      {/* =========================
          Success Message
      ========================= */}

      {message && (
        <div className="purchase-message success-message">
          {message}
        </div>
      )}


      {/* =========================
          Error Message
      ========================= */}

      {error && (
        <div className="purchase-message error-message">
          {error}
        </div>
      )}


      {/* =========================
          Purchase Form
      ========================= */}

      <div className="form-card">

        <h2>
          Record Purchase
        </h2>


        <form
          onSubmit={handleSubmit}
          className="purchase-form"
        >

          <div className="form-grid">


            {/* Base */}

            <div className="form-group">

              <label htmlFor="baseId">
                Base ID
              </label>

              <input
                id="baseId"
                name="baseId"
                type="number"
                min="1"
                placeholder="Enter Base ID"
                value={form.baseId}
                onChange={handleChange}
                required
              />

            </div>


            {/* Equipment */}

            <div className="form-group">

              <label htmlFor="equipmentTypeId">
                Equipment Type
              </label>

              <select
                id="equipmentTypeId"
                name="equipmentTypeId"
                value={
                  form.equipmentTypeId
                }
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


            {/* Quantity */}

            <div className="form-group">

              <label htmlFor="quantity">
                Quantity
              </label>

              <input
                id="quantity"
                name="quantity"
                type="number"
                min="1"
                placeholder="Enter quantity"
                value={form.quantity}
                onChange={handleChange}
                required
              />

            </div>

          </div>


          {/* Submit */}

          <div className="form-actions">

            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              {submitting
                ? "Recording..."
                : "Record Purchase"}
            </button>

          </div>

        </form>

      </div>


      {/* =========================
          Purchase History
      ========================= */}

      <div className="table-card">


        <div className="table-card-header">

          <div>

            <h2>
              Purchase History
            </h2>

            <p>
              Historical record of incoming
              equipment
            </p>

          </div>

          <span className="record-count">
            {purchases.length} Records
          </span>

        </div>


        {/* Responsive table wrapper */}

        <div className="table-wrapper">

          <table>

            <thead>

              <tr>

                <th>
                  Base
                </th>

                <th>
                  Equipment
                </th>

                <th>
                  Category
                </th>

                <th>
                  Quantity
                </th>

                <th>
                  Date
                </th>

              </tr>

            </thead>


            <tbody>

              {purchases.length === 0 ? (

                <tr>

                  <td
                    colSpan="5"
                    className="empty-table"
                  >
                    No purchase records found
                  </td>

                </tr>

              ) : (

                purchases.map((item) => (

                  <tr key={item.id}>

                    <td>
                      {item.base_name}
                    </td>

                    <td className="equipment-name">
                      {item.equipment_name}
                    </td>

                    <td>
                      <span className="category-badge">
                        {item.category}
                      </span>
                    </td>

                    <td className="quantity-cell">
                      {item.quantity}
                    </td>

                    <td>
                      {item.purchase_date
                        ? new Date(
                            item.purchase_date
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

export default Purchases;