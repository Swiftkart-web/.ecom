<?php

$host = "localhost";
$user = "root";
$password = "";
$database = "swiftkart";

$conn = new mysqli($host, $user, $password, $database);

if ($conn->connect_error) {

    die("Database Connection Failed");

}

$conn->set_charset("utf8");

?>