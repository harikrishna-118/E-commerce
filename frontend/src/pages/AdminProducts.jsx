import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function AdminProducts({ user, authReady }) {

    const [products, setProducts] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {

        if (user?.role !== "admin") return;

        const controller = new AbortController();

        setLoading(true);
        setMessage("");

        fetch(`/api/admin/products?page=${page}`, {
            credentials: "include",
            signal: controller.signal
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to load products");
                return res.json();
            })
            .then(data => {
                setProducts(data.products);
                setTotalPages(data.totalPages);
                setLoading(false);
            })
            .catch(err => {
                if (err.name !== "AbortError") {
                    setMessage(err.message);
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [user, page]);

    const updateField = (id, field, value) => {

        setProducts(prev =>
            prev.map(product =>
                product._id === id
                    ? { ...product, [field]: value }
                    : product
            )
        );

    };

    const saveProduct = async (product) => {

        if (product.price === "" || product.stock === "") {
            setMessage("Enter price and stock.");
            return;
        }

        setSaving(product._id);
        setMessage("");

        try {

            const response = await fetch(
                `/api/admin/products/${product._id}`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        price: Number(product.price),
                        stock: Number(product.stock),
                        featured: product.featured,
                        active: product.active
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setProducts(prev =>
                prev.map(item =>
                    item._id === data._id ? data : item
                )
            );

            setMessage("Product updated successfully");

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

            <h1>Manage Products</h1>

            {message && <p role="status">{message}</p>}

            {loading ? <p>Loading products...</p> : (

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Featured</th>
                                <th>Active</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {products.map(product => (

                                <tr key={product._id}>

                                    <td>
                                        <div className="admin-product">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                            />

                                            <span>{product.name}</span>
                                        </div>
                                    </td>

                                    <td>{product.category}</td>

                                    <td>
                                        <input
                                            type="number"
                                            min="1"
                                            value={product.price}
                                            onChange={e =>
                                                updateField(
                                                    product._id,
                                                    "price",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </td>

                                    <td>
                                        <input
                                            type="number"
                                            min="0"
                                            value={product.stock}
                                            onChange={e =>
                                                updateField(
                                                    product._id,
                                                    "stock",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </td>

                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={product.featured}
                                            onChange={e =>
                                                updateField(
                                                    product._id,
                                                    "featured",
                                                    e.target.checked
                                                )
                                            }
                                        />
                                    </td>

                                    <td>
                                        <input
                                            type="checkbox"
                                            checked={product.active}
                                            onChange={e =>
                                                updateField(
                                                    product._id,
                                                    "active",
                                                    e.target.checked
                                                )
                                            }
                                        />
                                    </td>

                                    <td>
                                        <button
                                            className="signup-btn"
                                            disabled={!!saving}
                                            onClick={() => saveProduct(product)}
                                        >
                                            {saving === product._id
                                                ? "Saving..."
                                                : "Save"}
                                        </button>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>
            )}

            <div className="pagination">

                <button
                    disabled={page <= 1 || loading || !!saving}
                    onClick={() => setPage(p => p - 1)}
                >
                    Previous
                </button>

                <span>Page {page} of {totalPages}</span>

                <button
                    disabled={page >= totalPages || loading || !!saving}
                    onClick={() => setPage(p => p + 1)}
                >
                    Next
                </button>

            </div>

        </main>
    );
}

export default AdminProducts;