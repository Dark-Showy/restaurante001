import { useEffect, useState } from "react";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../../api/categories";
import Modal from "../../components/shared/Modal";
import Button from "../../components/shared/Button";
import Loader from "../../components/shared/Loader";
import "../../styles/admin.css";

const emptyForm = { name: "", description: "", image_url: "", active: true };

export default function CategoriesPage() {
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
    getCategories()
      .then((data) => {
        setCategories(data);
        setError(null);
      })
      .catch(() => setError("No se pudieron cargar las categorías."))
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

  function openEditModal(category) {
    setEditing(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
      image_url: category.image_url || "",
      active: category.active !== false,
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
    if (!form.name.trim()) {
      setFormError("El nombre es obligatorio.");
      return;
    }
    setSaving(true);
    setFormError(null);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      image_url: form.image_url.trim() || undefined,
      active: form.active,
    };
    try {
      if (editing) {
        await updateCategory(editing.id, payload);
      } else {
        await createCategory(payload);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "No se pudo guardar la categoría.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category) {
    if (!confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    try {
      await deleteCategory(category.id);
      loadData();
    } catch {
      setError("No se pudo eliminar la categoría.");
    }
  }

  return (
    <div>
      <div className="admin-page__header">
        <div>
          <h1>Categorías</h1>
          <p className="admin-page__subtitle">Organiza el menú por categorías</p>
        </div>
        <Button onClick={openCreateModal}>+ Nueva categoría</Button>
      </div>

      {error && <p className="admin-error">{error}</p>}
      {loading && <Loader label="Cargando categorías..." />}

      {!loading && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Activa</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td className="is-wrap">{category.description || "—"}</td>
                  <td>{category.active !== false ? "Sí" : "No"}</td>
                  <td>
                    <div className="badge-row">
                      <button className="icon-btn" onClick={() => openEditModal(category)}>
                        Editar
                      </button>
                      <button
                        className="icon-btn icon-btn--danger"
                        onClick={() => handleDelete(category)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && <p className="admin-empty">No hay categorías registradas.</p>}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editing ? "Editar categoría" : "Nueva categoría"}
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

            <label className="field">
              <span>URL de imagen</span>
              <input name="image_url" value={form.image_url} onChange={handleChange} />
            </label>

            <label className="form-check">
              <input type="checkbox" name="active" checked={form.active} onChange={handleChange} />
              Activa
            </label>

            {formError && <p className="admin-error">{formError}</p>}
          </form>
        </Modal>
      )}
    </div>
  );
}
