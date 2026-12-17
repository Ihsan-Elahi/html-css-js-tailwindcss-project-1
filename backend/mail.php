<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function send_mail(string $to, string $subject, string $html, string $text): bool
{
    $apiKey = trim((string) (getenv('RESEND_API_KEY') ?: ''));
    if ($apiKey === '') {
        error_log('Resend email was not sent: RESEND_API_KEY is not configured.');
        return false;
    }

    $payload = json_encode([
        'from' => trim((string) (getenv('MAIL_FROM') ?: '')) ?: 'onboarding@resend.dev',
        'to' => [$to],
        'subject' => $subject,
        'html' => $html,
        'text' => $text,
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    if ($payload === false) {
        error_log('Resend email was not sent: the message could not be encoded.');
        return false;
    }

    $handle = curl_init('https://api.resend.com/emails');
    if ($handle === false) {
        error_log('Resend email was not sent: unable to initialize PHP cURL.');
        return false;
    }

    curl_setopt_array($handle, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $apiKey,
            'Content-Type: application/json',
            'Accept: application/json',
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
    ]);

    $response = curl_exec($handle);
    $curlError = curl_error($handle);
    $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
    curl_close($handle);

    if ($response === false) {
        error_log('Resend email request failed: ' . $curlError);
        return false;
    }

    if ($status < 200 || $status >= 300) {
        error_log(sprintf('Resend API error (HTTP %d): %s', $status, substr((string) $response, 0, 4000)));
        return false;
    }

    return true;
}
