<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

$log = trim($_POST['login'] ?? '');
$pas = $_POST['password'] ?? '';
$replayse_password = $_POST['replayse_password'] ?? '';
$email = trim($_POST['email'] ?? '');

// Проверка на пустые поля
if (empty($log) || empty($pas) || empty($email) || empty($replayse_password)) {
    echo json_encode(['success' => false, 'error' => 'Заполните все обязательные поля!']);
    exit;
}

// Проверка длины логина
if (strlen($log) < 4 || strlen($log) > 18) {
    echo json_encode(['success' => false, 'error' => 'Логин должен быть от 4 до 18 символов!']);
    exit;
}

// Проверка длины пароля
if (strlen($pas) < 6 || strlen($pas) > 12) {
    echo json_encode(['success' => false, 'error' => 'Пароль должен быть от 6 до 12 символов!']);
    exit;
}

// Проверка на латиницу и цифры
if (!preg_match('/^[A-Za-z0-9]+$/', $log)) {
    echo json_encode(['success' => false, 'error' => 'Логин должен содержать только латинские буквы и цифры!']);
    exit;
}

if (!preg_match('/^[A-Za-z0-9]+$/', $pas)) {
    echo json_encode(['success' => false, 'error' => 'Пароль должен содержать только латинские буквы и цифры!']);
    exit;
}

// Проверка совпадения паролей
if ($pas !== $replayse_password) {
    echo json_encode(['success' => false, 'error' => 'Пароли не совпадают!']);
    exit;
}

// Проверка существования логина
$query = "SELECT * FROM users WHERE login = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "s", $log);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if (!empty($user)) {
    echo json_encode(['success' => false, 'error' => 'Такой пользователь уже существует!']);
    exit;
}

// Проверка существования почты
$query = "SELECT * FROM users WHERE email = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$mailUser = mysqli_fetch_assoc($result);

if (!empty($mailUser)) {
    echo json_encode(['success' => false, 'error' => 'Такая почта уже используется!']);
    exit;
}

// Регистрация
$hashedPassword = password_hash($pas, PASSWORD_DEFAULT);

$query = "INSERT INTO users (login, password, email, status, image, salary, skin_model_path) 
          VALUES (?, ?, ?, 'user', 'no-photo.jpg', 0, ' ')";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "sss", $log, $hashedPassword, $email);
mysqli_stmt_execute($stmt);

// Автоматически логиним
$newUserId = mysqli_insert_id($link);
$_SESSION['id'] = $newUserId;
$_SESSION['login'] = $log;
$_SESSION['status'] = 'user';
$_SESSION['cart_count'] = 0;

echo json_encode([
    'success' => true,
    'user' => [
        'id' => $newUserId,
        'login' => $log,
        'status' => 'user',
        'salary' => 0,
        'image' => 'no-photo.jpg',
    ]
]);