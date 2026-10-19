import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

function Cart() {
    const navigate = useNavigate();

    const {
        cartItems,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        cartTotal,
    } = useCart();

    // Total quantity of all products
    const totalItems = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    if (cartItems.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-5 py-10">
                <h1 className="text-4xl font-bold mb-8">
                    Your Cart
                </h1>

                <p className="text-gray-600 text-lg">
                    Your cart is empty.
                </p>

                <button
                    onClick={() => navigate("/products")}
                    className="mt-6 bg-black text-white px-6 py-3 rounded hover:bg-gray-800"
                >
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-5 py-10">

            <h1 className="text-4xl font-bold mb-8">
                Your Cart
            </h1>

            <div className="grid lg:grid-cols-3 gap-8">

                {/* Left Side */}

                <div className="lg:col-span-2 space-y-6">

                    {cartItems.map((item) => (

                        <div
                            key={item._id || item.id}
                            className="bg-white rounded-lg shadow-md p-4 flex flex-col md:flex-row gap-4 items-center"
                        >

                            <img
                                src={item.image}
                                alt={item.name}
                                className="w-32 h-32 object-cover rounded bg-gray-100"
                                onError={(e) => {
                                    e.target.src =
                                        "https://via.placeholder.com/150?text=No+Image";
                                }}
                            />

                            <div className="flex-1 w-full">

                                <h2 className="text-xl font-semibold">
                                    {item.name}
                                </h2>

                                <p className="text-gray-600 mt-2">
                                    ₹ {item.price}
                                </p>

                                {/* Quantity */}

                                <div className="flex items-center gap-3 mt-4">

                                    <button
                                        onClick={() =>
                                            decreaseQuantity(item._id || item.id)
                                        }
                                        className="w-10 h-10 bg-gray-200 rounded hover:bg-gray-300"
                                    >
                                        -
                                    </button>

                                    <span className="font-semibold text-lg">
                                        {item.quantity}
                                    </span>

                                    <button
                                        onClick={() =>
                                            increaseQuantity(item._id || item.id)
                                        }
                                        className="w-10 h-10 bg-gray-200 rounded hover:bg-gray-300"
                                    >
                                        +
                                    </button>

                                </div>

                            </div>

                            <div className="text-right">

                                <p className="font-bold text-2xl">
                                    ₹ {item.price * item.quantity}
                                </p>

                                <button
                                    onClick={() =>
                                        removeFromCart(item._id || item.id)
                                    }
                                    className="mt-5 bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded"
                                >
                                    Remove
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

                {/* Right Side */}

                <div className="bg-white rounded-lg shadow-md p-6 h-fit sticky top-24">

                    <h2 className="text-3xl font-bold mb-6">
                        Order Summary
                    </h2>

                    <div className="flex justify-between mb-4">

                        <span className="text-gray-600">
                            Total Items
                        </span>

                        <span className="font-semibold">
                            {totalItems}
                        </span>

                    </div>

                    <div className="flex justify-between mb-6 text-2xl font-bold">

                        <span>Total</span>

                        <span>
                            ₹ {cartTotal}
                        </span>

                    </div>

                    <button
                        onClick={() => navigate("/checkout")}
                        className="w-full bg-black hover:bg-gray-800 text-white py-3 rounded-lg text-lg"
                    >
                        Proceed To Checkout
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Cart;