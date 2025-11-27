import client from "./client";

// Auth API
export const authAPI = {
  login: (data) => client.post("/v1/auth/web/public/login", data),
  signup: (data) => client.post("/v1/auth/web/public/signup", data),
  logout: () => client.post("/v1/auth/web/all/logout"),
  refresh: (data) => client.post("/v1/auth/web/public/refresh", data),
};

// User API
export const userAPI = {
  getProfile: () => client.get("/v1/user/web/all/profile"),
  updateProfile: (data) => client.patch("/v1/user/web/all/profile", data),
  // Master
  getUsers: (params) => client.get("/v1/user/web/master/users", { params }),
  getUser: (userId) => client.get(`/v1/user/web/master/users/${userId}`),
  // Signup Requests
  getSignupRequests: (params) =>
    client.get("/v1/auth/web/master-hub-manager/signup-requests", { params }),
  approveSignup: (userId, data) =>
    client.post(
      `/v1/auth/web/master-hub-manager/signup-requests/${userId}/approve`,
      data
    ),
  rejectSignup: (userId, data) =>
    client.post(
      `/v1/auth/web/master-hub-manager/signup-requests/${userId}/reject`,
      data
    ),
};

// Hub API
export const hubAPI = {
  // All
  getHubs: () => client.get("/v1/hub/web/all/hubs"),
  getHub: (id) => client.get(`/v1/hub/web/all/hubs/${id}`),
  // Master
  createHub: (data) => client.post("/v1/hub/web/master/hubs", data),
  updateHub: (id, data) => client.patch(`/v1/hub/web/master/hubs/${id}`, data),
  deleteHub: (id) => client.delete(`/v1/hub/web/master/hubs/${id}`),
};

// Product API
export const productAPI = {
  // Company User
  createProduct: (data) =>
    client.post("/v1/product/web/company-user/products", data),
  getMyProducts: (params) =>
    client.get("/v1/product/web/company-user/products", { params }),
  getProduct: (id) => client.get(`/v1/product/web/company-user/products/${id}`),
  updateProduct: (id, data) =>
    client.put(`/v1/product/web/company-user/products/${id}`, data),
  deleteProduct: (id) =>
    client.delete(`/v1/product/web/company-user/products/${id}`),
};

// Inventory API
export const inventoryAPI = {
  // Hub Manager
  getStocks: (params) =>
    client.get("/v1/inventory/web/hub-manager/stocks", { params }),
  adjustStock: (productId, data) =>
    client.put(
      `/v1/inventory/web/hub-manager/stocks/${productId}/adjust`,
      data
    ),
};

// Order API
export const orderAPI = {
  // Company User
  createOrder: (data) => client.post("/v1/order/web/company-user/orders", data),
  getMyOrders: (params) =>
    client.get("/v1/order/web/company-user/orders", { params }),
  getOrder: (orderId) =>
    client.get(`/v1/order/web/company-user/orders/${orderId}`),
  cancelOrder: (orderId) =>
    client.post(`/v1/order/web/company-user/orders/${orderId}/cancel`),
  // Hub Manager
  getHubOrders: (params) =>
    client.get("/v1/order/web/hub-manager/orders", { params }),
  // Master
  getAllOrders: (params) =>
    client.get("/v1/order/web/master/orders", { params }),
};

// Hub Delivery API
export const hubDeliveryAPI = {
  // Driver
  getDelivery: (id) =>
    client.get(`/v1/hub-delivery/web/drivers/deliveries/${id}`),
  departSegment: (id, index) =>
    client.put(
      `/v1/hub-delivery/web/drivers/deliveries/${id}/segments/${index}/depart`
    ),
  arriveSegment: (id, index) =>
    client.put(
      `/v1/hub-delivery/web/drivers/deliveries/${id}/segments/${index}/arrive`
    ),
  // Hub Manager
  getDeliveries: (params) =>
    client.get("/v1/hub-delivery/web/hub-manager/deliveries", { params }),
  // Master
  getAllDeliveries: (params) =>
    client.get("/v1/hub-delivery/web/master/deliveries", { params }),
};

// Track API
export const trackAPI = {
  getOrderTrack: (orderId) =>
    client.get(`/v1/track/web/company-user/tracks/order/${orderId}`),
};

// Hub Driver API
export const hubDriverAPI = {
  getDrivers: (params) =>
    client.get("/v1/hub-driver/web/master/drivers", { params }),
};

// Last Mile Driver API
export const lastMileDriverAPI = {
  getDrivers: (params) =>
    client.get("/v1/last-mile-driver/web/hub-manager/drivers", { params }),
};
