import {
    BrowserRouter,
    Routes,
    Route
} from 'react-router-dom';
import Register from "./pages/Register";
import Login from "./pages/Login";
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";

function App() {

    return (

        <BrowserRouter>

            <Navbar />

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/products/:id"
                    element={<ProductDetails />}
                />

                <Route
                    path="/cart"
                    element={<Cart />}
                />

                <Route
                    path="/checkout"
                    element={<Checkout />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/my-orders"
                    element={<MyOrders />}
                />

            </Routes>

        </BrowserRouter>

    );
}

export default App;