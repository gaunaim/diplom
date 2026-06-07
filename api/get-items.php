<?php
include __DIR__ . '/../DataBase/db-connect.php';
header('Content-Type: application/json; charset=utf-8');

$category = $_GET['category'] ?? '';
if ($category) {
    $query = "SELECT * FROM items WHERE category = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "s", $category);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
} else {
    $query = "SELECT * FROM items";
    $result = mysqli_query($link, $query);
}
$items = [];
while ($row = mysqli_fetch_assoc($result)) {
    $items[] = $row;
}
echo json_encode($items);