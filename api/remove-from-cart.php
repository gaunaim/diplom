<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$itemId = (int)($_GET['item_id'] ?? 0);
$userId = $_SESSION['id'];

$query = "DELETE FROM shopping_cart WHERE user_id = ? AND items_id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "ii", $userId, $itemId);
mysqli_stmt_execute($stmt);

// Обновляем счётчик в сессии
$countQuery = "SELECT SUM(quantity) AS total FROM shopping_cart WHERE user_id = ?";
$stmt = mysqli_prepare($link, $countQuery);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$countResult = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
$_SESSION['cart_count'] = $countResult['total'] ?? 0;

echo json_encode(['success' => true, 'cartCount' => $_SESSION['cart_count']]);