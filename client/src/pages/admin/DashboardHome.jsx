import { useEffect, useState } from "react";
import { getStats } from "../../api/stats";
import Loader from "../../components/shared/Loader";
import { formatPrice } from "../../utils/format";
import { STATUS_LABELS } from "../../components/shared/StatusBadge";
import "../../styles/admin.css";

export default function DashboardHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  return (
    <div>
      <div className="admin-page__header">
        <div>
          <h1>Resumen</h1>
          <p className="admin-page__subtitle">Vista general del restaurante</p>
        </div>
      </div>

      {loading && <Loader label="Cargando estadísticas..." />}
      {error && <p className="admin-error">{error}</p>}

      {stats && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-card__label">Pedidos hoy</div>
              <div className="stat-card__value">{stats.ordersToday ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__label">Ingresos hoy</div>
              <div className="stat-card__value">{formatPrice(stats.revenueToday)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__label">Ingresos semana</div>
              <div className="stat-card__value">{formatPrice(stats.revenueWeek)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__label">Ingresos mes</div>
              <div className="stat-card__value">{formatPrice(stats.revenueMonth)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__label">Producto más vendido</div>
              <div className="stat-card__value">{stats.topProduct?.name || "—"}</div>
              {stats.topProduct?.quantity != null && (
                <div className="stat-card__hint">{stats.topProduct.quantity} unidades</div>
              )}
            </div>
          </div>

          {stats.ordersByStatus && (
            <div className="admin-card" style={{ padding: "18px 20px" }}>
              <h2 style={{ fontSize: "1.05rem", marginBottom: "12px" }}>Pedidos por estado</h2>
              <div className="stat-grid" style={{ marginBottom: 0 }}>
                {Object.entries(stats.ordersByStatus).map(([status, count]) => (
                  <div className="stat-card" key={status}>
                    <div className="stat-card__label">{STATUS_LABELS[status] || status}</div>
                    <div className="stat-card__value">{count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
