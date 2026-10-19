const mongoose = require("mongoose");
require("dotenv/config");

const { Product } = require("./models/product");

mongoose
    .connect(process.env.CONNECTION_STRING)
    .then(async () => {
        console.log("✅ Connected to MongoDB");

        const baseUrl = "http://localhost:3000/public/uploads/";

        const products = [
            {
                name: "Apple iPhone 16 Pro",
                image: baseUrl + "iphone-16-pro.avif",
            },
            {
                name: "Samsung Galaxy S25 Ultra",
                image: baseUrl + "samsung-galaxy-s25-ultra.avif",
            },
            {
                name: "MacBook Air M4",
                image: baseUrl + "mackbook-m4.avif",
            },
            {
                name: "Dell XPS 14",
                image: baseUrl + "Dell XPS 14.avif",
            },
            {
                name: "Sony WH-1000XM5",
                image: baseUrl + "Sony WH-1000XM5.avif",
            },
            {
                name: "Apple AirPods Pro 2",
                image: baseUrl + "Apple AirPods Pro 2.avif",
            },
            {
                name: "Nike Sports Hoodie",
                image: baseUrl + "Nike Sports Hoodie.avif",
            },
            {
                name: "Levi's 511 Slim Jeans",
                image: baseUrl + "Levi's 511 Slim Jeans.avif",
            },
            {
                name: "Philips Air Fryer",
                image: baseUrl + "Philips Air Fryer.avif",
            },
            {
                name: "Prestige Mixer Grinder",
                image: baseUrl + "Prestige Mixer Grinder.webp",
            },
            {
                name: "Atomic Habits",
                image: baseUrl + "Atomic Habits.jpeg",
            },
            {
                name: "Clean Code",
                image: baseUrl + "CleanCode.jpg",
            },
            {
                name: "Apple Watch Series 10",
                image: baseUrl + "Apple Watch Series 10.png",
            },
            {
                name: "Samsung Galaxy Watch Ultra",
                image: baseUrl + "Samsung Galaxy Watch Ultra.jpg",
            },
            {
                name: "India Gate Basmati Rice (5kg)",
                image: baseUrl + "India Gate Basmati Rice.jpeg",
            },
            {
                name: "Saffola Gold Oil (5L)",
                image: baseUrl + "Saffola Gold Oil.jpeg",
            },
        ];

        for (const product of products) {
            await Product.updateOne(
                { name: product.name },
                {
                    $set: {
                        image: product.image,
                    },
                }
            );

            console.log(`✔ Updated ${product.name}`);
        }

        console.log("\n🎉 All product images updated successfully!");

        process.exit();

    })
    .catch((err) => {
        console.log(err);
    });