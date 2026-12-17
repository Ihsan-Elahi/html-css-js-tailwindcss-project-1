<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

function save_product_image(array $upload): ?string
{
    if (($upload['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if (($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('The image upload failed. Please choose another file.');
    }

    $maxBytes = 5 * 1024 * 1024;
    if (!isset($upload['size']) || (int) $upload['size'] < 1 || (int) $upload['size'] > $maxBytes) {
        throw new RuntimeException('Images must be smaller than 5 MB.');
    }

    $temporaryPath = (string) ($upload['tmp_name'] ?? '');
    $originalName = (string) ($upload['name'] ?? '');
    $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
    $allowed = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
    ];
    if (!isset($allowed[$extension]) || !is_uploaded_file($temporaryPath)) {
        throw new RuntimeException('Upload a JPG, PNG or WebP image.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($temporaryPath);
    $imageInfo = @getimagesize($temporaryPath);
    if ($mime !== $allowed[$extension] || !$imageInfo || !in_array($imageInfo[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
        throw new RuntimeException('The uploaded file is not a valid supported image.');
    }

    $filename = bin2hex(random_bytes(16)) . '.' . $extension;
    $destination = __DIR__ . '/uploads/' . $filename;
    $gdAvailable = function_exists('imagecreatefromstring')
        && function_exists('imagecreatetruecolor')
        && function_exists('imagecopyresampled')
        && ($mime !== 'image/webp' || function_exists('imagewebp'));

    if (!$gdAvailable) {
        if (!move_uploaded_file($temporaryPath, $destination)) {
            throw new RuntimeException('The image could not be saved. Check the uploads folder permissions.');
        }
        return 'uploads/' . $filename;
    }

    $sourceBytes = file_get_contents($temporaryPath);
    $source = $sourceBytes === false ? false : @imagecreatefromstring($sourceBytes);
    if (!$source) {
        throw new RuntimeException('The uploaded image could not be decoded.');
    }

    $width = imagesx($source);
    $height = imagesy($source);
    $scale = min(1, 1200 / max($width, $height));
    $targetWidth = max(1, (int) round($width * $scale));
    $targetHeight = max(1, (int) round($height * $scale));
    $output = imagecreatetruecolor($targetWidth, $targetHeight);

    if ($mime === 'image/png' || $mime === 'image/webp') {
        imagealphablending($output, false);
        imagesavealpha($output, true);
        $transparent = imagecolorallocatealpha($output, 0, 0, 0, 127);
        imagefilledrectangle($output, 0, 0, $targetWidth, $targetHeight, $transparent);
    } else {
        $white = imagecolorallocate($output, 255, 255, 255);
        imagefilledrectangle($output, 0, 0, $targetWidth, $targetHeight, $white);
    }

    imagecopyresampled($output, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $width, $height);
    $saved = match ($mime) {
        'image/jpeg' => imagejpeg($output, $destination, 86),
        'image/png' => imagepng($output, $destination, 6),
        'image/webp' => function_exists('imagewebp') && imagewebp($output, $destination, 86),
        default => false,
    };
    imagedestroy($source);
    imagedestroy($output);

    if (!$saved) {
        if (is_file($destination)) {
            unlink($destination);
        }
        throw new RuntimeException('The image could not be processed. Enable the matching GD image support or try another format.');
    }

    return 'uploads/' . $filename;
}

function remove_product_upload(?string $relativePath): void
{
    if (!$relativePath || !str_starts_with($relativePath, 'uploads/')) {
        return;
    }

    $path = __DIR__ . '/uploads/' . basename($relativePath);
    if (is_file($path)) {
        unlink($path);
    }
}

$pdo = db();
$error = '';
$editId = filter_var($_GET['edit'] ?? null, FILTER_VALIDATE_INT) ?: 0;
$editingProduct = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string) ($_POST['action'] ?? '');
    $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT) ?: 0;

    if ($action === 'save') {
        $name = trim((string) ($_POST['name'] ?? ''));
        $description = trim((string) ($_POST['description'] ?? ''));
        $price = filter_var($_POST['price'] ?? null, FILTER_VALIDATE_FLOAT);
        $quantity = filter_var($_POST['quantity'] ?? null, FILTER_VALIDATE_INT);
        $categoryId = filter_var($_POST['category_id'] ?? null, FILTER_VALIDATE_INT);
        $oldImageStatement = $pdo->prepare('SELECT image_path FROM products WHERE id = :id');
        $oldImageStatement->execute(['id' => $id]);
        $oldImage = $id > 0 ? $oldImageStatement->fetchColumn() : null;

        $categoryStatement = $pdo->prepare('SELECT COUNT(*) FROM categories WHERE id = :id');
        $categoryStatement->execute(['id' => $categoryId ?: 0]);
        $validCategory = (int) $categoryStatement->fetchColumn() === 1;

        if (mb_strlen($name) < 2 || mb_strlen($name) > 160) {
            $error = 'Product name must be between 2 and 160 characters.';
        } elseif (mb_strlen($description) < 5) {
            $error = 'Enter a product description of at least 5 characters.';
        } elseif ($price === false || $price < 0) {
            $error = 'Enter a valid non-negative price.';
        } elseif ($quantity === false || $quantity < 0) {
            $error = 'Stock quantity must be a whole number of 0 or greater.';
        } elseif (!$validCategory) {
            $error = 'Choose an existing category.';
        } elseif ($id > 0 && $oldImage === false) {
            $error = 'The product being edited could not be found.';
        } else {
            $newImage = null;
            try {
                $newImage = save_product_image($_FILES['image'] ?? []);
                $imagePath = $newImage ?? ($oldImage ?: null);
                if ($id > 0) {
                    $statement = $pdo->prepare(
                        'UPDATE products
                         SET name = :name, description = :description, price = :price,
                             category_id = :category_id, quantity = :quantity, image_path = :image_path
                         WHERE id = :id',
                    );
                    $statement->execute([
                        'name' => $name,
                        'description' => $description,
                        'price' => $price,
                        'category_id' => $categoryId,
                        'quantity' => $quantity,
                        'image_path' => $imagePath,
                        'id' => $id,
                    ]);
                    $message = 'Product updated.';
                } else {
                    $statement = $pdo->prepare(
                        'INSERT INTO products (name, description, price, category_id, quantity, image_path)
                         VALUES (:name, :description, :price, :category_id, :quantity, :image_path)',
                    );
                    $statement->execute([
                        'name' => $name,
                        'description' => $description,
                        'price' => $price,
                        'category_id' => $categoryId,
                        'quantity' => $quantity,
                        'image_path' => $imagePath,
                    ]);
                    $message = 'Product added.';
                }

                set_flash('success', $message);
                if ($newImage && $oldImage && $newImage !== $oldImage) {
                    remove_product_upload((string) $oldImage);
                }
                redirect('products.php');
            } catch (RuntimeException $exception) {
                if ($newImage) {
                    remove_product_upload($newImage);
                }
                $error = $exception->getMessage();
            } catch (Throwable $exception) {
                if ($newImage) {
                    remove_product_upload($newImage);
                }
                throw $exception;
            }
        }
        $editId = $id;
        $editingProduct = [
            'id' => $id,
            'name' => $name,
            'description' => $description,
            'price' => $_POST['price'] ?? '',
            'quantity' => $_POST['quantity'] ?? '',
            'category_id' => $categoryId ?: 0,
            'image_path' => $oldImage ?: '',
        ];
    } elseif ($action === 'delete') {
        if ($id < 1) {
            set_flash('error', 'Choose a valid product.');
        } else {
            $imageStatement = $pdo->prepare('SELECT image_path FROM products WHERE id = :id');
            $imageStatement->execute(['id' => $id]);
            $imagePath = $imageStatement->fetchColumn();
            $delete = $pdo->prepare('DELETE FROM products WHERE id = :id');
            $delete->execute(['id' => $id]);
            if ($delete->rowCount()) {
                remove_product_upload(is_string($imagePath) ? $imagePath : null);
                set_flash('success', 'Product deleted.');
            } else {
                set_flash('error', 'Product was not found.');
            }
        }
        redirect('products.php');
    }
}

$categoriesStatement = $pdo->prepare('SELECT id, name FROM categories ORDER BY name');
$categoriesStatement->execute();
$categories = $categoriesStatement->fetchAll();

if (!$editingProduct && $editId > 0) {
    $statement = $pdo->prepare('SELECT id, name, description, price, category_id, quantity, image_path FROM products WHERE id = :id');
    $statement->execute(['id' => $editId]);
    $editingProduct = $statement->fetch() ?: null;
}

$lowStockStatement = $pdo->prepare('SELECT COUNT(*) FROM products WHERE quantity < 5');
$lowStockStatement->execute();
$lowStockCount = (int) $lowStockStatement->fetchColumn();
$lowOnly = ($_GET['stock'] ?? '') === 'low';
$whereSql = $lowOnly ? ' WHERE p.quantity < 5' : '';
$listStatement = $pdo->prepare(
    'SELECT p.id, p.name, p.description, p.price, p.quantity, p.image_path, c.name AS category_name
     FROM products p JOIN categories c ON c.id = p.category_id' . $whereSql .
    ' ORDER BY p.quantity ASC, p.name ASC',
);
$listStatement->execute();
$products = $listStatement->fetchAll();

$pageTitle = 'Product management';
require __DIR__ . '/header.php';
?>
<div class="admin-page-heading">
  <div><h2>Products</h2><p>Manage catalog details, product images and inventory.</p></div>
  <?php if ($lowOnly): ?><a class="admin-button admin-button-secondary" href="products.php">Show all products</a><?php endif; ?>
</div>
<?php if ($lowStockCount > 0): ?>
  <div class="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900" role="status">
    Low stock: <?= e($lowStockCount) ?> product<?= $lowStockCount === 1 ? '' : 's' ?> have fewer than 5 units.
  </div>
<?php endif; ?>
<?php if ($error !== ''): ?><p class="mb-4 text-sm font-semibold text-red-700" role="alert"><?= e($error) ?></p><?php endif; ?>
<section class="admin-panel mb-4">
  <div class="admin-panel-heading"><h3><?= $editingProduct ? 'Edit product' : 'Add a product' ?></h3></div>
  <?php if (!$categories): ?>
    <p class="text-sm text-circle">Create a category before adding products.</p>
  <?php else: ?>
    <form method="post" enctype="multipart/form-data" class="admin-form-grid">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="save">
      <input type="hidden" name="id" value="<?= e($editingProduct['id'] ?? '') ?>">
      <label class="admin-field"><span>Product name</span><input name="name" required minlength="2" maxlength="160" value="<?= e($editingProduct['name'] ?? '') ?>"></label>
      <label class="admin-field"><span>Category</span>
        <select name="category_id" required>
          <option value="">Choose category</option>
          <?php foreach ($categories as $category): ?>
            <option value="<?= e($category['id']) ?>"<?= (int) ($editingProduct['category_id'] ?? 0) === (int) $category['id'] ? ' selected' : '' ?>><?= e($category['name']) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label class="admin-field"><span>Price (Rs)</span><input name="price" type="number" min="0" step="0.01" required value="<?= e($editingProduct['price'] ?? '') ?>"></label>
      <label class="admin-field"><span>Quantity in stock</span><input name="quantity" type="number" min="0" step="1" required value="<?= e($editingProduct['quantity'] ?? 0) ?>"></label>
      <label class="admin-field admin-field-wide"><span>Description</span><textarea name="description" required maxlength="5000"><?= e($editingProduct['description'] ?? '') ?></textarea></label>
      <label class="admin-field admin-field-wide"><span>Product image (JPG, PNG or WebP; up to 5 MB)</span><input name="image" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label>
      <?php if (!empty($editingProduct['image_path'])): ?>
        <div class="admin-field admin-field-wide">
          <span>Current image</span>
          <img src="<?= e($editingProduct['image_path']) ?>" alt="<?= e($editingProduct['name'] ?? 'Product image') ?>" class="h-20 w-20 rounded object-cover">
        </div>
      <?php endif; ?>
      <div class="admin-form-actions admin-field-wide">
        <button class="admin-button admin-button-primary" type="submit"><?= $editingProduct ? 'Save product' : 'Add product' ?></button>
        <?php if ($editingProduct): ?><a class="admin-button admin-button-secondary" href="products.php">Cancel</a><?php endif; ?>
      </div>
    </form>
  <?php endif; ?>
</section>
<section class="admin-panel">
  <div class="admin-table-wrap">
    <table class="admin-table">
      <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Quantity</th><th>Actions</th></tr></thead>
      <tbody>
      <?php if (!$products): ?>
        <tr><td colspan="5"><div class="admin-empty">No products found.</div></td></tr>
      <?php else: foreach ($products as $product): ?>
        <tr>
          <td>
            <div class="flex items-center gap-3">
              <?php if ($product['image_path']): ?><img src="<?= e($product['image_path']) ?>" alt="" class="h-12 w-12 rounded object-cover"><?php endif; ?>
              <span><strong><?= e($product['name']) ?></strong><br><small><?= e(mb_strimwidth($product['description'], 0, 90, '…')) ?></small></span>
            </div>
          </td>
          <td><?= e($product['category_name']) ?></td>
          <td>Rs <?= e(number_format((float) $product['price'], 2)) ?></td>
          <td><span class="admin-badge <?= (int) $product['quantity'] < 5 ? 'is-warning' : '' ?>"><?= e($product['quantity']) ?> in stock</span></td>
          <td>
            <div class="admin-form-actions">
              <a class="admin-button admin-button-secondary" href="products.php?edit=<?= e($product['id']) ?>">Edit</a>
              <form method="post" data-confirm="Delete this product?">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= e($product['id']) ?>">
                <button class="admin-button admin-button-danger" type="submit">Delete</button>
              </form>
            </div>
          </td>
        </tr>
      <?php endforeach; endif; ?>
      </tbody>
    </table>
  </div>
</section>
<?php require __DIR__ . '/footer.php'; ?>
