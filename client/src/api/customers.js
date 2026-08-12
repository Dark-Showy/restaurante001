import apiClient from "./client";

export function getCustomers() {
  return apiClient.get("/customers").then((res) => res.data);
}
