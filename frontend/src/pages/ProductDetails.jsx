import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, Minus, Plus } from "lucide-react";

import ProductCard from "../components/ProductCard";

function ProductDetails({ onAddToCart }) {

    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [selectedImage, setSelectedImage] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        setProduct(null);
        setError("");
        setQuantity(1);

        fetch(`/api/products/${id}`, {
            signal: controller.signal
        })
            .then(res => {
                if (!res.ok) throw new Error("Product not found");
                return res.json();
            })
            .then(data => {

                setProduct(data.product);
                setRelatedProducts(data.relatedProducts);

                setSelectedImage(
                    data.product.images?.[0] || data.product.image
                );

                setSelectedSize(data.product.sizes?.[0] || "");

                window.scrollTo(0, 0);
            })
            .catch(err => {
                if (err.name !== "AbortError") setError(err.message);
            });

        return () => controller.abort();

    }, [id]);

    if (error) return <h2>{error}</h2>;

    if (!product) return <h2>Loading product...</h2>;

    return (
        <main className="main-container">

            <p>
                <Link to="/">Home</Link> /{" "}

                <Link
                    to={`/shop?category=${encodeURIComponent(product.category)}`}
                >
                    {product.category}
                </Link>
            </p>

            <div className="product-details">

                {/* Product Images */}
                <div className="product-gallery">

                    <img
                        className="main-product-image"
                        src={selectedImage}
                        alt={product.name}
                    />

                    <div className="thumbnail-list">

                        {(product.images?.length
                            ? product.images
                            : [product.image]
                        ).map(image => (

                            <button
                                key={image}
                                onClick={() => setSelectedImage(image)}
                                className={
                                    selectedImage === image ? "selected" : ""
                                }
                            >
                                <img src={image} alt="Product view" />
                            </button>

                        ))}

                    </div>

                </div>

                {/* Product Information */}
                <div className="product-info">

                    <p>{product.brand}</p>

                    <h1>{product.name}</h1>

                    <div className="detail-price">

                        <strong>₹{product.price.toLocaleString("en-IN")}</strong>

                        <del>
                            ₹{product.originalPrice.toLocaleString("en-IN")}
                        </del>

                    </div>

                    <p>Category: {product.category}</p>
                    <p>Color: {product.color}</p>
                    <p>Model: {product.model || "Not specified"}</p>
                    <p>Material: {product.material || "Not specified"}</p>

                    <p className="stock-info">
                        {product.stock > 0 ? "In Stock" : "Out of Stock"}
                    </p>

                    {product.sizes?.length > 0 && (
                        <div className="size-options">

                            <h4>Select Size</h4>

                            {product.sizes.map(size => (
                                <button
                                    key={size}
                                    className={
                                        selectedSize === size ? "selected" : ""
                                    }
                                    onClick={() => setSelectedSize(size)}
                                >
                                    {size}
                                </button>
                            ))}

                        </div>
                    )}

                    <div className="quantity-selector">

                        <button
                            aria-label="Decrease quantity"
                            onClick={() =>
                                setQuantity(q => Math.max(1, q - 1))
                            }
                        >
                            <Minus size={16} />
                        </button>

                        <span>{quantity}</span>

                        <button
                            aria-label="Increase quantity"
                            disabled={product.stock <= quantity}
                            onClick={() =>
                                setQuantity(q =>
                                    Math.min(product.stock, q + 1)
                                )
                            }
                        >
                            <Plus size={16} />
                        </button>

                    </div>

                    <button
                        className="add-cart-btn"
                        disabled={!onAddToCart || product.stock === 0}
                        onClick={() =>
                            onAddToCart(product, quantity, selectedSize)
                        }
                    >
                        <ShoppingCart size={20} />
                        Add to Cart
                    </button>

                    <div className="description">

                        <h3>Product Description</h3>

                        <p>{product.description}</p>

                    </div>

                </div>

            </div>

            <h2>Related Products</h2>

            <div className="products-grid">

                {relatedProducts.map(item => (
                    <ProductCard key={item._id} product={item} />
                ))}

            </div>

        </main>
    );
}

export default ProductDetails;