<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pdo = db();
$adminId = (int) $_SESSION['admin_id'];
$error = '';
$statement = $pdo->prepare('SELECT id, username, name, email, phone, password_hash FROM admins WHERE id = :id');
$statement->execute(['id' => $adminId]);
$admin = $statement->fetch();
if (!$admin) {
    $_SESSION = [];
    session_destroy();
    redirect('login.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim((string) ($_POST['name'] ?? ''));
    $email = strtolower(trim((string) ($_POST['email'] ?? '')));
    $phone = trim((string) ($_POST['phone'] ?? ''));
    $currentPassword = (string) ($_POST['current_password'] ?? '');
    $newPassword = (string) ($_POST['new_password'] ?? '');
    $confirmPassword = (string) ($_POST['confirm_password'] ?? '');
    $changePassword = $currentPassword !== '' || $newPassword !== '' || $confirmPassword !== '';

    if (mb_strlen($name) < 2 || mb_strlen($name) > 120) {
        $error = 'Name must be between 2 and 120 characters.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) {
        $error = 'Enter a valid email address.';
    } elseif ($phone === '' || mb_strlen($phone) > 30 || !preg_match('/^[0-9+\-\s()]{7,30}$/', $phone)) {
        $error = 'Enter a valid phone number.';
    } elseif ($changePassword && !password_verify($currentPassword, $admin['password_hash'])) {
        $error = 'Your current password is incorrect.';
    } elseif ($changePassword && strlen($newPassword) < 8) {
        $error = 'New password must be at least 8 characters.';
    } elseif ($changePassword && $newPassword !== $confirmPassword) {
        $error = 'New password and confirmation do not match.';
    } else {
        $duplicate = $pdo->prepare('SELECT COUNT(*) FROM admins WHERE (email = :email OR phone = :phone) AND id <> :id');
        $duplicate->execute(['email' => $email, 'phone' => $phone, 'id' => $adminId]);
        if ((int) $duplicate->fetchColumn() > 0) {
            $error = 'That email or phone number is already assigned to another admin.';
        } else {
            $hash = $changePassword ? password_hash($newPassword, PASSWORD_DEFAULT) : $admin['password_hash'];
            $update = $pdo->prepare(
                'UPDATE admins SET name = :name, email = :email, phone = :phone, password_hash = :password_hash WHERE id = :id',
            );
            $update->execute([
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'password_hash' => $hash,
                'id' => $adminId,
            ]);
            $_SESSION['admin_name'] = $name;
            $_SESSION['admin_email'] = $email;
            set_flash('success', 'Profile updated successfully.');
            redirect('profile.php');
        }
    }

    $admin['name'] = $name;
    $admin['email'] = $email;
    $admin['phone'] = $phone;
}

$pageTitle = 'Admin profile';
require __DIR__ . '/header.php';
?>
<div class="admin-page-heading">
  <div><h2>Admin profile</h2><p>Update your account information and password.</p></div>
</div>
<?php if ($error !== ''): ?><p class="mb-4 text-sm font-semibold text-red-700" role="alert"><?= e($error) ?></p><?php endif; ?>
<section class="admin-panel">
  <form method="post" class="admin-form-stack" autocomplete="off">
    <?= csrf_field() ?>
    <div class="admin-form-grid">
      <label class="admin-field"><span>Username</span><input value="<?= e($admin['username']) ?>" disabled></label>
      <label class="admin-field"><span>Name</span><input name="name" required minlength="2" maxlength="120" value="<?= e($admin['name']) ?>"></label>
      <label class="admin-field"><span>Email</span><input name="email" type="email" required maxlength="190" value="<?= e($admin['email']) ?>"></label>
      <label class="admin-field"><span>Phone</span><input name="phone" type="tel" required maxlength="30" value="<?= e($admin['phone']) ?>"></label>
      <label class="admin-field admin-field-wide"><span>Current password (required to change password)</span><input name="current_password" type="password" autocomplete="current-password"></label>
      <label class="admin-field"><span>New password</span><input name="new_password" type="password" minlength="8" autocomplete="new-password"></label>
      <label class="admin-field"><span>Confirm new password</span><input name="confirm_password" type="password" minlength="8" autocomplete="new-password"></label>
    </div>
    <div class="admin-form-actions">
      <button class="admin-button admin-button-primary" type="submit"><i data-lucide="save" aria-hidden="true"></i>Save profile</button>
    </div>
    <p class="admin-report-note">Passwords are stored as hashes and never displayed.</p>
  </form>
</section>
<?php require __DIR__ . '/footer.php'; ?>
