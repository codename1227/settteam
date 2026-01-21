<?php
require_once 'utils.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

if (!file_exists($dataFile)) {
    echo json_encode([], JSON_UNESCAPED_UNICODE);
    exit;
}

$posts = json_decode(file_get_contents($dataFile), true);
if (!is_array($posts))
    $posts = [];

// ★ ID 내림차순만 사용
usort($posts, function ($a, $b) {
    return ((int) ($b['id'] ?? 0)) <=> ((int) ($a['id'] ?? 0));
});

// pw 제거
foreach ($posts as &$p) {
    unset($p['pw']);
}
unset($p);

echo json_encode($posts, JSON_UNESCAPED_UNICODE);
