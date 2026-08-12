import { useState } from "react";
import Button from "../shared/Button";
import { formatPrice } from "../../utils/format";
import "./ProductCard.css";

export default function ProductCard({ product, onAdd }) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    onAdd(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <div className={`product-card ${!product.available ? "product-card--unavailable" : ""}`}>
      {product.image_url && (
        <div className="product-card__image">
          <img src={product.image_url} alt={product.name} />
        </div>
      )}
      <div className="product-card__body">
        <h3 className="product-card__name">{product.name}</h3>
        {product.description && (
          <p className="product-card__description">{product.description}</p>
        )}
        <div className="product-card__footer">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          <Button
            size="sm"
            variant={added ? "secondary" : "primary"}
            disabled={!product.available}
            onClick={handleAdd}
          >
            {!product.available ? "No disponible" : added ? "Agregado" : "Agregar al carrito"}
          </Button>
        </div>
      </div>
    </div>
  );
}
