<?php
$id = (int)($_GET['id'] ?? 0);
$file = __DIR__ . '/../public/JS/3D/source/users/' . $id . '/skin.png';

// Логируем для отладки
error_log("=== SKIN.PHP DEBUG ===");
error_log("Requested ID: " . $id);
error_log("File path: " . $file);
error_log("File exists: " . (file_exists($file) ? 'YES' : 'NO'));

if (file_exists($file)) {
    header('Content-Type: image/png');
    header('Content-Length: ' . filesize($file));
    readfile($file);
    error_log("Skin sent successfully");
} else {
    http_response_code(404);
    echo "Skin not found for ID: " . $id;
    error_log("ERROR: Skin not found!");
}
?>