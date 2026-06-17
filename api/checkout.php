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

$userId = $_SESSION['id'];

mysqli_begin_transaction($link);

try {
    // Получаем товары из корзины
    $query = "SELECT i.*, sc.quantity 
              FROM shopping_cart sc 
              JOIN items i ON sc.items_id = i.id 
              WHERE sc.user_id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $userId);
    mysqli_stmt_execute($stmt);
    $cartItems = mysqli_stmt_get_result($stmt);

    $items = [];
    $total = 0;
    while ($item = mysqli_fetch_assoc($cartItems)) {
        $subtotal = $item['salary'] * $item['quantity'];
        $total += $subtotal;
        
        // Для наборов (Китов) - если game_tag содержит JSON
        if ($item['category'] === 'kit' && !empty($item['game_tag']) && $item['game_tag'][0] === '[') {
            $kitData = json_decode($item['game_tag'], true);
            if ($kitData) {
                $items[] = [
                    'id' => $item['id'],
                    'name' => $item['name'],
                    'nameTag' => $kitData,
                    'price' => (float)$item['salary'],
                    'quantity' => $item['quantity'],
                    'category' => $item['category'],
                    'image' => $item['image'],
                    'composition' => $kitData
                ];
            } else {
                $items[] = [
                    'id' => $item['id'],
                    'name' => $item['name'],
                    'nameTag' => $item['game_tag'],
                    'price' => (float)$item['salary'],
                    'quantity' => $item['quantity'],
                    'category' => $item['category'],
                    'image' => $item['image']
                ];
            }
        } else {
            // Обычный товар
            $items[] = [
                'id' => $item['id'],
                'name' => $item['name'],
                'nameTag' => $item['game_tag'],
                'price' => (float)$item['salary'],
                'quantity' => $item['quantity'],
                'category' => $item['category'],
                'image' => $item['image']
            ];
        }
    }

    if (empty($items)) {
        throw new Exception('Корзина пуста');
    }

    // ========== ПРОВЕРКА НА ПОВТОРНЫЕ ПОКУПКИ ==========
    foreach ($items as $cartItem) {
        $itemId = $cartItem['id'];
        $itemCategory = $cartItem['category'];
        $itemName = $cartItem['name'];
        $itemQuantity = $cartItem['quantity'];
        
        // 1. Для ПРИВИЛЕГИЙ - проверяем 30-дневный кулдаун
        if ($itemCategory === 'privilege') {
            $query = "SELECT * FROM purchase_history 
                      WHERE user_id = ? 
                      AND items LIKE CONCAT('%\"name\":\"', ?, '\"%') 
                      AND delivered = 1 
                      AND purchase_date >= DATE_SUB(NOW(), INTERVAL 30 DAY) 
                      ORDER BY purchase_date DESC 
                      LIMIT 1";
            $stmt = mysqli_prepare($link, $query);
            mysqli_stmt_bind_param($stmt, "is", $userId, $itemName);
            mysqli_stmt_execute($stmt);
            $activePrivilege = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
            
            if ($activePrivilege) {
                $purchaseDate = new DateTime($activePrivilege['purchase_date']);
                $expireDate = clone $purchaseDate;
                $expireDate->modify('+30 days');
                $now = new DateTime();
                $daysLeft = $now->diff($expireDate)->days;
                
                throw new Exception("Привилегия «{$itemName}» уже активна! Осталось {$daysLeft} дн.");
            }
        }
        
        // 2. Для КОСМЕТИКИ - проверяем, не покупалась ли уже (только 1 раз навсегда)
        if ($itemCategory === 'cosmetic') {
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
                throw new Exception("Косметика «{$itemName}» уже куплена и выдана навсегда!");
            }
        }
        
        // 3. Для ПРЕДМЕТОВ (бустеры) - без проверок, можно покупать сколько угодно раз
        // Нет ограничений!
        
        // 4. Для НАБОРОВ
        if ($itemCategory === 'kit') {
            // Проверяем, есть ли в наборе привилегия
            $kitItems = [];
            if (!empty($cartItem['composition'])) {
                $kitItems = $cartItem['composition'];
            } elseif (!empty($cartItem['kit_items'])) {
                $kitItems = is_string($cartItem['kit_items']) ? json_decode($cartItem['kit_items'], true) : $cartItem['kit_items'];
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
                mysqli_stmt_bind_param($stmt, "is", $userId, $itemName);
                mysqli_stmt_execute($stmt);
                $activePrivilege = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
                
                if ($activePrivilege) {
                    $purchaseDate = new DateTime($activePrivilege['purchase_date']);
                    $expireDate = clone $purchaseDate;
                    $expireDate->modify('+30 days');
                    $now = new DateTime();
                    $daysLeft = $now->diff($expireDate)->days;
                    
                    throw new Exception("Набор содержит привилегию «{$itemName}» которая уже активна! Осталось {$daysLeft} дн.");
                }
            }
            // Если в наборе нет привилегии - можно покупать сколько угодно раз (без ограничений)
        }
    }

    // Проверяем баланс
    $query = "SELECT salary FROM users WHERE id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $userId);
    mysqli_stmt_execute($stmt);
    $user = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));

    if ($user['salary'] < $total) {
        throw new Exception('Недостаточно средств!');
    }

    // Списываем средства
    $newBalance = $user['salary'] - $total;
    $query = "UPDATE users SET salary = ? WHERE id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "di", $newBalance, $userId);
    mysqli_stmt_execute($stmt);

    // Сохраняем в историю покупок
    $itemsJson = json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    
    // Для привилегий устанавливаем expire_at = NOW() + 30 дней
    $expireAt = null;
    foreach ($items as $cartItem) {
        if ($cartItem['category'] === 'privilege') {
            $expireAt = date('Y-m-d H:i:s', strtotime('+30 days'));
            break;
        }
    }
    
    $query = "INSERT INTO purchase_history (user_id, items, total_amount, purchase_date, delivered, delivery_attempts, expire_at)  
              VALUES (?, ?, ?, NOW(), 0, 0, ?)";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "isds", $userId, $itemsJson, $total, $expireAt);
    mysqli_stmt_execute($stmt);
    
    $purchaseId = mysqli_insert_id($link);

    // Очищаем корзину
    $query = "DELETE FROM shopping_cart WHERE user_id = ?";
    $stmt = mysqli_prepare($link, $query);
    mysqli_stmt_bind_param($stmt, "i", $userId);
    mysqli_stmt_execute($stmt);

    mysqli_commit($link);

    $_SESSION['cart_count'] = 0;

    // Отправляем уведомление админу в Telegram (если настроено)
    $adminChatId = "-1001234567890"; // Замените на ваш chat_id
    $botToken = "YOUR_BOT_TOKEN"; // Замените на ваш токен
    
    $message = "🛒 **НОВАЯ ПОКУПКА!**\n";
    $message .= "👤 Пользователь: ID {$userId}\n";
    $message .= "💰 Сумма: {$total} руб.\n";
    $message .= "📦 Товары:\n";
    foreach ($items as $item) {
        $message .= "- {$item['name']} x{$item['quantity']} = " . ($item['price'] * $item['quantity']) . " руб.\n";
    }
    $message .= "🆔 Номер заказа: {$purchaseId}";
    
    // Раскомментируйте когда настроите бота
    // file_get_contents("https://api.telegram.org/bot{$botToken}/sendMessage?chat_id={$adminChatId}&text=" . urlencode($message) . "&parse_mode=Markdown");

    echo json_encode([
        'success' => true, 
        'newBalance' => $newBalance,
        'purchaseId' => $purchaseId
    ]);
    
} catch (Exception $e) {
    mysqli_rollback($link);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>