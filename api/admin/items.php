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

if ($action === 'list') {
    $result = mysqli_query($link, "SELECT * FROM items ORDER BY category, name");
    $items = [];
    while ($row = mysqli_fetch_assoc($result)) {
        // Если это Кит (набор) и в game_tag есть JSON
        if ($row['category'] === 'kit' && !empty($row['game_tag']) && $row['game_tag'][0] === '[') {
            $kitData = json_decode($row['game_tag'], true);
            if ($kitData) {
                $row['kit_items'] = $kitData;
                $row['is_kit'] = 1;
            }
        }
        $items[] = $row;
    }
    echo json_encode($items);
    exit;
}

if ($action === 'add') {
    $name = $_POST['name'] ?? '';
    $category = $_POST['category'] ?? '';
    $description = $_POST['description'] ?? '';
    $salary = $_POST['salary'] ?? 0;
    $game_tag = $_POST['game_tag'] ?? '';
    $is_kit = $_POST['is_kit'] ?? 0;
    $kit_items = $_POST['kit_items'] ?? null;
    
    // Если это Кит (набор), сохраняем JSON в game_tag
    if ($is_kit == 1 && $kit_items) {
        $items_data = json_decode($kit_items, true);
        if ($items_data) {
            $game_tag = json_encode($items_data, JSON_UNESCAPED_UNICODE);
        }
    }
    
    // Обработка изображения
    $image = '';
    if (isset($_FILES['image']) && $_FILES['image']['error'] === 0) {
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        $image = uniqid('image_', true) . '.' . $ext;
        move_uploaded_file($_FILES['image']['tmp_name'], __DIR__ . '/../../public/Images/Items/' . $image);
    }
    
    $query = "INSERT INTO items (name, category, description, salary, game_tag, image) VALUES (?, ?, ?, ?, ?, ?)";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "sssiss", $name, $category, $description, $salary, $game_tag, $image);
    mysqli_stmt_execute($stmt);
    echo json_encode(['success' => true, 'id' => mysqli_insert_id($link)]);
    exit;
}

if ($action === 'update') {
    $id = (int)($_POST['id'] ?? 0);
    $name = $_POST['name'] ?? '';
    $category = $_POST['category'] ?? '';
    $description = $_POST['description'] ?? '';
    $salary = $_POST['salary'] ?? 0;
    $game_tag = $_POST['game_tag'] ?? '';
    $image = null;
    
    if (isset($_FILES['image']) && $_FILES['image']['error'] === 0) {
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        $image = uniqid('image_', true) . '.' . $ext;
        move_uploaded_file($_FILES['image']['tmp_name'], __DIR__ . '/../../public/Images/Items/' . $image);
    }
    
    if ($image) {
        $query = "UPDATE items SET name=?, category=?, description=?, salary=?, game_tag=?, image=? WHERE id=?";
        $stmt = mysqli_prepare($link, $query);
        mysqli_stmt_bind_param($stmt, "sssissi", $name, $category, $description, $salary, $game_tag, $image, $id);
    } else {
        $query = "UPDATE items SET name=?, category=?, description=?, salary=?, game_tag=? WHERE id=?";
        $stmt = mysqli_prepare($link, $query);
        mysqli_stmt_bind_param($stmt, "sssisi", $name, $category, $description, $salary, $game_tag, $id);
    }
    mysqli_stmt_execute($stmt);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'delete') {
    $id = (int)($_POST['id'] ?? 0);
    $query = "DELETE FROM items WHERE id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);
    echo json_encode(['success' => true]);
    exit;
}

echo json_encode(['success' => false, 'error' => 'Неизвестное действие']);
?>