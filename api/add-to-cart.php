<?php
session_start();
include __DIR__ . '/../DataBase/db-connect.php';
header('Content-Type: application/json; charset=utf-8');

// Функция для проверки, содержит ли набор привилегию
function kitContainsPrivilege($kitItems) {
    if (empty($kitItems)) return false;
    $items = is_string($kitItems) ? json_decode($kitItems, true) : $kitItems;
    if (!is_array($items)) return false;
    
    foreach ($items as $item) {
        if (isset($item['category']) && $item['category'] === 'privilege') {
            return true;
        }
    }
    return false;
}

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

// 2. Для КОСМЕТИКИ - проверяем, не покупалась ли уже (только 1 раз навсегда)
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

// 3. Для ПРЕДМЕТОВ (бустеры) - без проверок, можно покупать сколько угодно раз
// Нет ограничений!

// 4. Для НАБОРОВ (kit)
if ($item['category'] === 'kit') {
    $kitItems = [];
    if (!empty($item['kit_items'])) {
        $kitItems = is_string($item['kit_items']) ? json_decode($item['kit_items'], true) : $item['kit_items'];
    }
    
    $hasPrivilege = kitContainsPrivilege($kitItems);
    
    if ($hasPrivilege) {
        // Если в наборе есть привилегия - проверяем 30-дневный кулдаун
        $query = "SELECT * FROM purchase_history 
                  WHERE user_id = ? 
                  AND items LIKE CONCAT('%\"name\":\"', ?, '\"%') 
                  AND items LIKE CONCAT('%\"category\":\"privilege\"%')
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
                'error' => "Набор содержит привилегию которая уже активна! Осталось {$daysLeft} дн."
            ]);
            exit;
        }
    }
    // Если в наборе нет привилегии - можно покупать сколько угодно раз (без ограничений)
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

// Для всех типов товаров - всегда только 1 штука в корзине
if ($cartRow) {
    $alreadyInCart = true;
    $query = "UPDATE shopping_cart SET quantity = 1 WHERE user_id = ? AND items_id = ?";
} else {
    $query = "INSERT INTO shopping_cart (user_id, items_id, quantity) VALUES (?, ?, 1)";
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