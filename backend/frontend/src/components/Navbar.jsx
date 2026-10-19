import { Link, useNavigate } from "react-router-dom";
import { useCart } from '../context/CartContext';

function Navbar() {
    const { cartCount } = useCart();

    const loggedInUser = JSON.parse(
        localStorage.getItem("user")
    );

    const navigate = useNavigate();

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");

        window.location.reload();

    };

    return (
        <nav className="bg-black text-white px-6 py-4">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold">
                    ShopHub
                </Link>

                <div className="flex gap-6 items-center">
                    <Link to="/" className="hover:text-gray-300">
                        Home
                    </Link>

                    <Link to="/products" className="hover:text-gray-300">
                        Products
                    </Link>

                    <Link to="/cart" className="relative hover:text-gray-300">
                        Cart
                        {cartCount > 0 && (
                            <span className="absolute -top-3 -right-4 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {
                        loggedInUser ? (
                            <>
                                <Link
                                    to="/my-orders"
                                    className="hover:text-gray-300"
                                >
                                    My Orders
                                </Link>
                                
                                <span className="text-gray-300">
                                    Hello, {loggedInUser.name}
                                </span>

                                <button
                                    onClick={logout}
                                    className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="hover:text-gray-300"
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="hover:text-gray-300"
                                >
                                    Register
                                </Link>
                            </>
                        )
                    }
                    
                    

                </div>
            </div>
        </nav>
    );
}

export default Navbar;