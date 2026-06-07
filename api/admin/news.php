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
    $result = mysqli_query($link, "SELECT * FROM news ORDER BY created_at DESC");
    $news = [];
    while ($row = mysqli_fetch_assoc($result)) $news[] = $row;
    echo json_encode($news);
    exit;
}

// --- ДОБАВИТЬ ---
if ($action === 'add') {
    $title = $_POST['title'] ?? '';
    $content = $_POST['content'] ?? '';
    $full_content = $_POST['full_content'] ?? '';
    $image = '';

    if (isset($_FILES['image']) && $_FILES['image']['error'] === 0) {
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        $image = uniqid('news_', true) . '.' . $ext;
        move_uploaded_file($_FILES['image']['tmp_name'], __DIR__ . '/../../public/Images/News/' . $image);
    }

    $query = "INSERT INTO news (title, content, full_content, image) VALUES (?, ?, ?, ?)";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "ssss", $title, $content, $full_content, $image);
    mysqli_stmt_execute($stmt);

    echo json_encode(['success' => true, 'id' => mysqli_insert_id($link)]);
    exit;
}

// --- ОБНОВИТЬ ---
if ($action === 'update') {
    $id = (int)($_POST['id'] ?? 0);
    $title = $_POST['title'] ?? '';
    $content = $_POST['content'] ?? '';
    $full_content = $_POST['full_content'] ?? '';

    if (isset($_FILES['image']) && $_FILES['image']['error'] === 0) {
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        $image = uniqid('news_', true) . '.' . $ext;
        move_uploaded_file($_FILES['image']['tmp_name'], __DIR__ . '/../../public/Images/News/' . $image);

        $query = "UPDATE news SET title=?, content=?, full_content=?, image=? WHERE id=?";
        $stmt = mysqli_prepare($link, $query);
        mysqli_stmt_bind_param($stmt, "ssssi", $title, $content, $full_content, $image, $id);
    } else {
        $query = "UPDATE news SET title=?, content=?, full_content=? WHERE id=?";
        $stmt = mysqli_prepare($link, $query);
        mysqli_stmt_bind_param($stmt, "sssi", $title, $content, $full_content, $id);
    }
    mysqli_stmt_execute($stmt);

    echo json_encode(['success' => true]);
    exit;
}

// --- УДАЛИТЬ ---
if ($action === 'delete') {
    $id = (int)($_POST['id'] ?? 0);
    $query = "DELETE FROM news WHERE id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);

    echo json_encode(['success' => true]);
    exit;
}