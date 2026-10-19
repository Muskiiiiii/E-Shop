import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {

    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    // ================= ADD TO CART =================
    const addToCart = (product) => {

        const productId = product._id || product.id;

        setCartItems((prevItems) => {

            const existingItem = prevItems.find((item) => {
                const itemId = item._id || item.id;
                return itemId === productId;
            });

            if (existingItem) {

                return prevItems.map((item) => {
                    const itemId = item._id || item.id;

                    if (itemId === productId) {
                        return {
                            ...item,
                            quantity: item.quantity + 1
                        };
                    }

                    return item;
                });

            }

            return [
                ...prevItems,
                {
                    ...product,
                    quantity: 1
                }
            ];

        });

    };

    // ================= REMOVE =================
    const removeFromCart = (productId) => {

        setCartItems((prevItems) =>
            prevItems.filter((item) => {

                const itemId = item._id || item.id;

                return itemId !== productId;

            })
        );

    };

    // ================= INCREASE =================
    const increaseQuantity = (productId) => {

        setCartItems((prevItems) =>
            prevItems.map((item) => {

                const itemId = item._id || item.id;

                if (itemId === productId) {
                    return {
                        ...item,
                        quantity: item.quantity + 1
                    };
                }

                return item;

            })
        );

    };

    // ================= DECREASE =================
    const decreaseQuantity = (productId) => {

        setCartItems((prevItems) =>
            prevItems
                .map((item) => {

                    const itemId = item._id || item.id;

                    if (itemId === productId) {
                        return {
                            ...item,
                            quantity: item.quantity - 1
                        };
                    }

                    return item;

                })
                .filter((item) => item.quantity > 0)
        );

    };

    // ================= CLEAR CART =================
    const clearCart = () => {
        setCartItems([]);
    };

    // ================= CART COUNT =================
    const cartCount = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // ================= CART TOTAL =================
    const cartTotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                cartItems,
                addToCart,
                removeFromCart,
                increaseQuantity,
                decreaseQuantity,
                clearCart,
                cartCount,
                cartTotal
            }}
        >
            {children}
        </CartContext.Provider>
    );

}

export function useCart() {
    return useContext(CartContext);
}