<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$kitId = (int)($data['kit_id'] ?? 0);
$kitName = $data['kit_name'] ?? '';
$userId = $_SESSION['id'];

// Получаем состав набора
$query = "SELECT * FROM items WHERE id = ? AND category = 'kit'";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $kitId);
mysqli_stmt_execute($stmt);
$kit = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

if (!$kit) {
    echo json_encode(['success' => false, 'error' => 'Набор не найден']);
    exit;
}

// Проверяем, есть ли в наборе привилегия
$kitItems = [];
if (!empty($kit['kit_items'])) {
    $kitItems = is_string($kit['kit_items']) ? json_decode($kit['kit_items'], true) : $kit['kit_items'];
}

$hasPrivilege = false;
foreach ($kitItems as $item) {
    if (isset($item['category']) && $item['category'] === 'privilege') {
        $hasPrivilege = true;
        break;
    }
}

if (!$hasPrivilege) {
    echo json_encode(['success' => true]);
    exit;
}

// Проверяем, есть ли уже активная привилегия
$query = "SELECT * FROM purchase_history 
          WHERE user_id = ? 
          AND items LIKE CONCAT('%\"name\":\"', ?, '\"%') 
          AND items LIKE CONCAT('%\"category\":\"privilege\"%')
          AND delivered = 1 
          AND purchase_date >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
          ORDER BY purchase_date DESC 
          LIMIT 1";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "is", $userId, $kitName);
mysqli_stmt_execute($stmt);
$activePrivilege = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

if ($activePrivilege) {
    $purchaseDate = new DateTime($activePrivilege['purchase_date']);
    $expireDate = clone $purchaseDate;
    $expireDate->modify('+30 days');
    $now = new DateTime();
    $daysLeft = $now->diff($expireDate)->days;
    
    echo json_encode([
        'success' => false, 
        'error' => "Набор содержит привилегию которая уже активна! Осталось {$daysLeft} дн."
    ]);
    exit;
}

echo json_encode(['success' => true]);
?>