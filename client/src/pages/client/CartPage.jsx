import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { createOrder } from "../../api/orders";
import CartItemRow from "../../components/client/CartItemRow";
import Button from "../../components/shared/Button";
import { formatPrice } from "../../utils/format";
import "./CartPage.css";

const initialForm = {
  customer_name: "",
  customer_phone: "",
  customer_address: "",
  order_type: "pickup",
  notes: "",
};

export default function CartPage() {
  const { items, updateQuantity, removeItem, total, clearCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) return;

    if (!form.customer_name.trim() || !form.customer_phone.trim()) {
      setError("Nombre y teléfono son obligatorios.");
      return;
    }
    if (form.order_type === "delivery" && !form.customer_address.trim()) {
      setError("La dirección es obligatoria para pedidos a domicilio.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        order_type: form.order_type,
        notes: form.notes.trim() || undefined,
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      };
      if (form.order_type === "delivery") {
        payload.customer_address = form.customer_address.trim();
      }

      const order = await createOrder(payload);
      clearCart();
      navigate(`/pedido/${order.tracking_code}`);
    } catch (err) {
      const message =
        err.response?.data?.message || "No se pudo enviar el pedido. Intenta de nuevo.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="cart-page container cart-page--empty">
        <h1>Tu carrito está vacío</h1>
        <p>Agrega productos desde el menú para comenzar tu pedido.</p>
        <Link to="/">
          <Button>Ver el menú</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page container">
      <h1>Tu carrito</h1>

      <div className="cart-page__layout">
        <div className="cart-page__items">
          {items.map((item) => (
            <CartItemRow
              key={item.product_id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
          <div className="cart-page__total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <form className="cart-page__checkout" onSubmit={handleSubmit}>
          <h2>Datos de entrega</h2>

          <label className="field">
            <span>Nombre completo</span>
            <input
              name="customer_name"
              value={form.customer_name}
              onChange={handleChange}
              placeholder="Tu nombre"
              required
            />
          </label>

          <label className="field">
            <span>Teléfono</span>
            <input
              name="customer_phone"
              value={form.customer_phone}
              onChange={handleChange}
              placeholder="Número de contacto"
              required
            />
          </label>

          <label className="field">
            <span>Tipo de pedido</span>
            <select name="order_type" value={form.order_type} onChange={handleChange}>
              <option value="pickup">Recoger en tienda</option>
              <option value="delivery">Domicilio</option>
            </select>
          </label>

          {form.order_type === "delivery" && (
            <label className="field">
              <span>Dirección de entrega</span>
              <input
                name="customer_address"
                value={form.customer_address}
                onChange={handleChange}
                placeholder="Dirección completa"
                required
              />
            </label>
          )}

          <label className="field">
            <span>Notas (opcional)</span>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Instrucciones especiales..."
              rows={3}
            />
          </label>

          {error && <p className="cart-page__form-error">{error}</p>}

          <Button type="submit" size="lg" fullWidth disabled={submitting}>
            {submitting ? "Enviando pedido..." : "Confirmar pedido"}
          </Button>
        </form>
      </div>
    </div>
  );
}
