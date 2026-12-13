<?php
// Automated tests of our API. Run from the project folder:
//     C:\xampp\php\php.exe tests/api_test.php
//
// MySQL must be started in XAMPP. The script starts its own PHP server on port 8099
// with a SEPARATE database "jalgall_test", sends real HTTP requests and checks the answers.
// The real database "jalgall" is not touched. At the end the test database is deleted.

$root = dirname(__DIR__);
$testDb = 'jalgall_test';
$port = 8099;
$base = "http://localhost:$port/api/";

// every run starts with a fresh test database (db.php creates it again with sample data)
$pdo = new PDO('mysql:host=127.0.0.1;charset=utf8mb4', 'root', '');
$pdo->exec("DROP DATABASE IF EXISTS `$testDb`");

// 1. Start the test server (the variable JALGALL_DB tells db.php which database to use)
$env = array_merge(getenv(), ['JALGALL_DB' => $testDb]);
$server = proc_open([PHP_BINARY, '-S', "localhost:$port", '-t', $root], [
    1 => ['file', 'NUL', 'w'],
    2 => ['file', 'NUL', 'w'],
], $pipes, $root, $env);
usleep(800000);   // wait 0.8 s until the server is ready

// 2. Helper: sends a request and returns [status, decoded JSON].
//    It keeps the session cookie like a browser, so the admin login works.
$cookie = '';
function request($method, $url, $data = null)
{
    global $cookie;
    $options = ['http' => [
        'method' => $method,
        'header' => "Content-Type: application/json\r\n" . ($cookie ? "Cookie: $cookie\r\n" : ''),
        'ignore_errors' => true,          // also read answers with status 400 / 401 / 404
    ]];
    if ($data !== null) {
        $options['http']['content'] = json_encode($data);
    }
    $body = file_get_contents($url, false, stream_context_create($options));
    foreach ($http_response_header as $line) {
        if (preg_match('/^Set-Cookie: (PHPSESSID=[^;]+)/i', $line, $c)) {
            $cookie = $c[1];
        }
    }
    preg_match('/HTTP\/\S+ (\d+)/', $http_response_header[0], $m);
    return [(int) $m[1], json_decode($body, true)];
}

$passed = 0;
$failed = 0;

function check($name, $condition)
{
    global $passed, $failed;
    if ($condition) {
        $passed++;
        echo "  PASS  $name\n";
    } else {
        $failed++;
        echo "  FAIL  $name\n";
    }
}

// true if every apartment in the list passes the test function
function all($list, $test)
{
    if (!is_array($list) || count($list) === 0) {
        return false;
    }
    foreach ($list as $item) {
        if (!$test($item)) {
            return false;
        }
    }
    return true;
}

echo "JALGALL API tests\n\n";

// ---------- Listings and apartment detail (9) ----------
[$s, $list] = request('GET', $base . 'apartments.php');
check('all 6 apartments are returned', $s === 200 && count($list) === 6);

[$s, $list] = request('GET', $base . 'apartments.php?minPrice=600000&maxPrice=860000');
check('monthly budget min + max', all($list, fn($a) => $a['price'] >= 600000 && $a['price'] <= 860000));

[$s, $list] = request('GET', $base . 'apartments.php?rooms=0,3');
check('bedrooms: studio + 3+', all($list, fn($a) => $a['rooms'] === 0 || $a['rooms'] >= 3) && count($list) === 2);

[$s, $list] = request('GET', $base . 'apartments.php?neighborhoods=1');
check('neighborhood checkbox: Samal', all($list, fn($a) => $a['neighborhood'] === 'Samal') && count($list) === 2);

[$s, $list] = request('GET', $base . 'apartments.php?pets=1&laundry=1');
check('amenities: pets + laundry', all($list, fn($a) => $a['pets'] === 1 && $a['laundry'] === 1));

[$s, $list] = request('GET', $base . 'apartments.php?search=Dostyk');
check('search from the Home page', all($list, fn($a) => str_contains($a['title'] . $a['neighborhood'] . $a['address'], 'Dostyk')));

[$s, $list] = request('GET', $base . 'apartments.php?sort=price_asc&limit=1');
check('sort by price: the cheapest is Koktem Studio', $list[0]['title'] === 'Koktem Studio');

[$s, $a] = request('GET', $base . 'apartments.php?id=1');
check('apartment detail: Alatau Loft, 4th floor, amenities', $s === 200 && $a['title'] === 'Alatau Loft'
    && $a['floor'] === 4 && str_contains($a['amenities'], 'Dishwasher'));

[$s, $a] = request('GET', $base . 'apartments.php?id=9999');
check('unknown apartment gives 404', $s === 404);

// ---------- Registration and Users page (7) ----------
$about = str_repeat('I am looking for a quiet apartment in Almaty. ', 5);   // 40 words
$photo = 'data:image/png;base64,' . base64_encode(file_get_contents($root . '/favicon.ico'));
$user = ['username' => 'test_user', 'email' => 'wrong-email', 'password' => 'secret1',
         'birthYear' => 2000, 'about' => $about, 'photo' => $photo];

