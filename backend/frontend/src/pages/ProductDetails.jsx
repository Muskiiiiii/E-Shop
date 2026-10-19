import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import { useCart } from '../context/CartContext';

function ProductDetails() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await API.get(`/products/${id}`);

                if (res.data.product) {
                    setProduct(res.data.product);
                } else {
                    setProduct(res.data);
                }
            } catch (error) {
                console.log('Error fetching product:', error);
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-5 py-10">
                <p className="text-lg text-gray-600">Loading product...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="max-w-7xl mx-auto px-5 py-10">
                <p className="text-lg text-red-500">Product not found.</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-5 py-10">
            <div className="grid md:grid-cols-2 gap-10 items-start">
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-[450px] object-cover bg-gray-100"
                        onError={(e) => {
                            e.target.src =
                                'https://via.placeholder.com/500x500?text=No+Image';
                        }}
                    />
                </div>

                <div>
                    <h1 className="text-4xl font-bold mb-4">
                        {product.name}
                    </h1>

                    <p className="text-2xl font-semibold text-gray-800 mb-4">
                        ₹ {product.price}
                    </p>

                    <p className="text-gray-600 mb-4">
                        {product.description}
                    </p>

                    <div className="space-y-2 mb-6">
                        <p>
                            <span className="font-semibold">Brand:</span>{' '}
                            {product.brand || 'N/A'}
                        </p>

                        <p>
                            <span className="font-semibold">Stock:</span>{' '}
                            {product.countInStock}
                        </p>

                        <p>
                            <span className="font-semibold">Rating:</span>{' '}
                            {product.rating || 0}
                        </p>
                    </div>

                    <button
                        onClick={() => addToCart(product)}
                        className="bg-black text-white px-6 py-3 rounded hover:bg-gray-800 transition"
                    >
                        Add To Cart
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;