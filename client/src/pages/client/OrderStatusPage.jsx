import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { trackOrder } from "../../api/orders";
import { useSocket } from "../../hooks/useSocket";
import OrderStatusTimeline from "../../components/client/OrderStatusTimeline";
import StatusBadge from "../../components/shared/StatusBadge";
import Loader from "../../components/shared/Loader";
import Button from "../../components/shared/Button";
import { formatDate, formatPrice } from "../../utils/format";
import "./OrderStatusPage.css";

export default function OrderStatusPage() {
  const { trackingCode } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liveUpdate, setLiveUpdate] = useState(false);

  const loadOrder = useCallback(() => {
    setLoading(true);
    trackOrder(trackingCode)
      .then((data) => {
        setOrder(data);
        setError(null);
      })
      .catch(() => {
        setError("No encontramos un pedido con ese código de seguimiento.");
      })
      .finally(() => setLoading(false));
  }, [trackingCode]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  useSocket({
    onConnect: (socket) => {
      socket.emit("join-order", { trackingCode });
    },
    listeners: {
      "order:status-updated": (payload) => {
        if (!payload) return;
        const updatedCode = payload.tracking_code || payload.trackingCode;
        if (updatedCode && updatedCode !== trackingCode) return;
        setOrder((prev) => (prev ? { ...prev, status: payload.status } : prev));
        setLiveUpdate(true);
        setTimeout(() => setLiveUpdate(false), 2000);
      },
    },
  });

  if (loading) {
    return (
      <div className="order-status-page container">
        <Loader label="Buscando tu pedido..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-status-page container order-status-page--empty">
        <h1>Pedido no encontrado</h1>
        <p>{error}</p>
        <Link to="/">
          <Button>Volver al menú</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="order-status-page container">
      <div className="order-status-page__header">
        <div>
          <span className="order-status-page__label">Código de seguimiento</span>
          <h1 className="order-status-page__code">{order.tracking_code}</h1>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {liveUpdate && <div className="order-status-page__live">Estado actualizado en vivo</div>}

      <div className="order-status-page__card">
        <OrderStatusTimeline status={order.status} />
      </div>

      <div className="order-status-page__details">
        <div className="order-status-page__summary">
          <h2>Resumen del pedido</h2>
          <p>
            <strong>Cliente:</strong> {order.customer_name}
          </p>
          <p>
            <strong>Tipo:</strong> {order.order_type === "delivery" ? "Domicilio" : "Recoger en tienda"}
          </p>
          {order.createdAt && (
            <p>
              <strong>Fecha:</strong> {formatDate(order.createdAt)}
            </p>
          )}
        </div>

        <div className="order-status-page__items">
          <h2>Items</h2>
          <ul>
            {(order.items || []).map((item) => (
              <li key={item.product_id} className="order-status-page__item">
                <span>
                  {item.quantity}x {item.product?.name || `Producto #${item.product_id}`}
                </span>
                <span>{formatPrice(item.subtotal ?? item.unit_price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="order-status-page__total">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
