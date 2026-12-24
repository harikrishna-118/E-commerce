import { Link } from "react-router-dom";

function ProductCard({ product }) {

    const discount = Math.round(
        (1 - product.price / product.originalPrice) * 100
    );

    return (
        <div className="product-card">

            <Link to={`/product/${product._id}`}>

                <div className="product-image">

                    {discount > 0 && (
                        <span className="discount-badge">
                            {discount}% OFF
                        </span>
                    )}

                    <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                    />

                </div>

                <p className="product-brand">
                    {product.brand}
                </p>

                <h3>{product.name}</h3>

                <div className="product-price">

                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>

                    <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>

                </div>

            </Link>

        </div>
    );
}

export default ProductCard;