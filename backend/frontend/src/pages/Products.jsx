import { useEffect, useState } from "react";
import API from "../services/api";
import ProductCard from "../components/ProductCard";

function Products() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {

        const fetchProducts = async () => {

            try {

                const res = await API.get(`/products?search=${search}`);

                setProducts(
                    res.data.products || res.data
                );

            } catch (error) {

                console.log(error);

            }

        };

        fetchProducts();

    }, [search]);

    return (
        <div className="max-w-7xl mx-auto px-5 py-10">

            <h1 className="text-4xl font-bold mb-8">
                Products
            </h1>

            {/* Search Box */}

            <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-8 focus:outline-none focus:ring-2 focus:ring-black"
            />

            {/* Products */}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                {products.length > 0 ? (

                    products.map((product) => (

                        <ProductCard
                            key={product._id || product.id}
                            product={product}
                        />

                    ))

                ) : (

                    <p className="text-gray-500">
                        No products found.
                    </p>

                )}

            </div>

        </div>
    );
}

export default Products;