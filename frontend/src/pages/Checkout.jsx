import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, CreditCard, Wallet } from "lucide-react";

function Checkout({
    cart,
    user,
    authReady,
    onLogin,
    onSignup,
    onClearCart
}) {

    const [shippingAddress, setShippingAddress] = useState({
        name: "Demo Customer",
        address: "123 Example Street",
        city: "Demo City",
        pincode: "123456"
    });

    const [paymentMethod, setPaymentMethod] = useState("demo-online");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [order, setOrder] = useState(null);

    const subtotal = cart.reduce(
        (total, item) =>
            total + item.product.price * item.quantity,
        0
    );

    const delivery = subtotal >= 1499 ? 0 : 79;

    const placeOrder = async (e) => {

        e.preventDefault();

        if (!user || loading) return;

        setLoading(true);
        setError("");

        try {

            const response = await fetch(
                "/api/orders",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({

                        items: cart.map(item => ({
                            productId: item.product._id,
                            quantity: item.quantity,
                            size: item.size
                        })),

                        shippingAddress,
                        paymentMethod
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setOrder(data.order);
            onClearCart();

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    };

    if (order) {

        return (
            <div className="empty-cart">

                <CheckCircle size={65} color="green" />

                <h1>Order Placed Successfully!</h1>

                <p>Order ID: {order._id}</p>

                <h2>Total: ₹{order.totalAmount}</h2>

                <p>This is a demo order. No real money charged.</p>

                <Link className="checkout-btn" to="/shop">
                    Continue Shopping
                </Link>

            </div>
        );
    }

    if (!authReady) {
        return <h2>Checking login session...</h2>;
    }

    if (!cart.length) {

        return (
            <div className="empty-cart">
                <h2>Your cart is empty</h2>
                <Link className="checkout-btn" to="/shop">
                    Shop Products
                </Link>
            </div>
        );
    }

    if (!user) {

        return (
            <div className="empty-cart">

                <h2>Please login to continue</h2>

                <p>Your cart will be saved.</p>

                <div className="header-actions">

                    <button className="login-btn" onClick={onLogin}>
                        Login
                    </button>

                    <button className="signup-btn" onClick={onSignup}>
                        Sign Up
                    </button>

                </div>

            </div>
        );
    }

    return (
        <main className="main-container">

            <h1>Checkout</h1>

            <form className="cart-layout" onSubmit={placeOrder}>

                <div>

                    <section className="checkout-panel">

                        <h2>Delivery Details</h2>

                        <p>Demo project — use sample information only.</p>

                        {["name", "address", "city", "pincode"].map(field => (

                            <label key={field}>

                                {field.charAt(0).toUpperCase() + field.slice(1)}

                                <input
                                    required
                                    value={shippingAddress[field]}
                                    onChange={e =>
                                        setShippingAddress(prev => ({
                                            ...prev,
                                            [field]: e.target.value
                                        }))
                                    }
                                />

                            </label>

                        ))}

                    </section>

                    <section className="checkout-panel">

                        <h2>Payment Method</h2>

                        <label className="payment-option">

                            <input
                                type="radio"
                                name="payment"
                                checked={paymentMethod === "demo-online"}
                                onChange={() =>
                                    setPaymentMethod("demo-online")
                                }
                            />

                            <CreditCard />

                            Simulated Online Payment

                        </label>

                        <label className="payment-option">

                            <input
                                type="radio"
                                name="payment"
                                checked={paymentMethod === "demo-cod"}
                                onChange={() =>
                                    setPaymentMethod("demo-cod")
                                }
                            />

                            <Wallet />

                            Cash on Delivery (Demo)

                        </label>

                        <p>No actual payment or delivery takes place.</p>

                    </section>

                </div>

                <div className="order-summary">

                    <h2>Order Summary</h2>

                    <div>
                        <span>Subtotal</span>
                        <strong>₹{subtotal}</strong>
                    </div>

                    <div>
                        <span>Delivery</span>
                        <strong>{delivery ? `₹${delivery}` : "Free"}</strong>
                    </div>

                    <hr />

                    <div>
                        <h3>Total</h3>
                        <h3>₹{subtotal + delivery}</h3>
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    <button
                        className="add-cart-btn"
                        disabled={loading}
                    >
                        {loading ? "Placing Order..." : "Confirm Demo Order"}
                    </button>

                </div>

            </form>

        </main>
    );
}

export default Checkout;