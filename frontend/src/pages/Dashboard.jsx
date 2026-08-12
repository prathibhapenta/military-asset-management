import { useEffect, useState } from "react";

import "../App.css"
import "../styles/dashboard.css"

import {
  Package,
  ArrowUpDown,
  TrendingUp,
  TrendingDown
} from "lucide-react";

import StatCard from "../components/StatCard.jsx";

import NetMovementModal from "../components/NetMoveModal.jsx";

import { apiRequest } from "../services/api.js";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);

  const [inventory, setInventory] = useState([]);

  const [selectedRow, setSelectedRow] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [
        summaryResponse,
        inventoryResponse
      ] = await Promise.all([
        apiRequest("/reports/summary"),
        apiRequest("/reports/inventory")
      ]);

      setSummary(summaryResponse.summary);

      setInventory(inventoryResponse.data);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* Header */}

      <div className="dashboard-header">

        <div className="dashboard-title">
          <h1>Dashboard</h1>

          <p>
            Military inventory overview
          </p>
        </div>

      </div>


      {/* Error */}

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}


      {/* Stats */}

      <div className="stats-grid">

        <StatCard
  title="Opening Balance"
  value={summary?.openingBalance ?? 0}
  subtitle="Items in stock"
  icon={Package}
/>

<StatCard
  title="Net Movement"
  value={
    (summary?.totalPurchases || 0) +
    (summary?.totalTransfersIn || 0) -
    (summary?.totalTransfersOut || 0) -
    (summary?.totalAssignments || 0) -
    (summary?.totalExpenditures || 0)
  }
  subtitle="This period"
  icon={ArrowUpDown}
  onClick={() => {
    const first = inventory.find(
      (item) => Number(item.net_movement) !== 0
    );

    setSelectedRow(first);
  }}
/>

<StatCard
  title="Closing Balance"
  value={summary?.totalCurrentStock ?? 0}
  subtitle="Current stock"
  icon={TrendingUp}
/>

<StatCard
  title="Expended"
  value={summary?.totalExpenditures ?? 0}
  subtitle="This period"
  icon={TrendingDown}
/>

      </div>


      {/* Filters */}

      <div className="dashboard-filters">

        <h2 className="filters-title">
          Filters
        </h2>

        <div className="filters-grid">

          {/* Date */}

          <div className="filter-group">

            <label>
              Date
            </label>

            <input
              type="date"
            />

          </div>


          {/* Base */}

          <div className="filter-group">

            <label>
              Base
            </label>

            <select>

              <option>
                All Bases
              </option>

              {
                [
                  ...new Set(
                    inventory.map(
                      (item) => item.base_name
                    )
                  )
                ].map((base) => (

                  <option
                    key={base}
                    value={base}
                  >
                    {base}
                  </option>

                ))
              }

            </select>

          </div>


          {/* Equipment */}

          <div className="filter-group">

            <label>
              Equipment Type
            </label>

            <select>

              <option>
                All Equipment
              </option>

              {
                [
                  ...new Set(
                    inventory.map(
                      (item) =>
                        item.equipment_name
                    )
                  )
                ].map((equipment) => (

                  <option
                    key={equipment}
                    value={equipment}
                  >
                    {equipment}
                  </option>

                ))
              }

            </select>

          </div>

        </div>

      </div>


      {/* Inventory */}

      <div className="inventory-card">

        <div className="inventory-header">

          <h2>
            Current Inventory
          </h2>

          <p>
            Current equipment stock across bases
          </p>

        </div>


        <div className="table-wrapper">

          <table className="inventory-table">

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
                  Opening
                </th>

                <th>
                  Net Movement
                </th>

                <th>
                  Closing
                </th>

              </tr>

            </thead>


            <tbody>

              {inventory.map((row) => (

                <tr
                  key={`${row.base_id}-${row.equipment_type_id}`}
                >

                  <td>
                    {row.base_name}
                  </td>

                  <td className="equipment-name">
                    {row.equipment_name}
                  </td>

                  <td>
                    <span className="category-badge">
                      {row.category}
                    </span>
                  </td>

                  <td>
                    {row.opening_balance}
                  </td>

                  <td
                    onClick={() =>
                      setSelectedRow(row)
                    }
                    className="net-movement-cell"
                  >
                    {row.net_movement}
                  </td>

                  <td className="closing-cell">
                    {row.closing_balance}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>


      {/* Modal */}

      <NetMovementModal
        open={!!selectedRow}
        onClose={() =>
          setSelectedRow(null)
        }
        data={selectedRow}
      />

    </div>
  );
};

export default Dashboard;