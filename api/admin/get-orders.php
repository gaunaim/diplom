<?php
session_start();
include __DIR__ . '/../../DataBase/db-connect.php';
header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode([]);
    exit;
}

$query = "SELECT status FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $_SESSION['id']);
mysqli_stmt_execute($stmt);
$user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

if ($user['status'] !== 'admin') {
    echo json_encode([]);
    exit;
}

$result = mysqli_query($link, "SELECT * FROM purchase_history ORDER BY purchase_date DESC");
$orders = [];
while ($row = mysqli_fetch_assoc($result)) {
    $orders[] = $row;
}
echo json_encode($orders);