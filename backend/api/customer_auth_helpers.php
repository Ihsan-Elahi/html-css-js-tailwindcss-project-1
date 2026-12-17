<?php
declare(strict_types=1);

require_once __DIR__ . '/customer_bootstrap.php';
require_once dirname(__DIR__) . '/mail.php';

function customer_json_body(): array
{
    $decoded = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($decoded)) {
        api_error('Invalid request body.', 400);
    }

    return $decoded;
}

function customer_require_auth(): int
{
    $customerId = filter_var($_SESSION['customer_id'] ?? null, FILTER_VALIDATE_INT);
    if (!$customerId || $customerId < 1) {
        api_error('Please sign in to continue.', 401);
    }

    return $customerId;
}

function customer_find_by_email(PDO $pdo, string $email): ?array
{
    $statement = $pdo->prepare(
        'SELECT id, name, city, state, email, phone, address_line1, address_line2,
                postal_code, country, gender, date_of_birth, email_verified_at
         FROM customers WHERE email = ? LIMIT 1'
    );
    $statement->execute([$email]);
    $customer = $statement->fetch();

    return $customer ?: null;
}

function customer_find_by_id(PDO $pdo, int $customerId): ?array
{
    $statement = $pdo->prepare(
        'SELECT id, name, city, state, email, phone, address_line1, address_line2,
                postal_code, country, gender, date_of_birth, email_verified_at
         FROM customers WHERE id = ? LIMIT 1'
    );
    $statement->execute([$customerId]);
    $customer = $statement->fetch();

    return $customer ?: null;
}

function customer_otp_table(string $purpose): string
{
    return match ($purpose) {
        'verify_email' => 'email_otps',
        'reset_password' => 'password_resets',
        default => throw new InvalidArgumentException('Unsupported email code purpose.'),
    };
}

function customer_issue_otp(PDO $pdo, int $customerId, string $purpose): string
{
    $table = customer_otp_table($purpose);
    $pdo->beginTransaction();

    try {
        $latest = $pdo->prepare("SELECT sent_at FROM {$table} WHERE customer_id = ? ORDER BY id DESC LIMIT 1 FOR UPDATE");
        $latest->execute([$customerId]);
        $lastSentAt = $latest->fetchColumn();
        if ($lastSentAt !== false && time() - strtotime((string) $lastSentAt) < 60) {
            $pdo->rollBack();
            return 'cooldown';
        }

        $invalidate = $pdo->prepare("UPDATE {$table} SET used_at = COALESCE(used_at, NOW()) WHERE customer_id = ? AND used_at IS NULL");
        $invalidate->execute([$customerId]);

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $insert = $pdo->prepare(
            "INSERT INTO {$table} (customer_id, code_hash, expires_at, attempts, sent_at)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0, NOW())"
        );
        $insert->execute([$customerId, password_hash($code, PASSWORD_DEFAULT)]);
        $pdo->commit();
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $exception;
    }

    $customer = customer_find_by_id($pdo, $customerId);
    if (!$customer) {
        return 'send_failed';
    }

    $template = file_get_contents(dirname(__DIR__) . '/email_templates/otp.html');
    if ($template === false) {
        error_log('OTP email template could not be read.');
        return 'send_failed';
    }

    $html = str_replace('{{code}}', htmlspecialchars($code, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'), $template);
    $subject = $purpose === 'verify_email'
        ? 'Verify your Mission Fertilizers email'
        : 'Reset your Mission Fertilizers password';
    $text = "Your one-time code is {$code}. It expires in 10 minutes and can only be used once.";

    return send_mail((string) $customer['email'], $subject, $html, $text) ? 'sent' : 'send_failed';
}

function customer_verify_otp(PDO $pdo, int $customerId, string $purpose, string $code): bool
{
    $table = customer_otp_table($purpose);
    $pdo->beginTransaction();

    try {
        $statement = $pdo->prepare(
            "SELECT id, code_hash, expires_at, attempts, used_at
             FROM {$table} WHERE customer_id = ? ORDER BY id DESC LIMIT 1 FOR UPDATE"
        );
        $statement->execute([$customerId]);
        $otp = $statement->fetch();
        if (!$otp || $otp['used_at'] !== null || (int) $otp['attempts'] >= 5) {
            $pdo->commit();
            return false;
        }

        $id = (int) $otp['id'];
        if (strtotime((string) $otp['expires_at']) <= time()) {
            $pdo->prepare("UPDATE {$table} SET used_at = NOW() WHERE id = ?")->execute([$id]);
            $pdo->commit();
            return false;
        }

        if (!password_verify($code, (string) $otp['code_hash'])) {
            $attempts = (int) $otp['attempts'] + 1;
            $usedAt = $attempts >= 5 ? ', used_at = NOW()' : '';
            $pdo->prepare("UPDATE {$table} SET attempts = ?{$usedAt} WHERE id = ?")->execute([$attempts, $id]);
            $pdo->commit();
            return false;
        }

        $pdo->prepare("UPDATE {$table} SET used_at = NOW() WHERE id = ?")->execute([$id]);
        $pdo->commit();
        return true;
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $exception;
    }
}
