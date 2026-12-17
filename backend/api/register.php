<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$input = customer_json_body();
$name = trim((string) ($input['name'] ?? ''));
$email = strtolower(trim((string) ($input['email'] ?? '')));
$phone = trim((string) ($input['phone'] ?? ''));
$password = (string) ($input['password'] ?? '');
$city = trim((string) ($input['city'] ?? ''));
$state = trim((string) ($input['state'] ?? ''));
$addressLine1 = trim((string) ($input['address_line1'] ?? ''));
$addressLine2 = trim((string) ($input['address_line2'] ?? ''));
$postalCode = trim((string) ($input['postal_code'] ?? ''));
$country = trim((string) ($input['country'] ?? 'Pakistan'));
$gender = trim((string) ($input['gender'] ?? ''));
$dateOfBirth = trim((string) ($input['date_of_birth'] ?? ''));

if (mb_strlen($name) < 3 || mb_strlen($name) > 120) {
    api_error('Enter a name between 3 and 120 characters.', 422);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) {
    api_error('Enter a valid email address.', 422);
}
if (mb_strlen($phone) < 7 || mb_strlen($phone) > 30) {
    api_error('Enter a valid phone number.', 422);
}
if (strlen($password) < 8 || strlen($password) > 72) {
    api_error('Password must be between 8 and 72 characters.', 422);
}
if (mb_strlen($addressLine1) < 5 || mb_strlen($addressLine1) > 190) {
    api_error('Enter a complete street address.', 422);
}
if (!in_array($gender, ['Male', 'Female', 'Other'], true)) {
    api_error('Choose a valid gender option.', 422);
}
$date = DateTimeImmutable::createFromFormat('!Y-m-d', $dateOfBirth);
if (!$date || $date->format('Y-m-d') !== $dateOfBirth || $date > new DateTimeImmutable('today')) {
    api_error('Enter a valid date of birth.', 422);
}

$pdo = db();
$existing = $pdo->prepare('SELECT id, password_hash, email_verified_at FROM customers WHERE email = ? LIMIT 1');
$existing->execute([$email]);
$existingCustomer = $existing->fetch();
if ($existingCustomer && ($existingCustomer['password_hash'] !== null || $existingCustomer['email_verified_at'] !== null)) {
    api_error('That email is already registered. Sign in or request email verification.', 409);
}

if ($existingCustomer) {
    $customerId = (int) $existingCustomer['id'];
    $statement = $pdo->prepare(
        'UPDATE customers
         SET name = ?, city = ?, state = ?, phone = ?, password_hash = ?, address_line1 = ?,
             address_line2 = ?, postal_code = ?, country = ?, gender = ?, date_of_birth = ?
         WHERE id = ?'
    );
    $statement->execute([
        $name, $city, $state, $phone, password_hash($password, PASSWORD_DEFAULT),
        $addressLine1, $addressLine2, $postalCode, $country, $gender, $dateOfBirth, $customerId,
    ]);
} else {
    $statement = $pdo->prepare(
        'INSERT INTO customers
         (name, city, state, email, phone, password_hash, address_line1, address_line2,
          postal_code, country, gender, date_of_birth)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $statement->execute([
        $name, $city, $state, $email, $phone, password_hash($password, PASSWORD_DEFAULT),
        $addressLine1, $addressLine2, $postalCode, $country, $gender, $dateOfBirth,
    ]);
    $customerId = (int) $pdo->lastInsertId();
}

$result = customer_issue_otp($pdo, $customerId, 'verify_email');
if ($result === 'cooldown') {
    api_error('Please wait before requesting another verification code.', 429);
}
if ($result !== 'sent') {
    api_error('We could not send a verification email right now. Please try again later.', 503);
}

api_json(['message' => 'A verification code has been sent to your email.', 'email' => $email], 201);
