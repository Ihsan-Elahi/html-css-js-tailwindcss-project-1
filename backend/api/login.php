<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$input = customer_json_body();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    api_error('Enter a valid email address and password.', 422);
}

$pdo = db();
$statement = $pdo->prepare('SELECT id, password_hash, email_verified_at FROM customers WHERE email = ? LIMIT 1');
$statement->execute([$email]);
$customer = $statement->fetch();
if (!$customer || !$customer['password_hash'] || !password_verify($password, (string) $customer['password_hash'])) {
    api_error('The email or password was not recognized.', 401);
}
if ($customer['email_verified_at'] === null) {
    api_error('Verify your email address before signing in.', 403);
}

session_regenerate_id(true);
$_SESSION = ['customer_id' => (int) $customer['id']];
api_json(customer_find_by_id($pdo, (int) $customer['id']));
