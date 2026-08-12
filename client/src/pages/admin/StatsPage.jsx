import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { getStats } from "../../api/stats";
import Loader from "../../components/shared/Loader";
import { STATUS_LABELS } from "../../components/shared/StatusBadge";
import { formatPrice } from "../../utils/format";
import "../../styles/admin.css";
import "./StatsPage.css";

const CHART_COLOR = "#d9480f";
const MUTED_INK = "#898781";
const GRIDLINE = "#e1e0d9";

function formatShortDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" });
}

function SalesTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="stats-tooltip">
      <div className="stats-tooltip__label">{label}</div>
      <div className="stats-tooltip__value">{formatPrice(payload[0].value)}</div>
    </div>
  );
}

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="stats-tooltip">
      <div className="stats-tooltip__label">{item.payload.label}</div>
      <div className="stats-tooltip__value">{item.value} pedidos</div>
    </div>
  );
}

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSalesTable, setShowSalesTable] = useState(false);
  const [showStatusTable, setShowStatusTable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        if (!cancelled) setError("No se pudieron cargar las estadísticas.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <Loader label="Cargando estadísticas..." />;
  }

  if (error || !stats) {
    return <p className="admin-error">{error || "No hay datos disponibles."}</p>;
  }

  const salesData = (stats.salesLast14Days || []).map((point) => ({
    date: formatShortDate(point.date),
    rawDate: point.date,
    total: Number(point.total) || 0,
  }));

  const statusData = Object.entries(stats.ordersByStatus || {}).map(([status, count]) => ({
    status,
    label: STATUS_LABELS[status] || status,
    count,
  }));

  return (
    <div>
      <div className="admin-page__header">
        <div>
          <h1>Estadísticas</h1>
          <p className="admin-page__subtitle">Desempeño de ventas y pedidos</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="admin-card stats-chart-card">
          <div className="stats-chart-card__header">
            <h2>Ventas últimos 14 días</h2>
            <button className="icon-btn" onClick={() => setShowSalesTable((v) => !v)}>
              {showSalesTable ? "Ver gráfica" : "Ver tabla"}
            </button>
          </div>

          {!showSalesTable ? (
            salesData.length === 0 ? (
              <p className="admin-empty">No hay datos de ventas todavía.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={salesData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={GRIDLINE} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: MUTED_INK, fontSize: 12 }}
                    axisLine={{ stroke: GRIDLINE }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: MUTED_INK, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={44}
                  />
                  <Tooltip content={<SalesTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
                  <Bar dataKey="total" fill={CHART_COLOR} radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            )
          ) : (
            <div className="admin-table-wrap stats-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {salesData.map((point) => (
                    <tr key={point.rawDate}>
                      <td>{point.date}</td>
                      <td>{formatPrice(point.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-card stats-chart-card">
          <div className="stats-chart-card__header">
            <h2>Pedidos por estado</h2>
            <button className="icon-btn" onClick={() => setShowStatusTable((v) => !v)}>
              {showStatusTable ? "Ver gráfica" : "Ver tabla"}
            </button>
          </div>

          {!showStatusTable ? (
            statusData.length === 0 ? (
              <p className="admin-empty">No hay pedidos registrados todavía.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={statusData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={GRIDLINE} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: MUTED_INK, fontSize: 12 }}
                    axisLine={{ stroke: GRIDLINE }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: MUTED_INK, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                    allowDecimals={false}
                  />
                  <Tooltip content={<StatusTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
                  <Bar dataKey="count" fill={CHART_COLOR} radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )
          ) : (
            <div className="admin-table-wrap stats-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Estado</th>
                    <th>Pedidos</th>
                  </tr>
                </thead>
                <tbody>
                  {statusData.map((row) => (
                    <tr key={row.status}>
                      <td>{row.label}</td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
