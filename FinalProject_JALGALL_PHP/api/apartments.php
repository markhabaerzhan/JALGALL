<?php
// Apartments for the pages Home, Listings (apartments-rent.html), Apartment detail, Contact
//   GET api/apartments.php?id=3   -> one apartment
//   GET api/apartments.php?minPrice=500000&maxPrice=900000&rooms=0,1&neighborhoods=1,3
//                         &laundry=1&parking=1&pets=1&search=samal&sort=price_asc&limit=3
//       -> list with filters (every filter is optional)
require __DIR__ . '/db.php';

$select = 'SELECT a.*, n.name AS neighborhood FROM apartments a '
        . 'JOIN neighborhoods n ON a.neighborhood_id = n.id';

// ---------- one apartment ----------
if (isset($_GET['id'])) {
    $stmt = $pdo->prepare($select . ' WHERE a.id = ?');
    $stmt->execute([(int) $_GET['id']]);
    $apartment = $stmt->fetch();

    if (!$apartment) {
        sendError('Apartment not found', 404);
    }
    send($apartment);
}

// Turns "0,1,3" into the numbers [0, 1, 3]
function numberList($text)
{
    $numbers = [];
    foreach (explode(',', $text) as $part) {
        if (trim($part) !== '') {
            $numbers[] = (int) $part;
        }
    }
    return $numbers;
}

// ---------- list with filters ----------
// The values go into $params and the SQL gets "?" - this protects from SQL injection
$sql = $select . ' WHERE 1=1';
$params = [];

// Monthly budget: min and max
if (!empty($_GET['minPrice'])) {
    $sql .= ' AND a.price >= ?';
    $params[] = (int) $_GET['minPrice'];
}
if (!empty($_GET['maxPrice'])) {
    $sql .= ' AND a.price <= ?';
    $params[] = (int) $_GET['maxPrice'];
}

// Bedrooms checkboxes: rooms=0,1,3   ("3" means 3 or more)
if (isset($_GET['rooms']) && $_GET['rooms'] !== '') {
    $parts = [];
    foreach (numberList($_GET['rooms']) as $rooms) {
        $parts[] = $rooms >= 3 ? 'a.rooms >= ?' : 'a.rooms = ?';
        $params[] = $rooms;
    }
    $sql .= ' AND (' . implode(' OR ', $parts) . ')';
}

// Neighborhood checkboxes: neighborhoods=1,3  ->  a.neighborhood_id IN (?, ?)
if (!empty($_GET['neighborhoods'])) {
    $ids = numberList($_GET['neighborhoods']);
    $sql .= ' AND a.neighborhood_id IN (' . implode(', ', array_fill(0, count($ids), '?')) . ')';
    $params = array_merge($params, $ids);
}

// Amenities checkboxes
if (!empty($_GET['laundry'])) {
    $sql .= ' AND a.laundry = 1';
}
if (!empty($_GET['parking'])) {
    $sql .= ' AND a.parking = 1';
}
if (!empty($_GET['pets'])) {
    $sql .= ' AND a.pets = 1';
}

// Text search from the Home page: title, address or neighborhood
if (!empty($_GET['search'])) {
    $sql .= ' AND (a.title LIKE ? OR a.address LIKE ? OR n.name LIKE ?)';
    $pattern = '%' . trim($_GET['search']) . '%';
    array_push($params, $pattern, $pattern, $pattern);
}

$sort = $_GET['sort'] ?? '';
if ($sort === 'price_asc') {
    $sql .= ' ORDER BY a.price ASC';
} elseif ($sort === 'price_desc') {
    $sql .= ' ORDER BY a.price DESC';
} elseif ($sort === 'newest') {
    $sql .= ' ORDER BY a.id DESC';   // newest first (Home page)
} else {
    $sql .= ' ORDER BY a.id ASC';    // the same order as on the Practice 5 page
}

// (int) turns any text into a number, so it is safe to put it straight into the SQL
$limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 100;
$sql .= ' LIMIT ' . max(1, $limit);

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
send($stmt->fetchAll());
