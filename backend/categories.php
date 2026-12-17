<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pdo = db();
$error = '';
$editId = filter_var($_GET['edit'] ?? null, FILTER_VALIDATE_INT) ?: 0;
$editingCategory = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string) ($_POST['action'] ?? '');

    if ($action === 'save') {
        $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT) ?: 0;
        $name = trim((string) ($_POST['name'] ?? ''));
        $description = trim((string) ($_POST['description'] ?? ''));
        if (mb_strlen($name) < 2 || mb_strlen($name) > 100 || mb_strlen($description) > 500) {
            $error = 'Category name must be 2–100 characters and description no more than 500 characters.';
        } else {
            try {
                if ($id > 0) {
                    $statement = $pdo->prepare('UPDATE categories SET name = :name, description = :description WHERE id = :id');
                    $statement->execute(['name' => $name, 'description' => $description, 'id' => $id]);
                    set_flash('success', 'Category updated.');
                } else {
                    $statement = $pdo->prepare('INSERT INTO categories (name, description) VALUES (:name, :description)');
                    $statement->execute(['name' => $name, 'description' => $description]);
                    set_flash('success', 'Category added.');
                }
                redirect('categories.php');
            } catch (PDOException $exception) {
                if ($exception->getCode() === '23000') {
                    $error = 'A category with that name already exists.';
                } else {
                    throw $exception;
                }
            }
        }
        $editId = $id;
        $editingCategory = ['id' => $id, 'name' => $name, 'description' => $description];
    } elseif ($action === 'delete') {
        $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
        if (!$id) {
            set_flash('error', 'Choose a valid category.');
        } else {
            $usage = $pdo->prepare('SELECT COUNT(*) FROM products WHERE category_id = :id');
            $usage->execute(['id' => $id]);
            if ((int) $usage->fetchColumn() > 0) {
                set_flash('error', 'This category still has products. Move or delete those products before removing it.');
            } else {
                $delete = $pdo->prepare('DELETE FROM categories WHERE id = :id');
                $delete->execute(['id' => $id]);
                set_flash($delete->rowCount() ? 'success' : 'error', $delete->rowCount() ? 'Category deleted.' : 'Category was not found.');
            }
        }
        redirect('categories.php');
    }
}

if (!$editingCategory && $editId > 0) {
    $statement = $pdo->prepare('SELECT id, name, description FROM categories WHERE id = :id');
    $statement->execute(['id' => $editId]);
    $editingCategory = $statement->fetch() ?: null;
}

$list = $pdo->prepare(
    'SELECT c.id, c.name, c.description, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id, c.name, c.description
     ORDER BY c.name',
);
$list->execute();
$categories = $list->fetchAll();

$pageTitle = 'Category management';
require __DIR__ . '/header.php';
?>
<div class="admin-page-heading">
  <div><h2>Categories</h2><p>Organize products by category. Categories in use cannot be removed.</p></div>
</div>
<?php if ($error !== ''): ?><p class="mb-4 text-sm font-semibold text-red-700" role="alert"><?= e($error) ?></p><?php endif; ?>
<section class="admin-panel mb-4">
  <div class="admin-panel-heading"><h3><?= $editingCategory ? 'Edit category' : 'Add a category' ?></h3></div>
  <form method="post" class="admin-form-grid">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="save">
    <input type="hidden" name="id" value="<?= e($editingCategory['id'] ?? '') ?>">
    <label class="admin-field"><span>Category name</span><input name="name" required minlength="2" maxlength="100" value="<?= e($editingCategory['name'] ?? '') ?>"></label>
    <label class="admin-field"><span>Description</span><input name="description" maxlength="500" value="<?= e($editingCategory['description'] ?? '') ?>"></label>
    <div class="admin-form-actions admin-field-wide">
      <button class="admin-button admin-button-primary" type="submit"><?= $editingCategory ? 'Save changes' : 'Add category' ?></button>
      <?php if ($editingCategory): ?><a class="admin-button admin-button-secondary" href="categories.php">Cancel</a><?php endif; ?>
    </div>
  </form>
</section>
<section class="admin-panel">
  <div class="admin-table-wrap">
    <table class="admin-table">
      <thead><tr><th>Category</th><th>Description</th><th>Products</th><th>Actions</th></tr></thead>
      <tbody>
      <?php if (!$categories): ?>
        <tr><td colspan="4"><div class="admin-empty">No categories yet.</div></td></tr>
      <?php else: foreach ($categories as $category): ?>
        <tr>
          <td><strong><?= e($category['name']) ?></strong></td>
          <td><?= e($category['description']) ?></td>
          <td><?= e($category['product_count']) ?></td>
          <td>
            <div class="admin-form-actions">
              <a class="admin-button admin-button-secondary" href="categories.php?edit=<?= e($category['id']) ?>">Edit</a>
              <form method="post" data-confirm="Delete this category? Products in use prevent deletion.">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?= e($category['id']) ?>">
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
