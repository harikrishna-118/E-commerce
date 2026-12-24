import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

import "./HeroBanner.css";

const banners = [
    {
        title: "Upgrade Your Living Space",
        description: "Discover stylish furniture for your home.",
        category: "Sofas",
        color: "#dcece3"
    },
    {
        title: "Step Into Style",
        description: "Explore our footwear collection.",
        category: "Shoes",
        color: "#f7e3cf"
    },
    {
        title: "Protect Your Essentials",
        description: "Find the perfect case for your phone.",
        category: "Phone Cases",
        color: "#dce7f6"
    }
];

function HeroBanner() {

    const [current, setCurrent] = useState(0);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetch("/api/products/categories")
            .then(res => res.json())
            .then(setCategories)
            .catch(console.error);
    }, []);

    useEffect(() => {

        const timer = setInterval(() => {
            setCurrent(prev => (prev + 1) % banners.length);
        }, 6000);

        return () => clearInterval(timer);

    }, []);

    const banner = banners[current];

    const category = categories.find(
        item => item.name === banner.category
    );

    return (
        <section
            className="hero-banner"
            style={{ backgroundColor: banner.color }}
        >

            <button
                className="hero-arrow"
                aria-label="Previous banner"
                onClick={() =>
                    setCurrent(prev =>
                        (prev - 1 + banners.length) % banners.length
                    )
                }
            >
                <ChevronLeft />
            </button>

            <div className="hero-content">

                <h1>{banner.title}</h1>

                <p>{banner.description}</p>

                <Link
                    className="shop-now"
                    to={`/shop?category=${encodeURIComponent(banner.category)}`}
                >
                    Shop Now <ArrowRight size={18} />
                </Link>

                <div className="hero-dots">

                    {banners.map((item, index) => (
                        <button
                            key={item.category}
                            aria-label={`Show banner ${index + 1}`}
                            className={current === index ? "active" : ""}
                            onClick={() => setCurrent(index)}
                        />
                    ))}

                </div>

            </div>

            {category && (
                <img
                    className="hero-image"
                    src={category.image.replace(
                        "/images/small/",
                        "/images/original/"
                    )}
                    alt={banner.category}
                />
            )}

            <button
                className="hero-arrow"
                aria-label="Next banner"
                onClick={() =>
                    setCurrent(prev => (prev + 1) % banners.length)
                }
            >
                <ChevronRight />
            </button>

        </section>
    );
}

export default HeroBanner;