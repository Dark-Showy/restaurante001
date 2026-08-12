import apiClient from "./client";

export function createOrder(payload) {
  return apiClient.post("/orders", payload).then((res) => res.data);
}

export function trackOrder(trackingCode) {
  return apiClient.get(`/orders/track/${trackingCode}`).then((res) => res.data);
}

export function getOrders(status) {
  const params = status ? { status } : undefined;
  return apiClient.get("/orders", { params }).then((res) => res.data);
}

export function updateOrderStatus(id, status) {
  return apiClient.patch(`/orders/${id}/status`, { status }).then((res) => res.data);
}
