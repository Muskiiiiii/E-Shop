import { useEffect, useState } from "react";
import API from "../services/api";

function MyOrders() {

    const [orders, setOrders] = useState([]);

    useEffect(() => {

        const fetchOrders = async () => {

            try {

                // The backend now derives the current user from the JWT
                // (attached automatically by the API interceptor) instead
                // of trusting a user id we pass in, so we just call /me.
                const res = await API.get(`/orders/me`);

                setOrders(res.data.userOrderList);

            } catch (err) {

                console.log(err);

            }

        };

        fetchOrders();

    }, []);

    return (

        <div className="max-w-6xl mx-auto px-5 py-10">

            <h1 className="text-4xl font-bold mb-8">
                My Orders
            </h1>

            {
                orders.length === 0 ? (

                    <p>No orders found.</p>

                ) : (

                    <div className="space-y-6">

                        {
                            orders.map(order => (

                                <div
                                    key={order._id}
                                    className="bg-white shadow rounded-lg p-6"
                                >

                                    <div className="flex justify-between mb-4">

                                        <div>

                                            <p>
                                                <strong>Status:</strong>{" "}
                                                {order.status}
                                            </p>

                                            <p>
                                                <strong>Payment:</strong>{" "}
                                                {order.paymentStatus}
                                            </p>

                                        </div>

                                        <div>

                                            <strong>
                                                ₹ {order.totalPrice}
                                            </strong>

                                        </div>

                                    </div>

                                    <hr className="mb-4" />

                                    {
                                        order.orderItems.map(item => (

                                            <div
                                                key={item._id}
                                                className="flex justify-between mb-3"
                                            >

                                                <div>

                                                    <p className="font-semibold">
                                                        {item.product.name}
                                                    </p>

                                                    <p>
                                                        Qty : {item.quantity}
                                                    </p>

                                                </div>

                                                <p>
                                                    ₹ {item.product.price}
                                                </p>

                                            </div>

                                        ))
                                    }

                                </div>

                            ))
                        }

                    </div>

                )
            }

        </div>

    );

}

export default MyOrders;