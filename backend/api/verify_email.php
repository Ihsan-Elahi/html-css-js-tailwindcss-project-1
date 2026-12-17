<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$input = customer_json_body();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$code = trim((string) ($input['code'] ?? ''));
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/^\d{6}$/', $code)) {
    api_error('Enter the email address and six-digit code.', 422);
}

$pdo = db();
$customer = customer_find_by_email($pdo, $email);
if (!$customer) {
    api_error('The code is invalid or expired. Request a new code and try again.', 422);
}
if ($customer['email_verified_at'] !== null) {
    api_json(['message' => 'Email already verified.', 'user' => $customer]);
}
if (!customer_verify_otp($pdo, (int) $customer['id'], 'verify_email', $code)) {
    api_error('The code is invalid or expired. Request a new code and try again.', 422);
}

$pdo->prepare('UPDATE customers SET email_verified_at = NOW() WHERE id = ?')->execute([(int) $customer['id']]);
api_json(['message' => 'Email verified. You can now sign in.']);
