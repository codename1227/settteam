<?php
require_once 'utils.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$id = isset($input['id']) ? intval($input['id']) : 0;
$pw = isset($input['pw']) ? $input['pw'] : '';

if (!$id || !$pw) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing ID or Password']);
    exit;
}

$fp = fopen($dataFile, 'r+');
if (flock($fp, LOCK_EX)) {
    $content = stream_get_contents($fp);
    $posts = json_decode($content, true) ?? [];

    $foundIndex = -1;
    foreach ($posts as $index => $post) {
        if ($post['id'] === $id) {
            $foundIndex = $index;
            break;
        }
    }

    if ($foundIndex === -1) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(404);
        echo json_encode(['error' => 'Post not found']);
        exit;
    }

    // Check Password
    if ($posts[$foundIndex]['pw'] !== $pw) {
        flock($fp, LOCK_UN);
        fclose($fp);
        http_response_code(403);
        echo json_encode(['error' => 'Incorrect password']);
        exit;
    }

    // Delete
    array_splice($posts, $foundIndex, 1);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($posts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    flock($fp, LOCK_UN);

    echo json_encode(['success' => true]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Lock failed']);
}
fclose($fp);
?>