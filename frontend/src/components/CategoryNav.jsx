import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";

import {
    ChevronLeft, ChevronRight, Backpack, BedDouble,
    Layers, Footprints, Armchair, Sofa, Table,
    ShoppingBag, Image, NotebookPen, LampCeiling,
    Lamp, Lightbulb, DoorOpen, Crown, Gem, Diamond,
    Circle, Luggage, Flower2, Coffee, Smartphone,
    LayoutGrid, Square, Package, Grid2X2
} from "lucide-react";

import "./CategoryNav.css";

const categoryIcons = {
    "Backpacks": Backpack,
    "Beds": BedDouble,
    "Bedding & Linens": Layers,
    "Boots": Footprints,
    "Cabinet Handles": DoorOpen,
    "Ceiling & Wall Lights": LampCeiling,
    "Chairs": Armchair,
    "Drinkware": Coffee,
    "Earrings": Diamond,
    "Fashion Jewelry": Gem,
    "Handbags": ShoppingBag,
    "Hats": Crown,
    "Headboards": BedDouble,
    "Lamps": Lamp,
    "Light Bulbs": Lightbulb,
    "Necklaces": Gem,
    "Office Supplies": NotebookPen,
    "Ottomans": Armchair,
    "Phone Cases": Smartphone,
    "Pillows": Square,
    "Planters": Flower2,
    "Rings": Circle,
    "Rugs": Grid2X2,
    "Sandals": Footprints,
    "Shelves": LayoutGrid,
    "Shoes": Footprints,
    "Sofas": Sofa,
    "Stools": Armchair,
    "Suitcases": Luggage,
    "Tables": Table,
    "Wall Art": Image
};

function CategoryNav() {

    const [categories, setCategories] = useState([]);
    const scrollRef = useRef(null);

    useEffect(() => {
        fetch("/api/products/categories")
            .then(res => {
                if (!res.ok) throw new Error("Failed to load categories");
                return res.json();
            })
            .then(setCategories)
            .catch(console.error);
    }, []);

    const scroll = (direction) => {
        scrollRef.current?.scrollBy({
            left: direction * 400,
            behavior: "smooth"
        });
    };

    return (
        <nav className="category-nav">

            <button
                aria-label="Previous categories"
                onClick={() => scroll(-1)}
            >
                <ChevronLeft />
            </button>

            <div className="category-list" ref={scrollRef}>

                {categories.map(category => {

                    const Icon = categoryIcons[category.name] || Package;

                    return (
                        <Link
                            key={category.name}
                            className="category-item"
                            to={`/shop?category=${encodeURIComponent(category.name)}`}
                        >
                            <div className="category-icon">
                                <Icon size={25} strokeWidth={1.7} />
                            </div>

                            <span>{category.name}</span>

                        </Link>
                    );
                })}

            </div>

            <button
                aria-label="Next categories"
                onClick={() => scroll(1)}
            >
                <ChevronRight />
            </button>

        </nav>
    );
}

export default CategoryNav;