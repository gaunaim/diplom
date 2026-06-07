<?php
include 'DataBase/db-connect.php';
session_start();
echo json_encode(['id' => $_SESSION['id'] ?? null]);
$userId = $_GET['user_id'] ?? $_SESSION['id'];
$query = "SELECT skin FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

// Если скин не установлен, используем дефолтный
echo json_encode([
    'skin' => $user['skin'] ?? '02_-_Default_baseColor.png'
]);