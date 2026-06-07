<?php
include __DIR__ . '/../DataBase/db-connect.php';

header('Content-Type: application/json; charset=utf-8');

$result = mysqli_query($link, "SELECT * FROM news ORDER BY created_at DESC");
$news = [];
while ($row = mysqli_fetch_assoc($result)) {
    $news[] = $row;
}

echo json_encode($news);