<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

api_require_method('GET');

$statement = db()->query(
    'SELECT p.id, p.name, p.description, p.price, p.old_price, p.quantity,
            p.rating, p.image_path, p.featured, c.name AS category
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ORDER BY p.id ASC'
);

$products = array_map(static function (array $product): array {
    $slug = strtolower(trim((string) preg_replace('/[^a-z0-9]+/i', '-', $product['name']), '-'));

    return [
        'id' => (int) $product['id'],
        'name' => $product['name'],
        'slug' => $slug,
        'category' => $product['category'],
        'price' => (float) $product['price'],
        'oldPrice' => $product['old_price'] === null ? null : (float) $product['old_price'],
        'rating' => (float) $product['rating'],
        'description' => $product['description'],
        'image' => $product['image_path'] ?? '',
        'stock' => (int) $product['quantity'],
        'featured' => (bool) $product['featured'],
    ];
}, $statement->fetchAll());

api_json($products);
