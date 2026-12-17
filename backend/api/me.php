<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('GET');
$customerId = filter_var($_SESSION['customer_id'] ?? null, FILTER_VALIDATE_INT);
api_json($customerId ? customer_find_by_id(db(), (int) $customerId) : null);
