import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../../api/products";
import { getCategories } from "../../api/categories";
import Modal from "../../components/shared/Modal";
import Button from "../../components/shared/Button";
import Loader from "../../components/shared/Loader";
import { formatPrice } from "../../utils/format";
import "../../styles/admin.css";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  image_url: "",
  category_id: "",
  available: true,
};

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function loadData() {
    setLoading(true);
    Promise.all([getProducts(), getCategories()])
      .then(([productsData, categoriesData]) => {
        setProducts(productsData);
        setCategories(categoriesData);
        setError(null);
      })
      .catch(() => setError("No se pudieron cargar los productos."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateModal() {
    setEditing(null);
    setForm(emptyForm);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditing(product);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      image_url: product.image_url || "",
      category_id: product.category_id ?? "",
      available: product.available !== false,
    });
    setFormError(null);
    setModalOpen(true);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.price || !form.category_id) {
      setFormError("Nombre, precio y categoría son obligatorios.");
      return;
    }
    setSaving(true);
    setFormError(null);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      price: Number(form.price),
      image_url: form.image_url.trim() || undefined,
      category_id: Number(form.category_id),
      available: form.available,
    };
    try {
      if (editing) {
        await updateProduct(editing.id, payload);
      } else {
        await createProduct(payload);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "No se pudo guardar el producto.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!confirm(`¿Eliminar el producto "${product.name}"?`)) return;
    try {
      await deleteProduct(product.id);
      loadData();
    } catch {
      setError("No se pudo eliminar el producto.");
    }
  }

  return (
    <div>
      <div className="admin-page__header">
        <div>
          <h1>Productos</h1>
          <p className="admin-page__subtitle">Administra el catálogo del menú</p>
        </div>
        <Button onClick={openCreateModal}>+ Nuevo producto</Button>
      </div>

      {error && <p className="admin-error">{error}</p>}
      {loading && <Loader label="Cargando productos..." />}

      {!loading && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Disponible</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="is-wrap">{product.name}</td>
                  <td>{product.category?.name || categories.find((c) => c.id === product.category_id)?.name || "—"}</td>
                  <td>{formatPrice(product.price)}</td>
                  <td>{product.available !== false ? "Sí" : "No"}</td>
                  <td>
                    <div className="badge-row">
                      <button className="icon-btn" onClick={() => openEditModal(product)}>
                        Editar
                      </button>
                      <button className="icon-btn icon-btn--danger" onClick={() => handleDelete(product)}>
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="admin-empty">No hay productos registrados.</p>}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editing ? "Editar producto" : "Nuevo producto"}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? "Guardando..." : "Guardar"}
              </Button>
            </>
          }
        >
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field">
              <span>Nombre</span>
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>

            <label className="field">
              <span>Descripción</span>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2} />
            </label>

            <div className="form-row">
              <label className="field">
                <span>Precio</span>
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="50"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="field">
                <span>Categoría</span>
                <select name="category_id" value={form.category_id} onChange={handleChange} required>
                  <option value="">Selecciona...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span>URL de imagen</span>
              <input name="image_url" value={form.image_url} onChange={handleChange} />
            </label>

            <label className="form-check">
              <input
                type="checkbox"
                name="available"
                checked={form.available}
                onChange={handleChange}
              />
              Disponible
            </label>

            {formError && <p className="admin-error">{formError}</p>}
          </form>
        </Modal>
      )}
    </div>
  );
}
