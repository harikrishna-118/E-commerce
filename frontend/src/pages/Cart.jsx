import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, ShoppingCart } from "lucide-react";

function Cart({ cart, updateQuantity, removeFromCart }) {

    const subtotal = cart.reduce(
        (total, item) =>
            total + item.product.price * item.quantity,
        0
    );

    const delivery = subtotal >= 1499 || subtotal === 0 ? 0 : 79;
    const total = subtotal + delivery;

    return (
        <main className="main-container">

            <h1>Shopping Cart</h1>

            {cart.length === 0 ? (

                <div className="empty-cart">

                    <ShoppingCart size={60} />

                    <h2>Your cart is empty</h2>

                    <Link className="checkout-btn" to="/shop">
                        Continue Shopping
                    </Link>

                </div>

            ) : (

                <div className="cart-layout">

                    <div className="cart-items">

                        {cart.map(item => (

                            <div className="cart-item" key={item.key}>

                                <Link to={`/product/${item.product._id}`}>
                                    <img
                                        src={item.product.image}
                                        alt={item.product.name}
                                    />
                                </Link>

                                <div className="cart-product-info">

                                    <h3>{item.product.name}</h3>

                                    {item.size && (
                                        <p>Size: {item.size}</p>
                                    )}

                                    <p>₹{item.product.price}</p>

                                    <div className="quantity-selector">

                                        <button
                                            disabled={item.quantity <= 1}
                                            onClick={() =>
                                                updateQuantity(
                                                    item.key,
                                                    item.quantity - 1
                                                )
                                            }
                                        >
                                            <Minus size={16} />
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            disabled={
                                                item.quantity >= item.product.stock
                                            }
                                            onClick={() =>
                                                updateQuantity(
                                                    item.key,
                                                    item.quantity + 1
                                                )
                                            }
                                        >
                                            <Plus size={16} />
                                        </button>

                                    </div>

                                </div>

                                <div className="cart-item-total">

                                    <strong>
                                        ₹{item.product.price * item.quantity}
                                    </strong>

                                    <button
                                        aria-label="Remove product"
                                        onClick={() => removeFromCart(item.key)}
                                    >
                                        <Trash2 size={18} /> Remove
                                    </button>

                                </div>

                            </div>

                        ))}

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
                            <h3>₹{total}</h3>
                        </div>

                        <Link className="checkout-btn" to="/checkout">
                            Proceed to Checkout
                        </Link>

                    </div>

                </div>

            )}

        </main>
    );
}

export default Cart;