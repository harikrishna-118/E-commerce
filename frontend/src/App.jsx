import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import CategoryNav from "./components/CategoryNav";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";

import "./App.css";

function App() {

    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState("");
    const [authReady, setAuthReady] = useState(false);

    const [cart, setCart] = useState(() => {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem("shopsphere-cart")
            );
            return Array.isArray(savedCart) ? savedCart : [];
        } catch {
            return [];
        }
    });


    // Check login session

    useEffect(() => {

        fetch("/api/auth/me", {
            credentials: "include"
        })
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data) setUser(data.user);
            })
            .catch(console.error)
            .finally(() => setAuthReady(true));

    }, []);


    // Save cart

    useEffect(() => {

        localStorage.setItem(
            "shopsphere-cart",
            JSON.stringify(cart)
        );

    }, [cart]);


    // Add to cart

    const addToCart = (product, quantity, size) => {

        const key = `${product._id}-${size}`;

        setCart(prevCart => {

            const existingItem = prevCart.find(
                item => item.key === key
            );

            if (existingItem) {

                return prevCart.map(item =>
                    item.key === key
                        ? {
                            ...item,
                            quantity: Math.min(
                                item.quantity + quantity,
                                product.stock
                            )
                        }
                        : item
                );

            }

            return [
                ...prevCart,
                { key, product, quantity, size }
            ];

        });

    };


    // Change quantity

    const updateQuantity = (key, quantity) => {

        setCart(prevCart =>
            prevCart.map(item =>
                item.key === key
                    ? {
                        ...item,
                        quantity: Math.max(
                            1,
                            Math.min(quantity, item.product.stock)
                        )
                    }
                    : item
            )
        );

    };


    // Remove product

    const removeFromCart = (key) => {

        setCart(prevCart =>
            prevCart.filter(item => item.key !== key)
        );

    };


    // Cart count

    const cartCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );


    // Logout

    const handleLogout = async () => {

        try {

            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            setUser(null);

        } catch (error) {

            alert(error.message);
        }
    };


    return (
        <BrowserRouter>

            <Header
                user={user}
                cartCount={cartCount}
                onLogin={() => setAuthMode("login")}
                onSignup={() => setAuthMode("signup")}
                onLogout={handleLogout}
            />

            <CategoryNav />

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/shop"
                    element={<Shop />}
                />

                <Route
                    path="/product/:id"
                    element={
                        <ProductDetails
                            onAddToCart={addToCart}
                        />
                    }
                />

                <Route
                    path="/cart"
                    element={
                        <Cart
                            cart={cart}
                            updateQuantity={updateQuantity}
                            removeFromCart={removeFromCart}
                        />
                    }
                />

                <Route
                    path="/checkout"
                    element={
                        <Checkout
                            cart={cart}
                            user={user}
                            authReady={authReady}
                            onLogin={() => setAuthMode("login")}
                            onSignup={() => setAuthMode("signup")}
                            onClearCart={() => setCart([])}
                        />
                    }
                />

                <Route
                    path="/orders"
                    element={
                        <Orders
                            user={user}
                            authReady={authReady}
                            onLogin={() => setAuthMode("login")}
                        />
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <AdminDashboard
                            user={user}
                            authReady={authReady}
                        />
                    }
                />

                <Route
                    path="/admin/products"
                    element={
                        <AdminProducts
                            user={user}
                            authReady={authReady}
                        />
                    }
                />

                <Route
                    path="/admin/orders"
                    element={
                        <AdminOrders
                            user={user}
                            authReady={authReady}
                        />
                    }
                />

                <Route
                    path="*"
                    element={<h2>Page not found</h2>}
                />

            </Routes>

            <Footer />

            {authMode && (

                <AuthModal
                    key={authMode}
                    mode={authMode}
                    onClose={() => setAuthMode("")}
                    onSwitch={setAuthMode}
                    onLogin={setUser}
                />

            )}

        </BrowserRouter>
    );
}

export default App;