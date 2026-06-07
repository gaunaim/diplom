<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$userId = $_SESSION['user_id'];

// Подключение к БД (замените на ваши данные)
$conn = new mysqli('localhost', 'user', 'password', 'database');

// Получаем все покупки пользователя
$query = "SELECT item_id, item_category, purchase_date FROM user_purchases WHERE user_id = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param('i', $userId);
$stmt->execute();
$result = $stmt->get_result();

$cooldowns = [];
while ($row = $result->fetch_assoc()) {
    $key = $row['item_category'] . '_' . $row['item_id'];
    $cooldowns[$key] = $row['purchase_date'];
}

echo json_encode([
    'success' => true,
    'cooldowns' => $cooldowns
]);