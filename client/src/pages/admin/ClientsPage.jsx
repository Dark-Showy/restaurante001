import { useEffect, useState } from "react";
import { getCustomers } from "../../api/customers";
import Loader from "../../components/shared/Loader";
import { formatDate, formatPrice } from "../../utils/format";
import "../../styles/admin.css";

export default function ClientsPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getCustomers()
      .then((data) => {
        if (!cancelled) setCustomers(data);
      })
      .catch(() => {
        if (!cancelled) setError("No se pudieron cargar los clientes.");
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
          <h1>Clientes</h1>
          <p className="admin-page__subtitle">Historial de clientes que han pedido</p>
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}
      {loading && <Loader label="Cargando clientes..." />}

      {!loading && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Pedidos</th>
                <th>Total gastado</th>
                <th>Último pedido</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer, index) => (
                <tr key={`${customer.customer_phone}-${index}`}>
                  <td>{customer.customer_name}</td>
                  <td>{customer.customer_phone}</td>
                  <td>{customer.order_count}</td>
                  <td>{formatPrice(customer.total_spent)}</td>
                  <td>{formatDate(customer.last_order_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 && <p className="admin-empty">Aún no hay clientes registrados.</p>}
        </div>
      )}
    </div>
  );
}
