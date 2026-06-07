<?php
require_once __DIR__ . '/vendor/autoload.php';

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;

session_start();
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

if (empty($_SESSION['id'])) {
    echo json_encode(['success' => false, 'error' => 'Не авторизован']);
    exit;
}

$id = $_SESSION['id'];
$login = $_SESSION['login'] ?? '';

// Аватар
if (isset($_FILES['myfile']) && $_FILES['myfile']['error'] === 0) {
    $allowed = ['image/jpeg', 'image/png', 'image/gif'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $_FILES['myfile']['tmp_name']);
    finfo_close($finfo);

    if (in_array($mime, $allowed)) {
        $q = "SELECT image FROM users WHERE id = ?";
        $st = mysqli_prepare($link, $q);
        mysqli_stmt_bind_param($st, "i", $id);
        mysqli_stmt_execute($st);
        $old = mysqli_fetch_assoc(mysqli_stmt_get_result($st));
        if ($old && $old['image'] !== 'no-photo.jpg') {
            @unlink(__DIR__ . '/../public/Images/Profile/' . $old['image']);
        }

        $ext = pathinfo($_FILES['myfile']['name'], PATHINFO_EXTENSION);
        $fname = uniqid('image_', true) . '.' . $ext;
        move_uploaded_file($_FILES['myfile']['tmp_name'], __DIR__ . '/../public/Images/Profile/' . $fname);

        $q = "UPDATE users SET image = ? WHERE id = ?";
        $st = mysqli_prepare($link, $q);
        mysqli_stmt_bind_param($st, "si", $fname, $id);
        mysqli_stmt_execute($st);
    }
}

// ========== СКИН ==========
$skinUploaded = false;
if (isset($_FILES['skinfile']) && $_FILES['skinfile']['error'] === 0) {
    $allowed = ['image/png'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $_FILES['skinfile']['tmp_name']);
    finfo_close($finfo);

    if (in_array($mime, $allowed)) {
        try {
            $userDir = __DIR__ . '/../public/JS/3D/source/users/' . $id . '/';
            $texturesDir = $userDir . 'textures/';
            
            if (!is_dir($texturesDir)) mkdir($texturesDir, 0755, true);
            
            $sourceImage = imagecreatefrompng($_FILES['skinfile']['tmp_name']);
            if ($sourceImage) {
                imagealphablending($sourceImage, false);
                imagesavealpha($sourceImage, true);
                
                $rotatedImage = imagerotate($sourceImage, 180, imagecolorallocatealpha($sourceImage, 0, 0, 0, 127));
                imagealphablending($rotatedImage, false);
                imagesavealpha($rotatedImage, true);
                imageflip($rotatedImage, IMG_FLIP_HORIZONTAL);
                
                $textureName = uniqid('texture_', true) . '.png';
                $texturePath = $texturesDir . $textureName;
                imagepng($rotatedImage, $texturePath, 9);
                imagedestroy($sourceImage);
                imagedestroy($rotatedImage);
                
                $modelsDir = $userDir . 'models/';
                if (!is_dir($modelsDir)) mkdir($modelsDir, 0755, true);
                
                $baseModelPath = __DIR__ . '/../public/JS/3D/source/models/base_model.gltf';
                $baseBinPath = __DIR__ . '/../public/JS/3D/source/models/scene.bin';
                
                if (file_exists($baseModelPath) && file_exists($baseBinPath)) {
                    $modelName = uniqid('model_', true) . '.gltf';
                    $binName = uniqid('model_', true) . '.bin';
                    
                    copy($baseBinPath, $modelsDir . $binName);
                    
                    $gltfData = json_decode(file_get_contents($baseModelPath), true);
                    $gltfData['buffers'][0]['uri'] = $binName;
                    $gltfData['images'][0]['uri'] = '../textures/' . $textureName;
                    file_put_contents($modelsDir . $modelName, json_encode($gltfData));
                    
                    $modelPathForDb = 'users/' . $id . '/models/' . $modelName;
                    
                    $q = "UPDATE users SET skin_model_path = ? WHERE id = ?";
                    $st = mysqli_prepare($link, $q);
                    mysqli_stmt_bind_param($st, "si", $modelPathForDb, $id);
                    mysqli_stmt_execute($st);
                }
                
                $skinForServer = __DIR__ . '/../public/JS/3D/source/users/' . $id . '/skin.png';
                copy($_FILES['skinfile']['tmp_name'], $skinForServer);
                
                // ========== MINESKIN API ЧЕРЕЗ GUZZLE ==========
                try {
                    $client = new Client([
                        'timeout' => 30,
                        'verify' => false,
                        'headers' => [
                            'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                        ]
                    ]);
                    
                    $response = $client->post('https://api.mineskin.org/generate/upload', [
                        'multipart' => [
                            [
                                'name' => 'file',
                                'contents' => fopen($skinForServer, 'r'),
                                'filename' => basename($skinForServer)
                            ]
                        ]
                    ]);
                    
                    $body = $response->getBody()->getContents();
                    $data = json_decode($body, true);
                    
                    if (isset($data['data']['texture']['url'])) {
                        $skinUrl = $data['data']['texture']['url'];
                        
                        $q = "UPDATE users SET last_skin_url = ? WHERE id = ?";
                        $st = mysqli_prepare($link, $q);
                        mysqli_stmt_bind_param($st, "si", $skinUrl, $id);
                        mysqli_stmt_execute($st);
                        
                        $serverIp = "10.124.251.124";
                        $serverPort = 8080;
                        
                        $postData = json_encode([
                            'player' => $login,
                            'skin_url' => $skinUrl
                        ]);
                        
                        $ch2 = curl_init("http://" . $serverIp . ":" . $serverPort . "/set-skin");
                        curl_setopt($ch2, CURLOPT_POST, true);
                        curl_setopt($ch2, CURLOPT_POSTFIELDS, $postData);
                        curl_setopt($ch2, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
                        curl_setopt($ch2, CURLOPT_TIMEOUT, 5);
                        curl_setopt($ch2, CURLOPT_RETURNTRANSFER, true);
                        curl_exec($ch2);
                        curl_close($ch2);
                        
                        $skinUploaded = true;
                    } else {
                        error_log("MineSkin error: " . $body);
                    }
                } catch (GuzzleException $e) {
                    error_log("Guzzle error: " . $e->getMessage());
                }
            }
        } catch (Exception $e) {
            error_log("Skin upload error: " . $e->getMessage());
        }
    }
}

$q = "SELECT * FROM users WHERE id = ?";
$st = mysqli_prepare($link, $q);
mysqli_stmt_bind_param($st, "i", $id);
mysqli_stmt_execute($st);
$user = mysqli_fetch_assoc(mysqli_stmt_get_result($st));

echo json_encode([
    'success' => true, 
    'user' => $user,
    'skin_uploaded' => $skinUploaded
]);
?>