-- ===========================
-- SwiftKart Products Database
-- ===========================

CREATE DATABASE IF NOT EXISTS swiftkart;

USE swiftkart;

CREATE TABLE products (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(255) NOT NULL,

    description TEXT NOT NULL,

    price DECIMAL(10,2) NOT NULL,

    offer VARCHAR(50) NOT NULL,

    rating DECIMAL(2,1) NOT NULL,

    image VARCHAR(255) NOT NULL,

    link VARCHAR(255) NOT NULL

);

INSERT INTO products
(name,description,price,offer,rating,image,link)
VALUES

(
'Maggi 2-Minute Noodles',
'Instant noodles - 70g',
14.00,
'7% OFF',
4.7,
'images/products/maggi.jpg',
'product.html?id=1'
),

(
'Amul Butter',
'100g Salted Butter',
58.00,
'6% OFF',
4.8,
'images/products/amul-butter.jpg',
'product.html?id=2'
),

(
'Samsung Galaxy A16',
'6GB RAM | 128GB Storage',
16999.00,
'11% OFF',
4.5,
'images/products/samsung-a16.jpg',
'product.html?id=3'
),

(
'Boat Rockerz 450',
'Wireless Bluetooth Headphones',
1499.00,
'50% OFF',
4.4,
'images/products/boat450.jpg',
'product.html?id=4'
),

(
'Men Cotton T-Shirt',
'100% Cotton',
399.00,
'50% OFF',
4.3,
'images/products/tshirt.jpg',
'product.html?id=5'
),

(
'Prestige Pressure Cooker',
'3L Stainless Steel',
1499.00,
'25% OFF',
4.6,
'images/products/cooker.jpg',
'product.html?id=6'
),

(
'Nike Running Shoes',
'Comfort Fit',
3999.00,
'33% OFF',
4.7,
'images/products/nike-shoes.jpg',
'product.html?id=7'
),

(
'HP Laptop 15',
'Intel Core i5 | 16GB RAM',
48999.00,
'9% OFF',
4.6,
'images/products/hp15.jpg',
'product.html?id=8'
);