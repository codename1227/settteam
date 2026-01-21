<?php
require_once 'utils.php';

header('Content-Type: application/json; charset=utf-8');

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid id']);
    exit;
}

if (!file_exists($dataFile)) {
    http_response_code(404);
    echo json_encode(['error' => 'Data not found']);
    exit;
}

$fp = fopen($dataFile, 'r+');
if (!$fp) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to open data file']);
    exit;
}

$found = null;

if (flock($fp, LOCK_EX)) {
    rewind($fp);
    $content = stream_get_contents($fp);
    $posts = json_decode($content, true) ?? [];

    foreach ($posts as &$p) {
        if ((int) ($p['id'] ?? 0) === $id) {
            $p['views'] = (int) ($p['views'] ?? 0) + 1;
            $found = $p; // 증가된 값 포함
            break;
        }
    }
    unset($p);

    if ($found) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($posts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        fflush($fp);
    }

    flock($fp, LOCK_UN);
}

fclose($fp);

if (!$found) {
    http_response_code(404);
    echo json_encode(['error' => 'Post not found']);
    exit;
}

unset($found['pw']); // Hide PW
echo json_encode($found, JSON_UNESCAPED_UNICODE);
