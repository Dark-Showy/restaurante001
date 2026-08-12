import { useCallback, useEffect, useMemo, useState } from "react";
import { getOrders, updateOrderStatus } from "../../api/orders";
import { useSocket } from "../../hooks/useSocket";
import StatusBadge, { ORDER_STATUS_FLOW, STATUS_LABELS } from "../../components/shared/StatusBadge";
import Loader from "../../components/shared/Loader";
import { formatDate, formatPrice } from "../../utils/format";
import "../../styles/admin.css";

const ALL_STATUSES = [...ORDER_STATUS_FLOW, "cancelled"];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newOrderIds, setNewOrderIds] = useState(new Set());

  const loadOrders = useCallback(() => {
    setLoading(true);
    getOrders(statusFilter || undefined)
      .then((data) => {
        setOrders(data);
        setError(null);
      })
      .catch(() => setError("No se pudieron cargar los pedidos."))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useSocket({
    onConnect: (socket) => {
      socket.emit("join-admin");
    },
    listeners: {
      "order:created": (order) => {
        setOrders((prev) => {
          if (prev.some((o) => o.id === order.id)) return prev;
          return [order, ...prev];
        });
        setNewOrderIds((prev) => new Set(prev).add(order.id));
        setTimeout(() => {
          setNewOrderIds((prev) => {
            const next = new Set(prev);
            next.delete(order.id);
            return next;
          });
        }, 5000);
      },
      "order:status-updated": (payload) => {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === payload.id || order.id === payload.order_id
              ? { ...order, status: payload.status }
              : order
          )
        );
      },
    },
  });

  const visibleOrders = useMemo(() => {
    if (!statusFilter) return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  async function handleStatusChange(order, newStatus) {
    const previous = order.status;
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o))
    );
    try {
      await updateOrderStatus(order.id, newStatus);
    } catch {
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: previous } : o))
      );
      setError("No se pudo actualizar el estado del pedido.");
    }
  }

  return (
    <div>
      <div className="admin-page__header">
        <div>
          <h1>Pedidos</h1>
          <p className="admin-page__subtitle">Gestiona y actualiza el estado de los pedidos</p>
        </div>
      </div>

      <div className="admin-filters">
        <label>
          Filtrar por estado:{" "}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos</option>
            {ALL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="admin-error">{error}</p>}
      {loading && <Loader label="Cargando pedidos..." />}

      {!loading && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Cliente</th>
                <th>Tipo</th>
                <th>Total</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Actualizar</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr
                  key={order.id}
                  style={
                    newOrderIds.has(order.id)
                      ? { background: "var(--color-primary-light)" }
                      : undefined
                  }
                >
                  <td>{order.tracking_code}</td>
                  <td>{order.customer_name}</td>
                  <td>{order.order_type === "delivery" ? "Domicilio" : "Recoger"}</td>
                  <td>{formatPrice(order.total)}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order, e.target.value)}
                    >
                      {ALL_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleOrders.length === 0 && <p className="admin-empty">No hay pedidos para mostrar.</p>}
        </div>
      )}
    </div>
  );
}
