<?php
error_log("=== LOGIN DEBUG ===");
error_log("POST data: " . print_r($_POST, true));
session_start();
error_log("Session ID: " . session_id());
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

$log = $_POST['login'] ?? '';
$pas = $_POST['password'] ?? '';

if (empty($log) || empty($pas)) {
    echo json_encode(['success' => false, 'error' => 'Заполните все поля!']);
    exit;
}

$query = "SELECT * FROM users WHERE login = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "s", $log);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if (empty($user)) {
    echo json_encode(['success' => false, 'error' => 'Не существует пользователя с таким логином!']);
    exit;
}

if (!password_verify($pas, $user['password'])) {
    echo json_encode(['success' => false, 'error' => 'Введен неправильный пароль!']);
    exit;
}

// Всё ок — сохраняем сессию
$_SESSION['id'] = $user['id'];
$_SESSION['login'] = $user['login'];
$_SESSION['status'] = $user['status'];

// Считаем корзину
$cartQuery = "SELECT SUM(quantity) AS total FROM shopping_cart WHERE user_id = ?";
$stmt = mysqli_prepare($link, $cartQuery);
mysqli_stmt_bind_param($stmt, "i", $user['id']);
mysqli_stmt_execute($stmt);
$cartResult = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
$_SESSION['cart_count'] = $cartResult['total'] ?? 0;

echo json_encode([
    'success' => true,
    'user' => [
        'id' => $user['id'],
        'login' => $user['login'],
        'status' => $user['status'],
        'salary' => $user['salary'],
        'image' => $user['image'],
    ]
]);
?>