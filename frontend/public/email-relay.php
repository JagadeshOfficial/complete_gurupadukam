<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, X-Proxy-Header");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Options pre-flight request handle for standard CORS compliance
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 1. Secure Authentication Handshake Token
// This token matches the PROXY_HEADER defined in your Render environment variables.
// Only requests signed with this exact token will be authorized to relay emails, preventing abuse.
$secure_token = "EPNwICjxdCRxm9E3KepJfD17JBHYY001fg"; 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method Not Allowed", "message" => "Only secure POST requests are allowed."]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

// Extract verification signature from headers or body payload
$auth_header = isset($_SERVER['HTTP_X_PROXY_HEADER']) ? $_SERVER['HTTP_X_PROXY_HEADER'] : '';
$body_token = isset($input['token']) ? $input['token'] : '';

if ($auth_header !== $secure_token && $body_token !== $secure_token) {
    http_response_code(403);
    echo json_encode(["error" => "Forbidden", "message" => "Security verification failed. Invalid proxy header token."]);
    exit;
}

$to = isset($input['to']) ? $input['to'] : '';
$subject = isset($input['subject']) ? $input['subject'] : '';
$htmlContent = isset($input['html']) ? $input['html'] : '';

if (empty($to) || empty($subject) || empty($htmlContent)) {
    http_response_code(400);
    echo json_encode(["error" => "Bad Request", "message" => "Recipient address, subject, and html content are required."]);
    exit;
}

// 2. Set Up Professional Email HTML Headers
$headers = "MIME-Version: 1.0" . "\r\n";
$headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
// From email matches your Hostinger registered domain professional email
$headers .= 'From: Guru Padukam <care@gurupadukam.com>' . "\r\n";
$headers .= 'Reply-To: care@gurupadukam.com' . "\r\n";
$headers .= 'X-Mailer: PHP/' . phpversion();

// 3. Dispatch Email via Hostinger Free Local Mail Server
if (mail($to, $subject, $htmlContent, $headers)) {
    echo json_encode([
        "success" => true,
        "message" => "Hari Om! Verification Email securely dispatched via Hostinger HTTPS Relay!"
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "error" => "Internal Error",
        "message" => "Hostinger local mail() engine failed to execute. Check server logs."
    ]);
}
?>
