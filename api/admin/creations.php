<?php
session_start();
include __DIR__ . '/../../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$query = "SELECT status FROM users WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $_SESSION['id']);
mysqli_stmt_execute($stmt);
$user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

if ($user['status'] !== 'admin') {
    echo json_encode(['success' => false, 'error' => 'Нет прав']);
    exit;
}

$action = $_GET['action'] ?? 'list';

// --- СПИСОК ---
if ($action === 'list') {
    $result = mysqli_query($link, "SELECT * FROM creations ORDER BY created_at DESC");
    $creations = [];
    while ($row = mysqli_fetch_assoc($result)) $creations[] = $row;
    echo json_encode($creations);
    exit;
}

// --- ДОБАВИТЬ ---
if ($action === 'add') {
    $title = $_POST['title'] ?? '';
    $url = $_POST['url'] ?? '';
    $author = $_POST['author'] ?? '';

    $query = "INSERT INTO creations (title, url, author) VALUES (?, ?, ?)";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "sss", $title, $url, $author);
    mysqli_stmt_execute($stmt);

    echo json_encode(['success' => true, 'id' => mysqli_insert_id($link)]);
    exit;
}

// --- ОБНОВИТЬ ---
if ($action === 'update') {
    $id = (int)($_POST['id'] ?? 0);
    $title = $_POST['title'] ?? '';
    $url = $_POST['url'] ?? '';
    $author = $_POST['author'] ?? '';

    $query = "UPDATE creations SET title=?, url=?, author=? WHERE id=?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "sssi", $title, $url, $author, $id);
    mysqli_stmt_execute($stmt);

    echo json_encode(['success' => true]);
    exit;
}

// --- УДАЛИТЬ ---
if ($action === 'delete') {
    $id = (int)($_POST['id'] ?? 0);
    $query = "DELETE FROM creations WHERE id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);

    echo json_encode(['success' => true]);
    exit;
}