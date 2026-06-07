<?php
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

$result = mysqli_query($link, "SELECT * FROM creations ORDER BY created_at DESC LIMIT 3");
$creations = [];
while ($row = mysqli_fetch_assoc($result)) {
    $creations[] = $row;
}

echo json_encode($creations);