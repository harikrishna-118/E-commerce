import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Package,
    Users,
    ShoppingBag,
    IndianRupee
} from "lucide-react";

function AdminDashboard({ user, authReady }) {

    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {

        if (user?.role !== "admin") return;

        fetch("/api/admin/stats", {
            credentials: "include"
        })
            .then(res => {
                if (!res.ok) throw new Error("Access denied");
                return res.json();
            })
            .then(setStats)
            .catch(err => setError(err.message));

    }, [user]);

    if (!authReady) return <p>Checking access...</p>;

    if (user?.role !== "admin") {

        return (
            <div className="empty-cart">

                <h1>Access Denied</h1>

                <p>Only administrators can access this page.</p>

                <Link className="checkout-btn" to="/">
                    Back to Home
                </Link>

            </div>
        );
    }

    return (
        <main className="main-container">

            <h1>Admin Dashboard</h1>
            <p>Manage your ShopSphere store.</p>

            {error && <p>{error}</p>}

            <div className="admin-stats">

                <div className="stat-card">
                    <Package size={26} />
                    <p>Total Products</p>
                    <h2>{stats?.products ?? "..."}</h2>
                </div>

                <div className="stat-card">
                    <Users size={26} />
                    <p>Total Customers</p>
                    <h2>{stats?.customers ?? "..."}</h2>
                </div>

                <div className="stat-card">
                    <ShoppingBag size={26} />
                    <p>Total Orders</p>
                    <h2>{stats?.orders ?? "..."}</h2>
                </div>

                <div className="stat-card">
                    <IndianRupee size={26} />
                    <p>Demo Order Value</p>
                    <h2>₹{stats?.orderValue ?? "..."}</h2>
                </div>

            </div>

            <div className="admin-menu">

                <Link className="checkout-btn" to="/admin/products">
                    Manage Products
                </Link>

                <Link className="checkout-btn" to="/admin/orders">
                    Manage Orders
                </Link>

            </div>

        </main>
    );
}

export default AdminDashboard;