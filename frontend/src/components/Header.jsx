import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Search,
    ShoppingCart,
    ShoppingBag,
    UserRound
} from "lucide-react";

import "./Header.css";

function Header({
    user,
    cartCount = 0,
    onLogin,
    onSignup,
    onLogout
}) {

    const [search, setSearch] = useState("");
    const navigate = useNavigate();

    const handleSearch = (e) => {

        e.preventDefault();

        if (search.trim()) {
            navigate(`/shop?q=${encodeURIComponent(search.trim())}`);
        }
    };

    return (
        <header className="header">

            {/* Logo */}

            <Link to="/" className="logo">
                <ShoppingBag size={30} />
                ShopSphere
            </Link>


            {/* Search Bar */}

            <form className="search-bar" onSubmit={handleSearch}>

                <Search size={20} />

                <input
                    type="text"
                    placeholder="Search products, brands and categories"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <button type="submit">
                    Search
                </button>

            </form>


            {/* Authentication and Cart */}

            <div className="header-actions">

                {user ? (

                    <>

                        <span className="username">
                            <UserRound size={20} />
                            {user.name}
                        </span>

                        <Link to="/orders" className="login-btn">
                            My Orders
                        </Link>
                        {user.role === "admin" && (
    <Link to="/admin" className="signup-btn">
        Admin Dashboard
    </Link>
)}

                        <button
                            className="login-btn"
                            onClick={onLogout}
                        >
                            Logout
                        </button>

                    </>

                ) : (

                    <>

                        <button
                            className="login-btn"
                            onClick={onLogin}
                        >
                            Login
                        </button>

                        <button
                            className="signup-btn"
                            onClick={onSignup}
                        >
                            Sign Up
                        </button>

                    </>

                )}

                {/* Cart Button */}

                <Link to="/cart" className="cart-btn">
                    <ShoppingCart size={24} />
                    <span>{cartCount}</span>
                </Link>

            </div>

        </header>
    );
}

export default Header;