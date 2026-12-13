<?php
// Users
//   GET  api/users.php -> registered users for the Users page (without email and password!)
//   POST api/users.php -> registration from register.html
// The form is checked twice:
//  1) in the browser by JavaScript (register.js) - fast feedback for the user;
//  2) here on the server - because a request can be sent without our page.
require __DIR__ . '/db.php';

// ---------- GET: list for users.html ----------
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rows = $pdo->query('SELECT id, username, birth_year, about, photo FROM users ORDER BY id DESC')->fetchAll();
    send($rows);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Use GET or POST', 405);
}

// ---------- POST: registration ----------
$data = readJson();
$username = trim($data['username'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$password = $data['password'] ?? '';
$birthYear = (int) ($data['birthYear'] ?? 0);
$about = trim($data['about'] ?? '');
$photo = $data['photo'] ?? '';   // the photo as text: "data:image/jpeg;base64,/9j/4AAQ..."

// The same rules as in register.js
if (mb_strlen($username) < 2) {
    sendError('Username must be at least 2 characters long.');
}
if (!isEmail($email)) {
    sendError('Please enter a valid email.');
}
if (strlen($password) < 6) {
    sendError('Password must be at least 6 characters long.');
}
if ($birthYear === 0) {
    sendError('Please enter your year of birth.');
}
$age = (int) date('Y') - $birthYear;
if ($age < 18) {
    sendError('You must be over 18 to register.');
}
if ($age > 120) {
    sendError('Please enter a real year of birth.');
}
// count the words: split the text by spaces (the same as countWords() in register.js)
if (count(preg_split('/\s+/', $about, -1, PREG_SPLIT_NO_EMPTY)) < 30) {
    sendError('Please write at least 30 words about yourself.');
}

// The photo: must be a jpg / png / gif / webp picture and not bigger than 1 MB
if (!is_string($photo) || !preg_match('/^data:image\/(jpeg|png|gif|webp);base64,(.+)$/', $photo, $m)) {
    sendError('Please upload your photo (jpg, png, gif or webp).');
}
$photoBytes = base64_decode($m[2], true);
if ($photoBytes === false || strlen($photoBytes) > 1024 * 1024) {
    sendError('The photo must be smaller than 1 MB.');
}

// Are the username and the email free?
$stmt = $pdo->prepare('SELECT COUNT(*) FROM users WHERE username = ?');
$stmt->execute([$username]);
if ($stmt->fetchColumn() > 0) {
    sendError('This username is already taken.', 409);
}
$stmt = $pdo->prepare('SELECT COUNT(*) FROM users WHERE email = ?');
$stmt->execute([$email]);
if ($stmt->fetchColumn() > 0) {
    sendError('This email is already registered.', 409);
}

// password_hash() makes a secure hash with salt; the real password is never saved
$stmt = $pdo->prepare('INSERT INTO users (username, email, password_hash, birth_year, about) VALUES (?, ?, ?, ?, ?)');
$stmt->execute([$username, $email, password_hash($password, PASSWORD_DEFAULT), $birthYear, $about]);
$userId = $pdo->lastInsertId();

// Save the photo as a file (e.g. uploads/user-5-3fa9c2d1.jpg) and keep only the path in the database.
// The random part makes every file name unique.
$extension = $m[1] === 'jpeg' ? 'jpg' : $m[1];
$photoPath = "uploads/user-$userId-" . bin2hex(random_bytes(4)) . ".$extension";
$folder = __DIR__ . '/../uploads';
if (!is_dir($folder)) {
    mkdir($folder);
}
file_put_contents(__DIR__ . '/../' . $photoPath, $photoBytes);
$pdo->prepare('UPDATE users SET photo = ? WHERE id = ?')->execute([$photoPath, $userId]);

send([
    'message' => 'Registration completed successfully!',
    'user' => ['id' => (int) $userId, 'username' => $username, 'birthYear' => $birthYear,
               'about' => $about, 'photo' => $photoPath],
]);
