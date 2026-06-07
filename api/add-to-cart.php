<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';
header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$itemId = (int)($data['item_id'] ?? 0);
$userId = $_SESSION['id'];

// проверка товара
$query = "SELECT * FROM items WHERE id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $itemId);
mysqli_stmt_execute($stmt);
$itemResult = mysqli_stmt_get_result($stmt);
$item = mysqli_fetch_assoc($itemResult);

if (!$item) {
    echo json_encode(['success' => false, 'error' => 'Товар не найден']);
    exit;
}

// ========== ПРОВЕРКА НА ПОВТОРНУЮ ПОКУПКУ ==========

// 1. Для ПРИВИЛЕГИЙ - проверяем 30-дневный кулдаун
if ($item['category'] === 'privilege') {
    $query = "SELECT * FROM purchase_history 
              WHERE user_id = ? 
              AND items LIKE CONCAT('%\"name\":\"', ?, '\"%') 
              AND delivered = 1 
              AND purchase_date >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
              ORDER BY purchase_date DESC 
              LIMIT 1";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "is", $userId, $item['name']);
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
            'error' => "Привилегия «{$item['name']}» уже активна! Осталось {$daysLeft} дн. Истекает: " . $expireDate->format('d.m.Y')
        ]);
        exit;
    }
}

// 2. Для КОСМЕТИКИ - проверяем, не покупалась ли уже (только 1 раз)
if ($item['category'] === 'cosmetic') {
    $query = "SELECT id FROM purchase_history 
              WHERE user_id = ? 
              AND items LIKE CONCAT('%\"id\":', ?, '%')
              AND items LIKE CONCAT('%\"category\":\"cosmetic\"%')
              AND delivered = 1";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "ii", $userId, $itemId);
    mysqli_stmt_execute($stmt);
    $alreadyPurchased = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    
    if ($alreadyPurchased) {
        echo json_encode([
            'success' => false, 
            'error' => "Косметика «{$item['name']}» уже куплена и выдана навсегда!"
        ]);
        exit;
    }
}

// 3. Для ПРЕДМЕТОВ и НАБОРОВ - проверяем, не покупались ли уже (только 1 раз)
if ($item['category'] === 'items' || $item['category'] === 'kit') {
    // Для наборов проверяем по id и категории
    $searchField = ($item['category'] === 'kit') ? 'id' : 'name';
    $searchValue = ($item['category'] === 'kit') ? $itemId : $item['name'];
    
    $query = "SELECT id FROM purchase_history 
              WHERE user_id = ? 
              AND items LIKE CONCAT('%\"{$searchField}\":', ?, '%')
              AND items LIKE CONCAT('%\"category\":\"', ?, '\"%')
              AND delivered = 1";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "iis", $userId, $searchValue, $item['category']);
    mysqli_stmt_execute($stmt);
    $alreadyPurchased = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    
    if ($alreadyPurchased) {
        echo json_encode([
            'success' => false, 
            'error' => "Товар «{$item['name']}» уже был куплен! Повторная покупка недоступна."
        ]);
        exit;
    }
}

// ========== ДОБАВЛЕНИЕ В КОРЗИНУ ==========

// Проверяем, есть ли уже этот товар в корзине
$query = "SELECT quantity FROM shopping_cart WHERE user_id = ? AND items_id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "ii", $userId, $itemId);
mysqli_stmt_execute($stmt);
$cartResult = mysqli_stmt_get_result($stmt);
$cartRow = mysqli_fetch_assoc($cartResult);

$alreadyInCart = false;

if ($item['category'] === 'kit' || $item['category'] === 'privilege' || $item['category'] === 'cosmetic') {
    // Для наборов, привилегий и косметики - всегда 1 штука
    if ($cartRow) {
        $alreadyInCart = true;
        $query = "UPDATE shopping_cart SET quantity = 1 WHERE user_id = ? AND items_id = ?";
    } else {
        $query = "INSERT INTO shopping_cart (user_id, items_id, quantity) VALUES (?, ?, 1)";
    }
} else {
    // Обычные предметы - увеличиваем количество
    if ($cartRow) {
        $query = "UPDATE shopping_cart SET quantity = quantity + 1 WHERE user_id = ? AND items_id = ?";
    } else {
        $query = "INSERT INTO shopping_cart (user_id, items_id, quantity) VALUES (?, ?, 1)";
    }
}

$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "ii", $userId, $itemId);
mysqli_stmt_execute($stmt);

// обновить счётчик в сессии
$query = "SELECT SUM(quantity) AS total FROM shopping_cart WHERE user_id = ?";
$stmt = mysqli_prepare($link, $query);
mysqli_stmt_bind_param($stmt, "i", $userId);
mysqli_stmt_execute($stmt);
$countResult = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
$_SESSION['cart_count'] = $countResult['total'] ?? 0;

echo json_encode([
    'success' => true, 
    'cartCount' => $_SESSION['cart_count'],
    'alreadyInCart' => $alreadyInCart
]);
?>