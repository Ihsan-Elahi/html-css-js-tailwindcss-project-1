<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

api_require_method('POST');
$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body) || !isset($body['items']) || !is_array($body['items'])) {
    api_error('Invalid cart payload.', 400);
}

$pdo = db();
$items = [];
$warnings = [];

foreach ($body['items'] as $storedItem) {
    $productId = filter_var($storedItem['product_id'] ?? $storedItem['id'] ?? null, FILTER_VALIDATE_INT);
    $quantity = filter_var($storedItem['quantity'] ?? null, FILTER_VALIDATE_INT);
    $variantId = filter_var($storedItem['variant_id'] ?? ($storedItem['variant']['id'] ?? null), FILTER_VALIDATE_INT);
    if (!$productId || !$quantity || $quantity < 1) {
        $warnings[] = 'An invalid cart item was removed.';
        continue;
    }

    $productStatement = $pdo->prepare(
        'SELECT p.id, p.name, p.description, p.price, p.old_price, p.quantity,
                p.image_path, c.name AS category
         FROM products p INNER JOIN categories c ON c.id = p.category_id
         WHERE p.id = ? LIMIT 1'
    );
    $productStatement->execute([$productId]);
    $product = $productStatement->fetch();
    if (!$product) {
        $warnings[] = 'A product is no longer available and was removed.';
        continue;
    }

    $variant = null;
    if ($variantId) {
        $variantStatement = $pdo->prepare(
            'SELECT id, type, value, extra_price, stock FROM product_variants
             WHERE id = ? AND product_id = ? LIMIT 1'
        );
        $variantStatement->execute([$variantId, $productId]);
        $variant = $variantStatement->fetch();
        if (!$variant) {
            $warnings[] = $product['name'] . ' had an unavailable option and was removed.';
            continue;
        }
    }

    $availableStock = $variant ? (int) $variant['stock'] : (int) $product['quantity'];
    if ($availableStock < 1) {
        $warnings[] = $product['name'] . ' is currently out of stock and was removed.';
        continue;
    }

    $validatedQuantity = min($quantity, $availableStock);
    if ($validatedQuantity !== $quantity) {
        $warnings[] = $product['name'] . ' quantity was adjusted to available stock.';
    }

    $price = (float) $product['price'] + ($variant ? (float) $variant['extra_price'] : 0.0);
    $items[] = [
        'product_id' => (int) $productId,
        'variant_id' => $variant ? (int) $variant['id'] : null,
        'variant_name' => $variant ? $variant['type'] . ': ' . $variant['value'] : null,
        'name' => $product['name'],
        'category' => $product['category'],
        'description' => $product['description'],
        'price' => $price,
        'old_price' => $product['old_price'] === null ? null : (float) $product['old_price'],
        'image' => $product['image_path'] ?? '',
        'quantity' => $validatedQuantity,
        'stock' => $availableStock,
    ];
}

api_json(['items' => $items, 'warnings' => $warnings]);
