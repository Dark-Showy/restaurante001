import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import "./Header.css";

export default function Header() {
  const { itemCount } = useCart();

  return (
    <header className="client-header">
      <div className="container client-header__inner">
        <Link to="/" className="client-header__brand">
          Sabor Local
        </Link>
        <Link to="/carrito" className="client-header__cart">
          Carrito
          {itemCount > 0 && <span className="client-header__badge">{itemCount}</span>}
        </Link>
      </div>
    </header>
  );
}
