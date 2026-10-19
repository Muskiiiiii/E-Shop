import { useNavigate } from 'react-router-dom';

function ProductCard({ product }) {
    const navigate = useNavigate();

    const handleViewProduct = () => {
        console.log('BUTTON CLICKED');
        console.log('Product object:', product);
        console.log('Navigating to:', `/products/${product._id || product.id}`);

        navigate(`/products/${product._id || product.id}`);
    };

    return (
        <div className="border rounded-lg shadow-md overflow-hidden hover:shadow-xl transition bg-white flex flex-col h-[380px]">
            <div className="w-full h-52 bg-gray-100 flex items-center justify-center overflow-hidden">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.src =
                            'https://via.placeholder.com/300x200?text=No+Image';
                    }}
                />
            </div>

            <div className="p-4 flex flex-col flex-1">
                <h2 className="text-lg font-bold">
                    {product.name}
                </h2>

                <p className="text-gray-600 mt-2">
                    ₹ {product.price}
                </p>

                <button
                    onClick={handleViewProduct}
                    className="mt-auto w-full bg-black text-white py-2 rounded cursor-pointer"
                    type="button"
                >
                    View Product
                </button>
            </div>
        </div>
    );
}

export default ProductCard;