<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$customerId = customer_require_auth();
$input = customer_json_body();
$currentPassword = (string) ($input['current_password'] ?? '');
$newPassword = (string) ($input['new_password'] ?? '');
if (strlen($newPassword) < 8 || strlen($newPassword) > 72) {
    api_error('New password must be between 8 and 72 characters.', 422);
}

$statement = db()->prepare('SELECT password_hash FROM customers WHERE id = ? LIMIT 1');
$statement->execute([$customerId]);
$passwordHash = $statement->fetchColumn();
if (!$passwordHash || !password_verify($currentPassword, (string) $passwordHash)) {
    api_error('Current password is incorrect.', 422);
}

db()->prepare('UPDATE customers SET password_hash = ? WHERE id = ?')
    ->execute([password_hash($newPassword, PASSWORD_DEFAULT), $customerId]);
api_json(['message' => 'Password changed successfully.']);
