import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import HeroBanner from "../components/HeroBanner";
import ProductCard from "../components/ProductCard";

function Home() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {

        Promise.all([
            fetch("/api/products")
                .then(res => res.json()),

            fetch("/api/products/categories")
                .then(res => res.json())
        ])
            .then(([productData, categoryData]) => {
                setProducts(productData.products);
                setCategories(categoryData);
            })
            .catch(() => setError("Failed to load catalog"));

    }, []);

    return (
        <main>

            <HeroBanner />

            <div className="main-container">

                <div className="section-heading">
                    <h2>Shop by Category</h2>
                    <Link to="/shop">View All</Link>
                </div>

                <div className="home-categories">

                    {categories.map(category => (

                        <Link
                            className="home-category"
                            key={category.name}
                            to={`/shop?category=${encodeURIComponent(category.name)}`}
                        >
                            <img
                                src={category.image}
                                alt={category.name}
                                loading="lazy"
                            />

                            <h3>{category.name}</h3>

                            <p>{category.count} Products</p>

                        </Link>

                    ))}

                </div>

                <div className="section-heading">
                    <h2>Featured Products</h2>
                    <Link to="/shop?featured=true">View All</Link>
                </div>

                {error && <p>{error}</p>}

                <div className="products-grid">

                    {products.slice(0, 12).map(product => (
                        <ProductCard
                            key={product._id}
                            product={product}
                        />
                    ))}

                </div>

            </div>

        </main>
    );
}

export default Home;