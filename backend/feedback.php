<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pdo = db();
$error = '';
$editId = filter_var($_GET['edit'] ?? null, FILTER_VALIDATE_INT) ?: 0;
$editingReview = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string) ($_POST['action'] ?? '');
    $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);

    if ($action === 'update') {
        $comment = trim((string) ($_POST['comment'] ?? ''));
        if (!$id || mb_strlen($comment) < 5 || mb_strlen($comment) > 5000) {
            $error = 'Review comments must be between 5 and 5000 characters.';
            $editId = $id ?: 0;
            $editingReview = ['id' => $id, 'comment' => $comment];
        } else {
            $update = $pdo->prepare('UPDATE reviews SET comment = :comment WHERE id = :id');
            $update->execute(['comment' => $comment, 'id' => $id]);
            set_flash($update->rowCount() > 0 ? 'success' : 'error', $update->rowCount() > 0 ? 'Review updated.' : 'Review was not changed or no longer exists.');
            redirect('feedback.php');
        }
    } elseif ($action === 'status') {
        $status = (string) ($_POST['status'] ?? '');
        if (!$id || !in_array($status, ['pending', 'approved', 'hidden'], true)) {
            set_flash('error', 'Choose a valid review status.');
        } else {
            $update = $pdo->prepare('UPDATE reviews SET status = :status WHERE id = :id');
            $update->execute(['status' => $status, 'id' => $id]);
            set_flash($update->rowCount() > 0 ? 'success' : 'error', $update->rowCount() > 0 ? 'Review status updated.' : 'Review was not changed or no longer exists.');
        }
        redirect('feedback.php');
    } elseif ($action === 'delete') {
        if (!$id) {
            set_flash('error', 'Choose a valid review.');
        } else {
            $delete = $pdo->prepare('DELETE FROM reviews WHERE id = :id');
            $delete->execute(['id' => $id]);
            set_flash($delete->rowCount() > 0 ? 'success' : 'error', $delete->rowCount() > 0 ? 'Review deleted.' : 'Review was not found.');
        }
        redirect('feedback.php');
    }
}

if (!$editingReview && $editId > 0) {
    $statement = $pdo->prepare('SELECT id, comment FROM reviews WHERE id = :id');
    $statement->execute(['id' => $editId]);
    $editingReview = $statement->fetch() ?: null;
}

$list = $pdo->prepare(
    'SELECT r.id, r.customer_name, r.location, r.rating, r.comment, r.status, r.created_at, p.name AS product_name
     FROM reviews r
     LEFT JOIN products p ON p.id = r.product_id
     ORDER BY r.created_at DESC, r.id DESC',
);
$list->execute();
$reviews = $list->fetchAll();

$pageTitle = 'Feedback & reviews';
require __DIR__ . '/header.php';
?>
<div class="admin-page-heading">
  <div><h2>Feedback &amp; reviews</h2><p>Approve, edit or remove customer feedback.</p></div>
</div>
<?php if ($error !== ''): ?><p class="mb-4 text-sm font-semibold text-red-700" role="alert"><?= e($error) ?></p><?php endif; ?>
<?php if ($editingReview): ?>
  <section class="admin-panel mb-4">
    <div class="admin-panel-heading"><h3>Edit review</h3></div>
    <form method="post" class="admin-form-stack">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="update">
      <input type="hidden" name="id" value="<?= e($editingReview['id']) ?>">
      <label class="admin-field"><span>Comment</span><textarea name="comment" required minlength="5" maxlength="5000"><?= e($editingReview['comment']) ?></textarea></label>
      <div class="admin-form-actions">
        <button class="admin-button admin-button-primary" type="submit">Save comment</button>
        <a class="admin-button admin-button-secondary" href="feedback.php">Cancel</a>
      </div>
    </form>
  </section>
<?php elseif ($editId > 0): ?>
  <p class="mb-4 text-sm font-semibold text-red-700" role="alert">That review could not be found.</p>
<?php endif; ?>
<section class="admin-panel">
  <div class="admin-panel-heading"><h3>All reviews <span class="admin-badge"><?= e(count($reviews)) ?></span></h3></div>
  <div class="admin-review-list">
    <?php if (!$reviews): ?>
      <div class="admin-empty">No feedback records yet.</div>
    <?php else: foreach ($reviews as $review): ?>
      <article class="admin-review-card">
        <div>
          <div class="admin-panel-heading">
            <strong><?= e($review['customer_name']) ?></strong>
            <span class="admin-badge<?= $review['status'] === 'pending' ? ' is-warning' : ($review['status'] === 'hidden' ? ' is-danger' : '') ?>"><?= e(ucfirst($review['status'])) ?></span>
          </div>
          <div class="admin-stars" aria-label="<?= e($review['rating']) ?> out of 5 stars"><?= str_repeat('★', (int) $review['rating']) . str_repeat('☆', 5 - (int) $review['rating']) ?></div>
          <p><?= nl2br(e($review['comment'])) ?></p>
          <small><?= e($review['location']) ?> · <?= e($review['product_name'] ?: 'General') ?> · <?= e(date('M j, Y', strtotime($review['created_at']))) ?></small>
        </div>
        <div class="admin-review-actions">
          <form method="post" class="flex flex-wrap items-center gap-2">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="status">
            <input type="hidden" name="id" value="<?= e($review['id']) ?>">
            <label class="sr-only" for="review-status-<?= e($review['id']) ?>">Review status</label>
            <select id="review-status-<?= e($review['id']) ?>" name="status">
              <?php foreach (['pending', 'approved', 'hidden'] as $status): ?>
                <option value="<?= e($status) ?>"<?= $review['status'] === $status ? ' selected' : '' ?>><?= e(ucfirst($status)) ?></option>
              <?php endforeach; ?>
            </select>
            <button class="admin-button admin-button-secondary" type="submit">Save status</button>
          </form>
          <a class="admin-button admin-button-secondary" href="feedback.php?edit=<?= e($review['id']) ?>">Edit</a>
          <form method="post" data-confirm="Delete this review permanently?">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="delete">
            <input type="hidden" name="id" value="<?= e($review['id']) ?>">
            <button class="admin-button admin-button-danger" type="submit">Delete</button>
          </form>
        </div>
      </article>
    <?php endforeach; endif; ?>
  </div>
</section>
<?php require __DIR__ . '/footer.php'; ?>
