<?php
include __DIR__ . '/../DataBase/db-connect.php';
header('Content-Type: application/json; charset=utf-8');

$query = "SELECT DISTINCT category FROM items ORDER BY category ASC";
$result = mysqli_query($link, $query);
$categories = [];
while ($row = mysqli_fetch_assoc($result)) {
    $categories[] = $row['category'];
}
echo json_encode($categories);