import "./StatusBadge.css";

export const STATUS_LABELS = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  preparing: "En preparación",
  ready: "Listo",
  completed: "Completado",
  cancelled: "Cancelado",
};

export const ORDER_STATUS_FLOW = ["pending", "confirmed", "preparing", "ready", "completed"];

export default function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] || status;
  return <span className={`status-badge status-badge--${status}`}>{label}</span>;
}
