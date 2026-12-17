<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$input = customer_json_body();
$email = strtolower(trim((string) ($input['email'] ?? '')));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    api_error('Enter a valid email address.', 422);
}

$pdo = db();
$customer = customer_find_by_email($pdo, $email);
if (!$customer || $customer['email_verified_at'] !== null) {
    api_json(['message' => 'If this address needs verification, a code will be sent.']);
}

$result = customer_issue_otp($pdo, (int) $customer['id'], 'verify_email');
if ($result === 'cooldown') {
    api_error('Please wait before requesting another verification code.', 429);
}
if ($result !== 'sent') {
    api_error('We could not send a verification email right now. Please try again later.', 503);
}

api_json(['message' => 'A new verification code has been sent.']);
