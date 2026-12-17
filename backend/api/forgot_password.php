<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$input = customer_json_body();
$email = strtolower(trim((string) ($input['email'] ?? '')));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    api_error('Enter a valid email address.', 422);
}

$customer = customer_find_by_email(db(), $email);
if ($customer && $customer['email_verified_at'] !== null) {
    $result = customer_issue_otp(db(), (int) $customer['id'], 'reset_password');
    if ($result === 'send_failed') {
        api_error('We could not send a password reset email right now. Please try again later.', 503);
    }
}

api_json(['message' => 'If an account exists for that address, a password reset code will be sent.']);
