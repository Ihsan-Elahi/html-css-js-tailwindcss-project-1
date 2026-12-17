<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

api_require_method('POST');
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) {
    api_error('Invalid request body.', 400);
}

$code = strtoupper(trim((string) ($body['code'] ?? '')));
$items = $body['items'] ?? null;
if ($code === '' || !is_array($items)) {
    api_error('Enter a promo code and a valid cart.', 422);
}

$pdo = db();
$subtotal = 0.0;
foreach ($items as $item) {
    $productId = filter_var($item['product_id'] ?? $item['id'] ?? null, FILTER_VALIDATE_INT);
    $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
    $variantId = filter_var($item['variant_id'] ?? ($item['variant']['id'] ?? null), FILTER_VALIDATE_INT);
    if (!$productId || !$quantity || $quantity < 1) {
        api_error('The cart contains an invalid item.', 422);
    }

    $statement = $pdo->prepare('SELECT price FROM products WHERE id = ? LIMIT 1');
    $statement->execute([$productId]);
    $basePrice = $statement->fetchColumn();
    if ($basePrice === false) {
        api_error('A cart product is no longer available.', 422);
    }

    $extra = 0.0;
    if ($variantId) {
        $variant = $pdo->prepare('SELECT extra_price FROM product_variants WHERE id = ? AND product_id = ? LIMIT 1');
        $variant->execute([$variantId, $productId]);
        $extraPrice = $variant->fetchColumn();
        if ($extraPrice === false) {
            api_error('A selected product option is no longer available.', 422);
        }
        $extra = (float) $extraPrice;
    }
    $subtotal += ((float) $basePrice + $extra) * $quantity;
}

$statement = $pdo->prepare(
    'SELECT id, code, type, value, min_order, expires_at, active, usage_limit, used_count
     FROM promo_codes WHERE code = ? LIMIT 1'
);
$statement->execute([$code]);
$promo = $statement->fetch();

if (!$promo || !(bool) $promo['active']) {
    api_error('That promo code is invalid or inactive.', 422);
}
if ($promo['expires_at'] !== null && strtotime((string) $promo['expires_at']) <= time()) {
    api_error('That promo code has expired.', 422);
}
if ($promo['usage_limit'] !== null && (int) $promo['used_count'] >= (int) $promo['usage_limit']) {
    api_error('That promo code has reached its usage limit.', 422);
}
if ($subtotal + 0.00001 < (float) $promo['min_order']) {
    api_error('This promo code requires a minimum order of Rs ' . number_format((float) $promo['min_order'], 2, '.', ','), 422);
}

$discount = $promo['type'] === 'percent'
    ? $subtotal * ((float) $promo['value'] / 100.0)
    : (float) $promo['value'];
$discount = min($discount, $subtotal);
$discount = round($discount, 2);

api_json([
    'code' => $promo['code'],
    'discount' => $discount,
    'subtotal' => round($subtotal, 2),
]);
