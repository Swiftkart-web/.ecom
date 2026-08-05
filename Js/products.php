<?php

header("Content-Type: application/json");

include "db.php";

$sql = "SELECT * FROM products ORDER BY id ASC";

$result = $conn->query($sql);

$products = [];

if ($result) {

    while ($row = $result->fetch_assoc()) {

        $products[] = [

            "link" => $row["link"],

            "image" => $row["image"],

            "name" => $row["name"],

            "description" => $row["description"],

            "price" => $row["price"],

            "offer" => $row["offer"],

            "rating" => $row["rating"]

        ];

    }

}

echo json_encode($products, JSON_PRETTY_PRINT);

$conn->close();

?>