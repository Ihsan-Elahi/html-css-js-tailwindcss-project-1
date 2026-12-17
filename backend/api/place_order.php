<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_auth_helpers.php';

api_require_method('POST');
$customerId = customer_require_auth();
$body = customer_json_body();
$items = $body['items'] ?? null;
if (!is_array($items) || count($items) === 0) {
    api_error('Your cart is empty.', 422);
}

$shipping = $body['shipping_address'] ?? null;
$billing = $body['billing_address'] ?? null;
if (!is_array($shipping) || !is_array($billing)) {
    api_error('Shipping and billing addresses are required.', 422);
}
$shippingText = trim((string) ($shipping['full_name'] ?? '')) . "\n" . trim((string) ($shipping['phone'] ?? '')) . "\n" . trim((string) ($shipping['address'] ?? '')) . "\n" . trim((string) ($shipping['city'] ?? '')) . ', ' . trim((string) ($shipping['postal_code'] ?? ''));
$billingText = trim((string) ($billing['full_name'] ?? '')) . "\n" . trim((string) ($billing['phone'] ?? '')) . "\n" . trim((string) ($billing['address'] ?? '')) . "\n" . trim((string) ($billing['city'] ?? '')) . ', ' . trim((string) ($billing['postal_code'] ?? ''));
if (mb_strlen(trim((string) ($shipping['full_name'] ?? ''))) < 3
    || mb_strlen(trim((string) ($shipping['address'] ?? ''))) < 10
    || mb_strlen(trim((string) ($shipping['phone'] ?? ''))) < 7
    || mb_strlen(trim((string) ($billing['full_name'] ?? ''))) < 3
    || mb_strlen(trim((string) ($billing['address'] ?? ''))) < 10) {
    api_error('Check the required shipping and billing fields.', 422);
}

$paymentMethod = trim((string) ($body['payment_method'] ?? 'Cash on delivery'));
if ($paymentMethod !== 'Cash on delivery') {
    api_error('Only Cash on delivery is available.', 422);
}

$pdo = db();
$pdo->beginTransaction();

