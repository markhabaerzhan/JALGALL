<?php
// POST api/bookings.php -> "Request a tour" form on apartment-detail.html.
// Only a registered user can book: we find the user by email.
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Use POST', 405);
}

$data = readJson();
$apartmentId = (int) ($data['apartmentId'] ?? 0);
$email = strtolower(trim($data['email'] ?? ''));
$phone = trim($data['phone'] ?? '');
$tourDate = $data['tourDate'] ?? '';
$comment = trim($data['comment'] ?? '');

if ($apartmentId === 0 || $email === '' || $phone === '' || $tourDate === '') {
    sendError('Please fill in all fields.');
}
if (strlen(preg_replace('/\D/', '', $phone)) < 10) {        // \D = not a digit
    sendError('Phone number must contain at least 10 digits.');
}

// The date must look like 2027-01-10 and must not be in the past
$date = DateTime::createFromFormat('Y-m-d', $tourDate);
if (!$date || $date->format('Y-m-d') !== $tourDate) {
    sendError('Please choose a correct date.');
}
if ($tourDate < date('Y-m-d')) {
    sendError('The date of the tour cannot be in the past.');
}

// 1) find the user by email
$stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$stmt->execute([$email]);
$userId = $stmt->fetchColumn();
if ($userId === false) {
    sendError('No user with this email. Please register first.');
}

// 2) check the apartment
$stmt = $pdo->prepare('SELECT available FROM apartments WHERE id = ?');
$stmt->execute([$apartmentId]);
$available = $stmt->fetchColumn();
if ($available === false) {
    sendError('Apartment not found.');
}
if ((int) $available === 0) {
    sendError('Sorry, this apartment is already rented.');
}

// 3) save the request
$stmt = $pdo->prepare("INSERT INTO bookings (apartment_id, user_id, phone, tour_date, comment, status) VALUES (?, ?, ?, ?, ?, 'new')");
$stmt->execute([$apartmentId, $userId, $phone, $tourDate, $comment]);

send(['message' => 'Tour request sent! A leasing agent will call you to confirm the time.']);
