import "./Loader.css";

export default function Loader({ label = "Cargando..." }) {
  return (
    <div className="loader">
      <div className="loader__spinner" />
      <span>{label}</span>
    </div>
  );
}
