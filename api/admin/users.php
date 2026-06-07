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

$action = $_GET['action'] ?? 'list';

if ($action === 'list') {
    $result = mysqli_query($link, "SELECT id, login, email, status, salary FROM users ORDER BY id");
    $users = [];
    while ($row = mysqli_fetch_assoc($result)) $users[] = $row;
    echo json_encode($users);
    exit;
}

if ($action === 'update') {
    $id = (int)($_POST['id'] ?? 0);
    $login = $_POST['login'] ?? '';
    $email = $_POST['email'] ?? '';
    $status = $_POST['status'] ?? 'user';
    $salary = (int)($_POST['salary'] ?? 0);
    $query = "UPDATE users SET login=?, email=?, status=?, salary=? WHERE id=?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "sssii", $login, $email, $status, $salary, $id);
    mysqli_stmt_execute($stmt);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'delete') {
    $id = (int)($_POST['id'] ?? 0);
    $query = "DELETE FROM users WHERE id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);
    echo json_encode(['success' => true]);
    exit;
}