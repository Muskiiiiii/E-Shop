const mongoose = require("mongoose");
require("dotenv/config");

const { Product } = require("./models/product");

mongoose.connect(process.env.CONNECTION_STRING)
    .then(async () => {
        console.log("Connected to MongoDB");

        await Product.deleteMany({});

        const products = [

            // ---------------- MOBILES ----------------

            {
                name: "Apple iPhone 16 Pro",
                description: "Latest Apple flagship smartphone powered by the A18 Pro chip with a stunning Super Retina XDR display.",
                image: "",
                brand: "Apple",
                price: 119900,
                category: "6a479a37b1b41ef88aaf1b6d",
                countInStock: 20,
                rating: 4.9,
                numReviews: 230,
                isFeatured: true
            },

            {
                name: "Samsung Galaxy S25 Ultra",
                description: "Premium Android flagship with Galaxy AI, Snapdragon processor and 200MP camera.",
                image: "",
                brand: "Samsung",
                price: 129999,
                category: "6a479a37b1b41ef88aaf1b6d",
                countInStock: 15,
                rating: 4.8,
                numReviews: 185,
                isFeatured: true
            },

            // ---------------- LAPTOPS ----------------

            {
                name: "MacBook Air M4",
                description: "Ultra-light laptop powered by Apple's M4 chip with exceptional battery life.",
                image: "",
                brand: "Apple",
                price: 114900,
                category: "6a479a4bb1b41ef88aaf1b6f",
                countInStock: 10,
                rating: 4.9,
                numReviews: 210,
                isFeatured: true
            },

            {
                name: "Dell XPS 14",
                description: "Premium Windows laptop with OLED display and Intel Core Ultra processor.",
                image: "",
                brand: "Dell",
                price: 149999,
                category: "6a479a4bb1b41ef88aaf1b6f",
                countInStock: 8,
                rating: 4.8,
                numReviews: 160,
                isFeatured: false
            },

            // ---------------- ELECTRONICS ----------------

            {
                name: "Sony WH-1000XM5",
                description: "Industry-leading wireless noise cancelling headphones.",
                image: "",
                brand: "Sony",
                price: 29990,
                category: "6a479a53b1b41ef88aaf1b71",
                countInStock: 30,
                rating: 4.8,
                numReviews: 310,
                isFeatured: true
            },

            {
                name: "Apple AirPods Pro 2",
                description: "Premium wireless earbuds with Active Noise Cancellation.",
                image: "",
                brand: "Apple",
                price: 24900,
                category: "6a479a53b1b41ef88aaf1b71",
                countInStock: 40,
                rating: 4.7,
                numReviews: 280,
                isFeatured: false
            },

            // ---------------- FASHION ----------------

            {
                name: "Nike Sports Hoodie",
                description: "Comfortable fleece hoodie for daily wear.",
                image: "",
                brand: "Nike",
                price: 3999,
                category: "6a479a5ab1b41ef88aaf1b73",
                countInStock: 50,
                rating: 4.6,
                numReviews: 110,
                isFeatured: false
            },

            {
                name: "Levi's 511 Slim Jeans",
                description: "Classic slim-fit stretch denim jeans.",
                image: "",
                brand: "Levi's",
                price: 2999,
                category: "6a479a5ab1b41ef88aaf1b73",
                countInStock: 35,
                rating: 4.5,
                numReviews: 95,
                isFeatured: false
            },

            // ---------------- HOME ----------------

            {
                name: "Philips Air Fryer",
                description: "Healthy cooking using Rapid Air Technology.",
                image: "",
                brand: "Philips",
                price: 7999,
                category: "6a479a61b1b41ef88aaf1b75",
                countInStock: 20,
                rating: 4.7,
                numReviews: 130,
                isFeatured: false
            },

            {
                name: "Prestige Mixer Grinder",
                description: "750W powerful mixer grinder.",
                image: "",
                brand: "Prestige",
                price: 3499,
                category: "6a479a61b1b41ef88aaf1b75",
                countInStock: 25,
                rating: 4.4,
                numReviews: 90,
                isFeatured: false
            },

            // ---------------- BOOKS ----------------

            {
                name: "Atomic Habits",
                description: "Build good habits and break bad ones.",
                image: "",
                brand: "James Clear",
                price: 499,
                category: "6a479a68b1b41ef88aaf1b77",
                countInStock: 100,
                rating: 4.9,
                numReviews: 850,
                isFeatured: true
            },

            {
                name: "Clean Code",
                description: "A handbook of Agile software craftsmanship.",
                image: "",
                brand: "Robert C. Martin",
                price: 699,
                category: "6a479a68b1b41ef88aaf1b77",
                countInStock: 60,
                rating: 4.8,
                numReviews: 520,
                isFeatured: true
            },

            // ---------------- ACCESSORIES ----------------

            {
                name: "Apple Watch Series 10",
                description: "Premium smartwatch with health tracking.",
                image: "",
                brand: "Apple",
                price: 49900,
                category: "6a479a70b1b41ef88aaf1b79",
                countInStock: 18,
                rating: 4.8,
                numReviews: 170,
                isFeatured: true
            },

            {
                name: "Samsung Galaxy Watch Ultra",
                description: "Smartwatch with advanced fitness tracking.",
                image: "",
                brand: "Samsung",
                price: 59999,
                category: "6a479a70b1b41ef88aaf1b79",
                countInStock: 15,
                rating: 4.7,
                numReviews: 120,
                isFeatured: false
            },

            // ---------------- GROCERIES ----------------

            {
                name: "India Gate Basmati Rice (5kg)",
                description: "Premium aged basmati rice.",
                image: "",
                brand: "India Gate",
                price: 799,
                category: "6a479a76b1b41ef88aaf1b7b",
                countInStock: 100,
                rating: 4.6,
                numReviews: 310,
                isFeatured: false
            },

            {
                name: "Saffola Gold Oil (5L)",
                description: "Heart-friendly blended cooking oil.",
                image: "",
                brand: "Saffola",
                price: 999,
                category: "6a479a76b1b41ef88aaf1b7b",
                countInStock: 80,
                rating: 4.5,
                numReviews: 260,
                isFeatured: false
            }

        ];

        await Product.insertMany(products);

        console.log("✅ 16 Products Inserted Successfully");

        process.exit();

    })
    .catch(err => console.log(err));