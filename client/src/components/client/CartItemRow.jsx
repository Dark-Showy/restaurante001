import { formatPrice } from "../../utils/format";
import "./CartItemRow.css";

export default function CartItemRow({ item, onUpdateQuantity, onRemove }) {
  return (
    <div className="cart-item-row">
      {item.image_url && (
        <div className="cart-item-row__image">
          <img src={item.image_url} alt={item.name} />
        </div>
      )}
      <div className="cart-item-row__info">
        <span className="cart-item-row__name">{item.name}</span>
        <span className="cart-item-row__unit-price">{formatPrice(item.price)} c/u</span>
      </div>
      <div className="cart-item-row__quantity">
        <button
          type="button"
          onClick={() => onUpdateQuantity(item.product_id, item.quantity - 1)}
          aria-label="Disminuir cantidad"
        >
          −
        </button>
        <span>{item.quantity}</span>
        <button
          type="button"
          onClick={() => onUpdateQuantity(item.product_id, item.quantity + 1)}
          aria-label="Aumentar cantidad"
        >
          +
        </button>
      </div>
      <span className="cart-item-row__subtotal">{formatPrice(item.price * item.quantity)}</span>
      <button
        type="button"
        className="cart-item-row__remove"
        onClick={() => onRemove(item.product_id)}
        aria-label="Quitar del carrito"
      >
        Quitar
      </button>
    </div>
  );
}
