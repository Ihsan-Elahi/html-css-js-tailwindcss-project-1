<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$input = customer_json_body();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$code = trim((string) ($input['code'] ?? ''));
$newPassword = (string) ($input['new_password'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/^\d{6}$/', $code)) {
    api_error('Enter a valid email address and six-digit code.', 422);
}
if (strlen($newPassword) < 8 || strlen($newPassword) > 72) {
    api_error('New password must be between 8 and 72 characters.', 422);
}

$pdo = db();
$customer = customer_find_by_email($pdo, $email);
if (!$customer || $customer['email_verified_at'] === null
    || !customer_verify_otp($pdo, (int) $customer['id'], 'reset_password', $code)) {
    api_error('The code is invalid or expired. Request a new code and try again.', 422);
}

$pdo->prepare('UPDATE customers SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($newPassword, PASSWORD_DEFAULT), (int) $customer['id']]);
api_json(['message' => 'Password reset successfully. Sign in with your new password.']);
