<?php
// Login of the administrator (PHP sessions)
//   GET    api/login.php -> who is logged in: {"admin": "admin"} or {"admin": null}
//   POST   api/login.php -> log in with {"username": "...", "password": "..."}
//   DELETE api/login.php -> log out
require __DIR__ . '/db.php';
session_start();   // the browser gets a cookie PHPSESSID, the data stays on the server in $_SESSION

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    send(['admin' => $_SESSION['admin'] ?? null]);
}

if ($method === 'POST') {
    $data = readJson();
    $stmt = $pdo->prepare('SELECT id, username, password_hash FROM admins WHERE username = ?');
    $stmt->execute([trim($data['username'] ?? '')]);
    $admin = $stmt->fetch();

    // password_verify() compares the typed password with the hash from the database
    if (!$admin || !password_verify($data['password'] ?? '', $admin['password_hash'])) {
        sendError('Wrong username or password.', 401);
    }
    session_regenerate_id(true);   // a new session id after login (protection from session fixation)
    $_SESSION['admin'] = $admin['username'];
    $_SESSION['admin_id'] = $admin['id'];
    send(['admin' => $admin['username']]);
}

if ($method === 'DELETE') {
    $_SESSION = [];
    session_destroy();
    send(['admin' => null]);
}

sendError('Method not allowed', 405);
