<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$customerId = customer_require_auth();
$input = customer_json_body();
$name = trim((string) ($input['name'] ?? ''));
$phone = trim((string) ($input['phone'] ?? ''));
$addressLine1 = trim((string) ($input['address_line1'] ?? ''));
$addressLine2 = trim((string) ($input['address_line2'] ?? ''));
$city = trim((string) ($input['city'] ?? ''));
$state = trim((string) ($input['state'] ?? ''));
$postalCode = trim((string) ($input['postal_code'] ?? ''));
$country = trim((string) ($input['country'] ?? 'Pakistan'));
$gender = trim((string) ($input['gender'] ?? ''));
$dateOfBirth = trim((string) ($input['date_of_birth'] ?? ''));

if (mb_strlen($name) < 3 || mb_strlen($name) > 120) {
    api_error('Enter a name between 3 and 120 characters.', 422);
}
if (mb_strlen($phone) < 7 || mb_strlen($phone) > 30) {
    api_error('Enter a valid phone number.', 422);
}
if (mb_strlen($addressLine1) < 5 || mb_strlen($addressLine1) > 190) {
    api_error('Enter a complete street address.', 422);
}
if ($gender !== '' && !in_array($gender, ['Male', 'Female', 'Other'], true)) {
    api_error('Choose a valid gender option.', 422);
}
$dateValue = $dateOfBirth === '' ? null : $dateOfBirth;
if ($dateValue !== null) {
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $dateValue);
    if (!$date || $date->format('Y-m-d') !== $dateValue || $date > new DateTimeImmutable('today')) {
        api_error('Enter a valid date of birth.', 422);
    }
}

$statement = db()->prepare(
    'UPDATE customers
     SET name = ?, phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?,
         postal_code = ?, country = ?, gender = ?, date_of_birth = ?
     WHERE id = ?'
);
$statement->execute([
    $name, $phone, $addressLine1, $addressLine2, $city, $state,
    $postalCode, $country, $gender === '' ? null : $gender, $dateValue, $customerId,
]);
api_json(customer_find_by_id(db(), $customerId));
