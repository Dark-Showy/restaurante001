import { ORDER_STATUS_FLOW, STATUS_LABELS } from "../shared/StatusBadge";
import "./OrderStatusTimeline.css";

export default function OrderStatusTimeline({ status }) {
  if (status === "cancelled") {
    return (
      <div className="order-timeline order-timeline--cancelled">
        <div className="order-timeline__cancelled-icon">✕</div>
        <p>Este pedido fue cancelado.</p>
      </div>
    );
  }

  const currentIndex = ORDER_STATUS_FLOW.indexOf(status);

  return (
    <ol className="order-timeline">
      {ORDER_STATUS_FLOW.map((step, index) => {
        const state =
          index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        return (
          <li key={step} className={`order-timeline__step order-timeline__step--${state}`}>
            <span className="order-timeline__dot" />
            <span className="order-timeline__label">{STATUS_LABELS[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
