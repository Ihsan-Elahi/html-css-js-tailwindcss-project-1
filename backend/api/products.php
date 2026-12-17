<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

api_require_method('GET');

$pdo = db();
$productQuery = 'SELECT p.id, p.category_id, p.name, p.description, p.price, p.old_price,
                        p.quantity, p.rating, p.image_path, p.featured,
                        EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id) AS has_variants,
                        c.name AS category
                 FROM products p
                 INNER JOIN categories c ON c.id = p.category_id';

$formatProduct = static function (array $product): array {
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
        'has_variants' => (bool) $product['has_variants'],
    ];
};

$productId = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if (array_key_exists('id', $_GET)) {
    if ($productId === false || $productId === null || $productId < 1) {
        api_error('A valid product ID is required.', 400);
    }

    $statement = $pdo->prepare($productQuery . ' WHERE p.id = ?');
    $statement->execute([$productId]);
    $productRow = $statement->fetch();
    if (!$productRow) {
        api_error('Product not found.', 404);
    }

    $variants = $pdo->prepare(
        'SELECT id, type, value, extra_price, stock
         FROM product_variants
         WHERE product_id = ?
         ORDER BY type, id'
    );
    $variants->execute([$productId]);

    $specifications = $pdo->prepare(
        'SELECT spec_key, spec_value
         FROM product_specs
         WHERE product_id = ?
         ORDER BY id'
    );
    $specifications->execute([$productId]);

    $reviews = $pdo->prepare(
        "SELECT id, customer_name, location, rating, comment, created_at
         FROM reviews
         WHERE product_id = ? AND status = 'approved'
         ORDER BY created_at DESC, id DESC"
    );
    $reviews->execute([$productId]);

    $related = $pdo->prepare(
        $productQuery . ' WHERE p.category_id = ? AND p.id <> ? ORDER BY p.featured DESC, p.id DESC LIMIT 3'
    );
    $related->execute([(int) $productRow['category_id'], $productId]);

    api_json([
        'product' => $formatProduct($productRow),
        'variants' => array_map(static fn (array $variant): array => [
            'id' => (int) $variant['id'],
            'type' => $variant['type'],
            'value' => $variant['value'],
            'extra_price' => (float) $variant['extra_price'],
            'stock' => (int) $variant['stock'],
        ], $variants->fetchAll()),
        'specs' => array_map(static fn (array $specification): array => [
            'key' => $specification['spec_key'],
            'value' => $specification['spec_value'],
        ], $specifications->fetchAll()),
        'reviews' => array_map(static fn (array $review): array => [
            'id' => (int) $review['id'],
            'name' => $review['customer_name'],
            'location' => $review['location'],
            'rating' => (int) $review['rating'],
            'comment' => $review['comment'],
            'date' => substr((string) $review['created_at'], 0, 10),
        ], $reviews->fetchAll()),
        'related' => array_map($formatProduct, $related->fetchAll()),
    ]);
}

$page = max(1, (int) ($_GET['page'] ?? 1));
$perPage = min(48, max(1, (int) ($_GET['per_page'] ?? 12)));
$query = trim((string) ($_GET['q'] ?? ''));
$category = trim((string) ($_GET['category'] ?? ''));
$filters = [];
$parameters = [];

if ($query !== '') {
    $filters[] = '(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)';
    $search = '%' . $query . '%';
    array_push($parameters, $search, $search, $search);
}

if ($category !== '' && strcasecmp($category, 'all') !== 0) {
    if (ctype_digit($category)) {
        $filters[] = 'c.id = ?';
        $parameters[] = (int) $category;
    } else {
        $filters[] = 'c.name = ?';
        $parameters[] = $category;
    }
}

if (filter_var($_GET['featured'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
    $filters[] = 'p.featured = 1';
}

if (filter_var($_GET['offers'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
    $filters[] = 'p.old_price IS NOT NULL AND p.old_price > p.price';
}

$whereClause = $filters ? ' WHERE ' . implode(' AND ', $filters) : '';
$count = $pdo->prepare(
    'SELECT COUNT(*) FROM products p INNER JOIN categories c ON c.id = p.category_id' . $whereClause
);
$count->execute($parameters);
$total = (int) $count->fetchColumn();
$totalPages = max(1, (int) ceil($total / $perPage));
$page = min($page, $totalPages);

$statement = $pdo->prepare(
    $productQuery . $whereClause . ' ORDER BY p.id ASC LIMIT ? OFFSET ?'
);
foreach ($parameters as $index => $parameter) {
    $statement->bindValue($index + 1, $parameter, is_int($parameter) ? PDO::PARAM_INT : PDO::PARAM_STR);
}
$statement->bindValue(count($parameters) + 1, $perPage, PDO::PARAM_INT);
$statement->bindValue(count($parameters) + 2, ($page - 1) * $perPage, PDO::PARAM_INT);
$statement->execute();

api_json([
    'products' => array_map($formatProduct, $statement->fetchAll()),
    'page' => $page,
    'per_page' => $perPage,
    'total' => $total,
    'total_pages' => $totalPages,
]);
