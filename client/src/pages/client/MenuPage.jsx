import { useEffect, useMemo, useState } from "react";
import { getCategories } from "../../api/categories";
import { getProducts } from "../../api/products";
import { useCart } from "../../context/CartContext";
import CategoryTabs from "../../components/client/CategoryTabs";
import ProductCard from "../../components/client/ProductCard";
import Loader from "../../components/shared/Loader";
import "./MenuPage.css";

export default function MenuPage() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getCategories(), getProducts()])
      .then(([categoriesData, productsData]) => {
        if (cancelled) return;
        setCategories(categoriesData.filter((c) => c.active !== false));
        setProducts(productsData);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("No se pudo cargar el menú. Intenta de nuevo más tarde.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeCategory === null) return products;
    return products.filter((p) => p.category_id === activeCategory);
  }, [products, activeCategory]);

  const groupedByCategory = useMemo(() => {
    if (activeCategory !== null) {
      return [{ category: categories.find((c) => c.id === activeCategory), items: filteredProducts }];
    }
    return categories
      .map((category) => ({
        category,
        items: products.filter((p) => p.category_id === category.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, products, filteredProducts, activeCategory]);

  function handleAdd(product) {
    addItem(product, 1);
    setToast(`${product.name} agregado al carrito`);
    setTimeout(() => setToast(null), 1800);
  }

  return (
    <div className="menu-page container">
      <div className="menu-page__intro">
        <h1>Nuestro menú</h1>
        <p>Elige tus platos favoritos y arma tu pedido.</p>
      </div>

      {loading && <Loader label="Cargando menú..." />}
      {error && <p className="menu-page__error">{error}</p>}

      {!loading && !error && (
        <>
          <CategoryTabs
            categories={categories}
            activeId={activeCategory}
            onSelect={setActiveCategory}
          />

          {groupedByCategory.length === 0 && (
            <p className="menu-page__empty">No hay productos disponibles por el momento.</p>
          )}

          {groupedByCategory.map(({ category, items }) =>
            category ? (
              <section key={category.id} className="menu-page__section">
                <h2 className="menu-page__section-title">{category.name}</h2>
                {category.description && (
                  <p className="menu-page__section-description">{category.description}</p>
                )}
                <div className="menu-page__grid">
                  {items.map((product) => (
                    <ProductCard key={product.id} product={product} onAdd={handleAdd} />
                  ))}
                </div>
              </section>
            ) : null
          )}
        </>
      )}

      {toast && <div className="menu-page__toast">{toast}</div>}
    </div>
  );
}
