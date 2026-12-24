import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";

function Shop() {

    const [params, setParams] = useSearchParams();

    const [data, setData] = useState({
        products: [],
        brands: [],
        colors: [],
        total: 0,
        totalPages: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const query = params.toString();
    const page = Number(params.get("page")) || 1;

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError("");

        fetch(`/api/products?${query}`, {
            signal: controller.signal
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch products");
                return res.json();
            })
            .then(result => {
                setData(result);
                setLoading(false);
            })
            .catch(err => {
                if (err.name !== "AbortError") {
                    setError(err.message);
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [query]);

    const updateFilter = (key, value) => {

        const newParams = new URLSearchParams(params);

        if (value) {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }

        if (key !== "page") {
            newParams.delete("page");
        }

        setParams(newParams);
    };

    const clearFilters = () => {

        const newParams = new URLSearchParams(params);

        ["brand", "color", "minPrice", "maxPrice", "sort", "page"]
            .forEach(key => newParams.delete(key));

        setParams(newParams);
    };

    return (
        <main className="main-container">

            <h1>
                {params.get("q")
                    ? `Search results for "${params.get("q")}"`
                    : params.get("category") || "All Products"}
            </h1>

            <p>{data.total} Products found</p>

            <div className="filter-bar">

                <label>
                    Brand

                    <select
                        value={params.get("brand") || ""}
                        onChange={e => updateFilter("brand", e.target.value)}
                    >
                        <option value="">All Brands</option>

                        {data.brands.map(brand => (
                            <option key={brand} value={brand}>
                                {brand}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Color

                    <select
                        value={params.get("color") || ""}
                        onChange={e => updateFilter("color", e.target.value)}
                    >
                        <option value="">All Colors</option>

                        {data.colors.map(color => (
                            <option key={color} value={color}>
                                {color}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Min Price

                    <input
                        type="number"
                        min="0"
                        placeholder="₹ 0"
                        value={params.get("minPrice") || ""}
                        onChange={e =>
                            updateFilter("minPrice", e.target.value)
                        }
                    />
                </label>

                <label>
                    Max Price

                    <input
                        type="number"
                        min="0"
                        placeholder="Any"
                        value={params.get("maxPrice") || ""}
                        onChange={e =>
                            updateFilter("maxPrice", e.target.value)
                        }
                    />
                </label>

                <label>
                    Sort by

                    <select
                        value={params.get("sort") || ""}
                        onChange={e =>
                            updateFilter("sort", e.target.value)
                        }
                    >
                        <option value="">Featured</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                    </select>
                </label>

                <button onClick={clearFilters}>
                    Clear Filters
                </button>

            </div>

            {loading && <h3>Loading products...</h3>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                <>

                    {data.products.length === 0 && (
                        <h3>No products found</h3>
                    )}

                    <div className="products-grid">

                        {data.products.map(product => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}

                    </div>

                    {data.totalPages > 1 && (
                        <div className="pagination">

                            <button
                                disabled={page <= 1}
                                onClick={() => updateFilter("page", page - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {page} of {data.totalPages}
                            </span>

                            <button
                                disabled={page >= data.totalPages}
                                onClick={() => updateFilter("page", page + 1)}
                            >
                                Next
                            </button>

                        </div>
                    )}

                </>
            )}

        </main>
    );
}

export default Shop;