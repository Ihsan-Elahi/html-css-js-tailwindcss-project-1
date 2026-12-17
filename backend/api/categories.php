<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

api_require_method('GET');

$categories = db()->query(
    'SELECT id, name, description FROM categories ORDER BY name ASC'
)->fetchAll();

api_json(array_map(static fn (array $category): array => [
    'id' => (int) $category['id'],
    'name' => $category['name'],
    'description' => $category['description'],
], $categories));
