import apiClient from "./client";

export function getProducts(categoryId) {
  const params = categoryId ? { category_id: categoryId } : undefined;
  return apiClient.get("/products", { params }).then((res) => res.data);
}

export function createProduct(payload) {
  return apiClient.post("/products", payload).then((res) => res.data);
}

export function updateProduct(id, payload) {
  return apiClient.put(`/products/${id}`, payload).then((res) => res.data);
}

export function deleteProduct(id) {
  return apiClient.delete(`/products/${id}`).then((res) => res.data);
}
