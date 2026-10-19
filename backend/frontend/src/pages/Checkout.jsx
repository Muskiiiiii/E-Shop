import { useState } from "react";
import { useCart } from "../context/CartContext";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Checkout() {
    const {
        cartItems,
        cartTotal,
        clearCart,
    } = useCart();

    const [shipping, setShipping] = useState({
        fullName: "",
        phone: "",
        shippingAddress1: "",
        shippingAddress2: "",
        city: "",
        state: "",
        zip: "",
        country: "",
    });

    const handleChange = (e) => {
        setShipping({
            ...shipping,
            [e.target.name]: e.target.value,
        });
    };

    const placeOrder = async () => {
        // Basic validation
        if (
            !shipping.phone ||
            !shipping.shippingAddress1 ||
            !shipping.city ||
            !shipping.zip ||
            !shipping.country
        ) {
            alert("Please fill all required fields.");
            return;
        }

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                alert("Please login first.");
                return;
            }

            // The order's owner is now always taken from the JWT on the
            // backend, so we no longer send a user id from the client.
            const orderData = {
                orderItems: cartItems.map((item) => ({
                    product: item._id || item.id,
                    quantity: item.quantity,
                })),

                shippingAddress1: shipping.shippingAddress1,
                shippingAddress2: shipping.shippingAddress2,
                city: shipping.city,
                zip: shipping.zip,
                country: shipping.country,
                phone: shipping.phone,
            };

            // Step 1: Create order in your backend
            const response = await API.post("/orders", orderData);

            const order = response.data;

            console.log("Order Created:", order);

            const razorpayResponse = await API.post("/payments/create-order", {
                orderId: order._id,
            });

            console.log("Razorpay Response:", razorpayResponse.data);
            console.log("Frontend Key:", import.meta.env.VITE_RAZORPAY_KEY_ID);
            console.log("Window Razorpay:", window.Razorpay);

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,

                amount: razorpayResponse.data.amount,

                currency: razorpayResponse.data.currency,

                name: "ShopHub",

                description: "Order Payment",

                order_id: razorpayResponse.data.razorpayOrderId,

            handler: async function (paymentResponse) {

                try {

                    await API.post("/payments/verify", paymentResponse);

                    clearCart();

                    alert("Payment Successful!");

                } catch (err) {

                    console.log(err);

                    alert("Payment Verification Failed");

                }

            },

                prefill: {
                    name: shipping.fullName,

                    contact: shipping.phone,
                },

                theme: {
                    color: "#000000",
                },
            };

            const paymentObject = new window.Razorpay(options);

            paymentObject.open();


            // Razorpay integration will go here next
        } catch (error) {
            console.error(error);

            if (error.response) {
                alert(error.response.data.message || "Failed to create order.");
            } else {
                alert("Server Error");
            }
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-5 py-10">

            <h1 className="text-4xl font-bold mb-8">
                Checkout
            </h1>

            <div className="grid lg:grid-cols-3 gap-8">

                {/* Shipping Form */}

                <div className="lg:col-span-2 bg-white shadow rounded-lg p-6">

                    <h2 className="text-2xl font-semibold mb-6">
                        Shipping Address
                    </h2>

                    <div className="grid md:grid-cols-2 gap-5">

                        <input
                            type="text"
                            name="fullName"
                            value={shipping.fullName}
                            onChange={handleChange}
                            placeholder="Full Name"
                            className="border p-3 rounded"
                        />

                        <input
                            type="text"
                            name="phone"
                            value={shipping.phone}
                            onChange={handleChange}
                            placeholder="Phone Number"
                            className="border p-3 rounded"
                        />

                        <input
                            type="text"
                            name="shippingAddress1"
                            value={shipping.shippingAddress1}
                            onChange={handleChange}
                            placeholder="Address Line 1"
                            className="border p-3 rounded md:col-span-2"
                        />

                        <input
                            type="text"
                            name="shippingAddress2"
                            value={shipping.shippingAddress2}
                            onChange={handleChange}
                            placeholder="Address Line 2"
                            className="border p-3 rounded md:col-span-2"
                        />

                        <input
                            type="text"
                            name="city"
                            value={shipping.city}
                            onChange={handleChange}
                            placeholder="City"
                            className="border p-3 rounded"
                        />

                        <input
                            type="text"
                            name="state"
                            value={shipping.state}
                            onChange={handleChange}
                            placeholder="State"
                            className="border p-3 rounded"
                        />

                        <input
                            type="text"
                            name="zip"
                            value={shipping.zip}
                            onChange={handleChange}
                            placeholder="ZIP Code"
                            className="border p-3 rounded"
                        />

                        <input
                            type="text"
                            name="country"
                            value={shipping.country}
                            onChange={handleChange}
                            placeholder="Country"
                            className="border p-3 rounded"
                        />

                    </div>

                </div>

                {/* Order Summary */}

                <div className="bg-white shadow rounded-lg p-6 h-fit">

                    <h2 className="text-2xl font-semibold mb-6">
                        Order Summary
                    </h2>

                    {cartItems.map((item) => (

                        <div
                            key={item._id || item.id}
                            className="flex justify-between mb-4"
                        >

                            <div>

                                <p className="font-semibold">
                                    {item.name}
                                </p>

                                <p className="text-gray-500 text-sm">
                                    Qty : {item.quantity}
                                </p>

                            </div>

                            <p>
                                ₹ {item.price * item.quantity}
                            </p>

                        </div>

                    ))}

                    <hr className="my-5" />

                    <div className="flex justify-between font-bold text-xl">

                        <span>Total</span>

                        <span>
                            ₹ {cartTotal}
                        </span>

                    </div>

                    <button
                        onClick={placeOrder}
                        className="mt-8 w-full bg-black text-white py-3 rounded hover:bg-gray-800"
                    >
                        Proceed To Payment
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Checkout;