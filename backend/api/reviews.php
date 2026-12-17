<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

api_require_method('GET');

$reviews = db()->query(
    "SELECT r.id, r.customer_name, r.location, r.rating, r.comment, r.created_at,
            COALESCE(p.name, c.name, '') AS product
     FROM reviews r
     LEFT JOIN products p ON p.id = r.product_id
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE r.status = 'approved'
     ORDER BY r.created_at DESC, r.id DESC"
)->fetchAll();

api_json(array_map(static fn (array $review): array => [
    'id' => (int) $review['id'],
    'name' => $review['customer_name'],
    'location' => $review['location'],
    'product' => $review['product'],
    'rating' => (int) $review['rating'],
    'text' => $review['comment'],
    'date' => substr((string) $review['created_at'], 0, 10),
], $reviews));
