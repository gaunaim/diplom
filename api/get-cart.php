<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['items' => [], 'total' => 0]);
    exit;
}

$userId = $_SESSION['id'];

$query = "SELECT i.*, sc.quantity 
          FROM shopping_cart sc 
          JOIN items i ON sc.items_id = i.id 
          WHERE sc.user_id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$items = [];
$total = 0;
while ($row = mysqli_fetch_assoc($result)) {
    $subtotal = $row['salary'] * $row['quantity'];
    $total += $subtotal;
    $items[] = [
        'id' => $row['id'],
        'name' => $row['name'],
        'price' => $row['salary'],
        'quantity' => $row['quantity'],
        'image' => $row['image'],
    ];
}

echo json_encode(['items' => $items, 'total' => $total]);
?>