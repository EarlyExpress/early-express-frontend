import "./StatusBadge.css";

const statusColors = {
  // Order Status
  PENDING: "gray",
  CONFIRMED: "blue",
  PROCESSING: "yellow",
  SHIPPED: "purple",
  DELIVERED: "green",
  CANCELLED: "red",
  // Delivery Status
  CREATED: "gray",
  WAITING: "yellow",
  IN_PROGRESS: "blue",
  IN_TRANSIT: "purple",
  COMPLETED: "green",
  // Driver Status
  AVAILABLE: "green",
  ON_DELIVERY: "blue",
  OFF_DUTY: "gray",
  // Signup Status
  APPROVED: "green",
  REJECTED: "red",
};

export default function StatusBadge({ status }) {
  const color = statusColors[status] || "gray";

  return <span className={`status-badge status-${color}`}>{status}</span>;
}
