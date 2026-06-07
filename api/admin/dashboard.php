<?php
session_start();
include __DIR__ . '/../../DataBase/db-connect.php';
header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['error' => 'Не авторизован']);
    exit;
}
$query = "SELECT status FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $_SESSION['id']);
mysqli_stmt_execute($stmt);
$user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
if ($user['status'] !== 'admin') {
    echo json_encode(['error' => 'Нет прав']);
    exit;
}

$itemsCount = mysqli_fetch_assoc(mysqli_query($link, "SELECT COUNT(*) as count FROM items"))['count'];
$usersCount = mysqli_fetch_assoc(mysqli_query($link, "SELECT COUNT(*) as count FROM users"))['count'];
$ordersCount = mysqli_fetch_assoc(mysqli_query($link, "SELECT COUNT(*) as count FROM purchase_history"))['count'];
$totalRevenue = mysqli_fetch_assoc(mysqli_query($link, "SELECT SUM(total_amount) as total FROM purchase_history"))['total'] ?? 0;

echo json_encode([
    'itemsCount' => $itemsCount,
    'usersCount' => $usersCount,
    'ordersCount' => $ordersCount,
    'totalRevenue' => $totalRevenue,
]);