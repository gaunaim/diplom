<?php
session_start();

// Путь относительно api/ → на уровень выше → DataBase/
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(null);
    exit;
}

$id = $_SESSION['id'];
$query = "SELECT * FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $id);
mysqli_stmt_execute($stmt);
$user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

if ($user) {
    echo json_encode([
        'id' => $user['id'],
        'login' => $user['login'],
        'status' => $user['status'],
        'salary' => $user['salary'],
        'image' => $user['image'],
    ]);
} else {
    echo json_encode(null);
}