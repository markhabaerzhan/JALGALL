<?php
// POST api/messages.php -> "Lease inquiry form" on contact.html (saved in the "messages" table)
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Use POST', 405);
}

$data = readJson();
$firstName = trim($data['firstName'] ?? '');
$lastName = trim($data['lastName'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$apartmentId = !empty($data['apartmentId']) ? (int) $data['apartmentId'] : null;   // "Not sure yet" = NULL
$moveIn = !empty($data['moveIn']) ? $data['moveIn'] : null;
$text = trim($data['text'] ?? '');

if (mb_strlen($firstName) < 2 || mb_strlen($lastName) < 2) {
    sendError('Please enter your first and last name.');
}
if (!isEmail($email)) {
    sendError('Please enter a valid email.');
}
if ($moveIn !== null && !DateTime::createFromFormat('Y-m-d', $moveIn)) {
    sendError('Please choose a correct move-in date.');
}
if (empty($data['agree'])) {
    sendError('Please agree to be contacted about your inquiry.');
}

$stmt = $pdo->prepare('INSERT INTO messages (first_name, last_name, email, phone, apartment_id, move_in, text) '
                    . 'VALUES (?, ?, ?, ?, ?, ?, ?)');
$stmt->execute([$firstName, $lastName, $email, $phone === '' ? null : $phone, $apartmentId, $moveIn, $text]);

send(['message' => 'Thank you! Your inquiry has been sent.']);