try {
    $subtotal = 0.0;
    $orderLines = [];
    $normalizedItems = [];

    foreach ($items as $item) {
        $productId = filter_var($item['product_id'] ?? $item['id'] ?? null, FILTER_VALIDATE_INT);
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
        $variantId = filter_var($item['variant_id'] ?? ($item['variant']['id'] ?? null), FILTER_VALIDATE_INT);
        if (!$productId || !$quantity || $quantity < 1) {
            throw new InvalidArgumentException('The cart contains an invalid item.');
        }
        $key = $productId . ':' . ($variantId ?: '0');
        if (!isset($normalizedItems[$key])) {
            $normalizedItems[$key] = [
                'product_id' => $productId,
                'variant_id' => $variantId ?: null,
                'quantity' => 0,
            ];
        }
        $normalizedItems[$key]['quantity'] += $quantity;
    }

    foreach ($normalizedItems as $item) {
        $productId = filter_var($item['product_id'] ?? $item['id'] ?? null, FILTER_VALIDATE_INT);
        $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
        $variantId = filter_var($item['variant_id'] ?? ($item['variant']['id'] ?? null), FILTER_VALIDATE_INT);
        if (!$productId || !$quantity || $quantity < 1) {
            throw new InvalidArgumentException('The cart contains an invalid item.');
        }

        $productStatement = $pdo->prepare(
            'SELECT id, name, price, quantity FROM products WHERE id = ? LIMIT 1 FOR UPDATE'
        );
        $productStatement->execute([$productId]);
        $product = $productStatement->fetch();
        if (!$product) {
            throw new OutOfBoundsException('A product is no longer available.');
        }

        $variantName = '';
        $extraPrice = 0.0;
        $variantRow = null;
        if ($variantId) {
            $variantStatement = $pdo->prepare(
                'SELECT id, type, value, extra_price, stock FROM product_variants
                 WHERE id = ? AND product_id = ? LIMIT 1 FOR UPDATE'
            );
            $variantStatement->execute([$variantId, $productId]);
            $variantRow = $variantStatement->fetch();
            if (!$variantRow) {
                throw new OutOfBoundsException('A selected product option is no longer available.');
            }
            if ((int) $variantRow['stock'] < $quantity) {
                throw new OverflowException('Insufficient stock for ' . $variantRow['value'] . '.');
            }
            $variantName = $variantRow['type'] . ': ' . $variantRow['value'];
            $extraPrice = (float) $variantRow['extra_price'];
        } elseif ((int) $product['quantity'] < $quantity) {
            throw new OverflowException('Insufficient stock for ' . $product['name'] . '.');
        }

        $unitPrice = (float) $product['price'] + $extraPrice;
        $subtotal += $unitPrice * $quantity;
        $orderLines[] = [
            'product_id' => $productId,
            'product_name' => $product['name'],
            'variant_id' => $variantId ?: null,
            'variant_name' => $variantName,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
        ];
    }

    $promoCode = strtoupper(trim((string) ($body['promo_code'] ?? '')));
    $discount = 0.0;
    if ($promoCode !== '') {
        $promoStatement = $pdo->prepare(
            'SELECT id, code, type, value, min_order, expires_at, active, usage_limit, used_count
             FROM promo_codes WHERE code = ? LIMIT 1 FOR UPDATE'
        );
        $promoStatement->execute([$promoCode]);
        $promo = $promoStatement->fetch();
        if (!$promo || !(bool) $promo['active']) {
            throw new InvalidArgumentException('That promo code is invalid or inactive.');
        }
        if ($promo['expires_at'] !== null && strtotime((string) $promo['expires_at']) <= time()) {
            throw new InvalidArgumentException('That promo code has expired.');
        }
        if ($promo['usage_limit'] !== null && (int) $promo['used_count'] >= (int) $promo['usage_limit']) {
            throw new OverflowException('That promo code has reached its usage limit.');
        }
        if ($subtotal + 0.00001 < (float) $promo['min_order']) {
            throw new InvalidArgumentException('The order does not meet the promo code minimum.');
        }
        $discount = $promo['type'] === 'percent'
            ? $subtotal * ((float) $promo['value'] / 100.0)
            : (float) $promo['value'];
        $discount = round(min($discount, $subtotal), 2);
    }

    $shippingCost = $subtotal >= 5000.0 ? 0.0 : 250.0;
    $total = round($subtotal - $discount + $shippingCost, 2);
    $orderNumber = 'ORD-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(4)));

    $orderStatement = $pdo->prepare(
        'INSERT INTO orders
         (order_number, customer_id, order_date, status, total_amount, payment_method,
          shipping_address, billing_address, discount, promo_code, estimated_delivery)
         VALUES (?, ?, NOW(), "pending", ?, ?, ?, ?, ?, ?, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY))'
    );
    $orderStatement->execute([
        $orderNumber,
        $customerId,
        $total,
        $paymentMethod,
        $shippingText,
        $billingText,
        $discount,
        $promoCode !== '' ? $promoCode : null,
    ]);
    $orderId = (int) $pdo->lastInsertId();

    $itemStatement = $pdo->prepare(
        'INSERT INTO order_items
         (order_id, product_id, variant_id, variant_name, product_name, quantity, unit_price)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    foreach ($orderLines as $line) {
        $itemStatement->execute([
            $orderId,
            $line['product_id'],
            $line['variant_id'],
            $line['variant_name'],
            $line['product_name'],
            $line['quantity'],
            $line['unit_price'],
        ]);

        if ($line['variant_id']) {
            $pdo->prepare('UPDATE product_variants SET stock = stock - ? WHERE id = ?')
                ->execute([$line['quantity'], $line['variant_id']]);
        } else {
            $pdo->prepare('UPDATE products SET quantity = quantity - ? WHERE id = ?')
                ->execute([$line['quantity'], $line['product_id']]);
        }
    }

    if ($promoCode !== '') {
        $pdo->prepare('UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?')
            ->execute([$promoCode]);
    }

    $pdo->commit();
    api_json([
        'id' => $orderId,
        'order_number' => $orderNumber,
        'total' => $total,
        'discount' => $discount,
        'shipping' => $shippingCost,
        'estimated_delivery' => date('Y-m-d', strtotime('+7 days')),
    ], 201);
} catch (InvalidArgumentException $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    api_error($exception->getMessage(), 422);
} catch (OutOfBoundsException | OverflowException $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    api_error($exception->getMessage(), 409);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Place order failed: ' . $exception->getMessage());
    api_error('We could not place the order right now. Please try again.', 500);
}
