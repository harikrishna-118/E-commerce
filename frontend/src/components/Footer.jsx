import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

import "./Footer.css";

function Footer() {

    return (
        <footer className="footer">

            <div className="footer-grid">

                <div>
                    <h2 className="footer-logo">
                        <ShoppingBag />
                        ShopSphere
                    </h2>

                    <p>
                        Discover products across 31 categories
                        in one marketplace.
                    </p>
                </div>

                <div>
                    <h3>Quick Links</h3>
                    <Link to="/">Home</Link>
                    <Link to="/shop">All Products</Link>
                    <Link to="/cart">Shopping Cart</Link>
                </div>

                <div>
                    <h3>My Account</h3>
                    <Link to="/orders">My Orders</Link>
                    <Link to="/cart">My Cart</Link>
                </div>

                <div>
                    <h3>Catalog Credits</h3>

                    <p>
                        Product data and photos provided by
                        Amazon.com through the Amazon Berkeley
                        Objects dataset.
                    </p>

                    <a
                        href="https://amazon-berkeley-objects.s3.us-east-1.amazonaws.com/index.html"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Dataset Source
                    </a>

                    <a
                        href="https://creativecommons.org/licenses/by/4.0/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        CC BY 4.0 License
                    </a>
                </div>

            </div>

            <div className="footer-bottom">
                © {new Date().getFullYear()} ShopSphere |
                Educational MERN Project. Demo prices and orders only.
            </div>

        </footer>
    );
}

export default Footer;