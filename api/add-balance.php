<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$amount = (int)($data['amount'] ?? 0);

if ($amount <= 0) {
    echo json_encode(['success' => false, 'error' => 'Неверная сумма']);
    exit;
}

$userId = $_SESSION['id'];

$query = "UPDATE users SET salary = salary + ? WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "ii", $amount, $userId);
mysqli_stmt_execute($stmt);

$query = "SELECT salary FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$newBalance = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt))['salary'];

echo json_encode(['success' => true, 'newBalance' => $newBalance]);