[$s, $r] = request('POST', $base . 'users.php', $user);
check('registration with wrong email is rejected', $s === 400 && $r['error'] === 'Please enter a valid email.');

$user['email'] = 'test@mail.kz';
[$s, $r] = request('POST', $base . 'users.php', array_merge($user, ['birthYear' => (int) date('Y') - 10]));
check('registration under 18 is rejected', $s === 400);

[$s, $r] = request('POST', $base . 'users.php', array_merge($user, ['about' => 'Too short text.']));
check('"About yourself" needs 30 words', $s === 400 && str_contains($r['error'], '30 words'));

[$s1, $r] = request('POST', $base . 'users.php', $user);
$photoFile = $root . '/' . ($r['user']['photo'] ?? 'none');
check('registration works and the photo is saved as a file', $s1 === 200 && is_file($photoFile));

[$s2, $r] = request('POST', $base . 'users.php', array_merge($user, ['username' => 'other_name']));
check('the same email again gives 409', $s2 === 409);

$pdo->exec("USE `$testDb`");
$hash = $pdo->query("SELECT password_hash FROM users WHERE email = 'test@mail.kz'")->fetchColumn();
check('password is saved as a hash, not as text', $hash !== 'secret1' && password_verify('secret1', $hash));

[$s, $users] = request('GET', $base . 'users.php');
check('Users page gets no email and no password', $s === 200 && count($users) === 3
    && !isset($users[0]['email']) && !isset($users[0]['password_hash']));

// ---------- Request a tour (3) ----------
$tour = ['apartmentId' => 1, 'email' => 'nobody@mail.kz', 'phone' => '+7 701 111 22 33', 'tourDate' => '2099-01-01'];
[$s, $r] = request('POST', $base . 'bookings.php', $tour);
check('tour request needs a registered user', $s === 400 && str_contains($r['error'], 'register'));

[$s, $r] = request('POST', $base . 'bookings.php', array_merge($tour, ['apartmentId' => 2, 'email' => 'aigerim@mail.kz']));
check('tour request of a registered user is saved', $s === 200);

[$s, $r] = request('POST', $base . 'bookings.php', array_merge($tour, ['apartmentId' => 6, 'email' => 'aigerim@mail.kz']));
check('rented apartment cannot be booked', $s === 400);

// ---------- Contact form (2) ----------
$inquiry = ['firstName' => 'Askar', 'lastName' => 'Utepov', 'email' => 'askar@mail.kz', 'apartmentId' => 3, 'text' => 'Hello'];
[$s, $r] = request('POST', $base . 'messages.php', $inquiry);
check('contact form: the "I agree" checkbox is required', $s === 400);

[$s, $r] = request('POST', $base . 'messages.php', array_merge($inquiry, ['agree' => true]));
check('contact form is saved', $s === 200);

// ---------- Admin panel (8) ----------
[$s, $r] = request('GET', $base . 'admin.php?table=users');
check('admin: without login -> 401', $s === 401);

[$s, $r] = request('POST', $base . 'login.php', ['username' => 'admin', 'password' => 'wrong']);
check('admin: wrong password is rejected', $s === 401);

[$s, $r] = request('POST', $base . 'login.php', ['username' => 'admin', 'password' => 'admin123']);
check('admin: login with admin / admin123', $s === 200 && $r['admin'] === 'admin');

[$s, $stats] = request('GET', $base . 'admin.php?stats=1');
check('admin: dashboard numbers', $s === 200 && $stats['apartments'] === 6 && $stats['users'] === 3 && $stats['bookings'] === 3);

$name = 'Medeu';
[$s1, $r] = request('POST', $base . 'admin.php?table=neighborhoods', ['name' => $name, 'description' => 'for test']);
[$s2, $rows] = request('GET', $base . 'admin.php?table=neighborhoods');
check('admin: create + read a neighborhood', $s1 === 200 && in_array($name, array_column($rows, 'name')));

[$s, $r] = request('DELETE', $base . 'admin.php?table=apartments&id=1');
check('admin: FOREIGN KEY protects an apartment with bookings', $s === 400);

[$s, $r] = request('GET', $base . 'admin.php?table=secret_table');
check('admin: unknown table is rejected', $s === 404);

[$s, $rows] = request('GET', $base . 'admin.php?table=users');
check('admin: password hashes are not sent', $s === 200 && !array_key_exists('password_hash', $rows[0]));

// 3. Stop the test server and clean up
proc_terminate($server);
proc_close($server);
if (is_file($photoFile)) {
    unlink($photoFile);   // the photo of the test user
}
$pdo->exec("DROP DATABASE IF EXISTS `$testDb`");   // remove the test database

echo "\nTests run: " . ($passed + $failed) . ", passed: $passed, failed: $failed\n";
exit($failed === 0 ? 0 : 1);
