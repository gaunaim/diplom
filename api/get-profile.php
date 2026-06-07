<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['user' => null, 'history' => []]);
    exit;
}

$id = $_SESSION['id'];

// Профиль
$query = "SELECT * FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);
$user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

// История покупок
$historyQuery = "SELECT * FROM purchase_history WHERE user_id = ? ORDER BY purchase_date DESC";
$stmt = mysqli_prepare($link, $historyQuery);
mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);
$historyResult = mysqli_stmt_get_result($stmt);

$history = [];
while ($row = mysqli_fetch_assoc($historyResult)) {
    $history[] = $row;
}

echo json_encode(['user' => $user, 'history' => $history]);
?>