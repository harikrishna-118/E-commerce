import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Orders({ user, authReady, onLogin }) {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        if (!user) {
            setOrders([]);
            return;
        }

        const controller = new AbortController();

        setLoading(true);
        setError("");

        fetch("/api/orders/my-orders", {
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
            .catch(err => {
                if (err.name !== "AbortError") {
                    setError(err.message);
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [user]);

    if (!authReady) return <p>Checking session...</p>;

    if (!user) {
        return (
            <div className="empty-cart">
                <h2>Login to view your orders</h2>

                <button className="login-btn" onClick={onLogin}>
                    Login
                </button>
            </div>
        );
    }

    return (
        <main className="main-container">

            <h1>My Orders</h1>

            {loading && <p>Loading orders...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && orders.length === 0 && (

                <div className="empty-cart">

                    <h2>No orders yet</h2>

                    <Link className="checkout-btn" to="/shop">
                        Start Shopping
                    </Link>

                </div>
            )}

            {orders.map(order => (

                <div className="order-card" key={order._id}>

                    <div className="order-card-header">

                        <div>
                            <strong>
                                Order #{order._id.slice(-8).toUpperCase()}
                            </strong>

                            <p>
                                {new Date(order.createdAt)
                                    .toLocaleDateString("en-IN")}
                            </p>
                        </div>

                        <span className="order-status">
                            {order.orderStatus}
                        </span>

                        <strong>₹{order.totalAmount}</strong>

                    </div>

                    {order.items.map((item, index) => (

                        <div className="order-product" key={index}>

                            <img
                                src={item.image}
                                alt={item.name}
                            />

                            <div>

                                <h3>{item.name}</h3>

                                <p>Quantity: {item.quantity}</p>

                                <p>₹{item.price * item.quantity}</p>

                            </div>

                        </div>

                    ))}

                    <p>
                        Payment:
                        {order.paymentMethod === "demo-online"
                            ? " Simulated Online Payment"
                            : " Demo Cash on Delivery"}
                    </p>

                </div>

            ))}

        </main>
    );
}

export default Orders;