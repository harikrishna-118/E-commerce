import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function AdminOrders({ user, authReady }) {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState("");
    const [message, setMessage] = useState("");

    const statuses = [
        "Placed",
        "Processing",
        "Shipped",
        "Delivered"
    ];

    useEffect(() => {

        if (user?.role !== "admin") return;

        const controller = new AbortController();

        setLoading(true);

        fetch("/api/admin/orders", {
            credentials: "include",
            signal: controller.signal
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch orders");
                return res.json();
            })
            .then(data => {
                setOrders(data);
                setLoading(false);
            })
            .catch(error => {
                if (error.name !== "AbortError") {
                    setMessage(error.message);
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [user]);

    const updateStatus = async (order) => {

        const nextStatus =
            statuses[statuses.indexOf(order.orderStatus) + 1];

        if (!nextStatus) return;

        setSaving(order._id);
        setMessage("");

        try {

            const response = await fetch(
                `/api/admin/orders/${order._id}`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        orderStatus: nextStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setOrders(prev =>
                prev.map(item =>
                    item._id === data._id
                        ? { ...item, orderStatus: data.orderStatus }
                        : item
                )
            );

            setMessage("Order status updated successfully");

        } catch (error) {

            setMessage(error.message);

        } finally {

            setSaving("");
        }
    };

    if (!authReady) return <p>Checking access...</p>;

    if (user?.role !== "admin") {
        return <h2 className="main-container">Access Denied</h2>;
    }

    return (
        <main className="main-container">

            <Link to="/admin">← Back to Dashboard</Link>

            <h1>Manage Orders</h1>

            {loading && <p>Loading orders...</p>}

            {message && <p role="status">{message}</p>}

            {!loading && orders.length === 0 && (
                <h3>No orders found.</h3>
            )}

            {!loading && orders.length > 0 && (

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Payment</th>
                                <th>Order Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {orders.map(order => (

                                <tr key={order._id}>

                                    <td>
                                        #{order._id.slice(-8).toUpperCase()}
                                    </td>

                                    <td>
                                        {order.user?.name || "Customer"}
                                    </td>

                                    <td>₹{order.totalAmount}</td>

                                    <td>{order.paymentStatus}</td>

                                    <td>
                                        <span className="order-status">
                                            {order.orderStatus}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="signup-btn"
                                            disabled={
                                                !!saving ||
                                                order.orderStatus === "Delivered"
                                            }
                                            onClick={() => updateStatus(order)}
                                        >
                                            {saving === order._id
                                                ? "Updating..."
                                                : order.orderStatus === "Delivered"
                                                    ? "Completed"
                                                    : "Mark as " + statuses[
                                                        statuses.indexOf(
                                                            order.orderStatus
                                                        ) + 1
                                                    ]}
                                        </button>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>
            )}

        </main>
    );
}

export default AdminOrders;