<?php
/**
 * Dorat Cars - Customer Special Orders Server API
 * Manages customer parts orders, supplier assignments, and lifecycle tracking.
 * Server: Hostinger (bi.doracar.com)
 * Security Hardened: Strict CORS, Token Verification, Input Sanitization
 */

// 1. Strict CORS Policy
$allowedOrigins = [
    'https://bi.doracar.com',
    'https://doracar.com',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174'
];

header('Vary: Origin');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Credentials: true');
} else {
    header('Access-Control-Allow-Origin: https://bi.doracar.com');
}

header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-Dora-API-Key');
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 2. Security Token Verification
$VALID_API_KEY = 'dora_sec_k9827f39a04b12c8e547d23a1098ef71';
$headers = function_exists('getallheaders') ? getallheaders() : [];
$clientKey = $headers['X-Dora-API-Key'] ?? $headers['x-dora-api-key'] ?? $_SERVER['HTTP_X_DORA_API_KEY'] ?? '';

if (!$clientKey || !hash_equals($VALID_API_KEY, $clientKey)) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error' => 'Unauthorized: Invalid or missing security token'
    ]);
    exit;
}

$dataDir = __DIR__ . '/../data';
$dataFile = $dataDir . '/customer_orders.json';
$htaccessFile = $dataDir . '/.htaccess';

if (!file_exists($dataDir)) {
    mkdir($dataDir, 0755, true);
}
if (!file_exists($htaccessFile)) {
    file_put_contents($htaccessFile, "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder Allow,Deny\nDeny from all\n</IfModule>\n");
}

function getStoredOrders($dataFile) {
    if (!file_exists($dataFile)) {
        return [];
    }
    $raw = @file_get_contents($dataFile);
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function saveStoredOrders($dataFile, $orders) {
    $json = json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return @file_put_contents($dataFile, $json, LOCK_EX);
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $orders = getStoredOrders($dataFile);
    echo json_encode([
        'success' => true,
        'count' => count($orders),
        'orders' => $orders,
        'timestamp' => date('Y-m-d H:i:s')
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'POST') {
    $input = file_get_contents('php://input');
    
    // Payload size guard: Max 10MB
    if (strlen($input) > 10 * 1024 * 1024) {
        http_response_code(413);
        echo json_encode(['success' => false, 'error' => 'Payload too large']);
        exit;
    }

    $payload = json_decode($input, true);

    if (!$payload) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Invalid JSON payload']);
        exit;
    }

    $action = $payload['action'] ?? 'save';
    $lockFp = fopen($dataDir . '/customer_orders.lock', 'c');
    if ($lockFp) {
        flock($lockFp, LOCK_EX);
    }
    $currentOrders = getStoredOrders($dataFile);
    $now = gmdate('Y-m-d\TH:i:s\Z');

    if ($action === 'delete') {
        $id = $payload['id'] ?? null;
        if (!$id) {
            if ($lockFp) { flock($lockFp, LOCK_UN); fclose($lockFp); }
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Missing order id']);
            exit;
        }
        $filtered = array_values(array_filter($currentOrders, function($o) use ($id) {
            return ($o['id'] ?? '') !== $id && ($o['orderNumber'] ?? '') !== $id;
        }));
        $ok = saveStoredOrders($dataFile, $filtered);
        if ($lockFp) { flock($lockFp, LOCK_UN); fclose($lockFp); }
        if ($ok === false) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to write data file on server']);
            exit;
        }
        echo json_encode(['success' => true, 'action' => 'deleted', 'id' => $id]);
        exit;
    }

    if ($action === 'update_status') {
        $id = $payload['id'] ?? null;
        $newStatus = $payload['status'] ?? null;
        if (!$id || !$newStatus) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Missing order id or status']);
            exit;
        }

        $found = false;
        // Priority 1: Match strictly by unique internal ID
        foreach ($currentOrders as $idx => $order) {
            if (($order['id'] ?? '') === $id) {
                $currentOrders[$idx]['status'] = $newStatus;
                $currentOrders[$idx]['updatedAt'] = $now;
                if (!isset($currentOrders[$idx]['statusHistory']) || !is_array($currentOrders[$idx]['statusHistory'])) {
                    $currentOrders[$idx]['statusHistory'] = [];
                }
                $currentOrders[$idx]['statusHistory'][] = [
                    'status' => $newStatus,
                    'time' => $now,
                    'by' => (string)($payload['staffName'] ?? 'الموظف'),
                    'note' => (string)($payload['note'] ?? '')
                ];
                $found = true;
                break;
            }
        }
        // Priority 2: Fallback to orderNumber only if not matched by ID
        if (!$found) {
            $branch = $payload['branch'] ?? '';
            foreach ($currentOrders as $idx => $order) {
                if (($order['orderNumber'] ?? '') === $id) {
                    if (empty($branch) || empty($order['branch']) || $order['branch'] === $branch) {
                        $currentOrders[$idx]['status'] = $newStatus;
                        $currentOrders[$idx]['updatedAt'] = $now;
                        if (!isset($currentOrders[$idx]['statusHistory']) || !is_array($currentOrders[$idx]['statusHistory'])) {
                            $currentOrders[$idx]['statusHistory'] = [];
                        }
                        $currentOrders[$idx]['statusHistory'][] = [
                            'status' => $newStatus,
                            'time' => $now,
                            'by' => (string)($payload['staffName'] ?? 'الموظف'),
                            'note' => (string)($payload['note'] ?? '')
                        ];
                        $found = true;
                        break;
                    }
                }
            }
        }

        if ($found) {
            $ok = saveStoredOrders($dataFile, $currentOrders);
            if ($lockFp) { flock($lockFp, LOCK_UN); fclose($lockFp); }
            if ($ok === false) {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => 'Failed to write data file on server']);
                exit;
            }
            echo json_encode([
                'success' => true, 
                'action' => 'status_updated', 
                'id' => $id, 
                'status' => $newStatus,
                'updatedAt' => $now
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } else {
            if ($lockFp) { flock($lockFp, LOCK_UN); fclose($lockFp); }
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Order not found']);
            exit;
        }
    }

    // Default: save / upsert order
    $order = $payload['order'] ?? $payload;
    if (empty($order['id'])) {
        $order['id'] = 'ORD-' . date('Ymd') . '-' . substr(strval(round(microtime(true) * 1000)), -4);
    }
    if (empty($order['orderNumber'])) {
        $prefix = 'SO-' . date('ym') . '-';
        $maxNum = 0;
        foreach ($currentOrders as $existing) {
            $existingNum = $existing['orderNumber'] ?? '';
            if (strpos($existingNum, $prefix) === 0) {
                $suffix = intval(substr($existingNum, strlen($prefix)));
                if ($suffix > $maxNum) {
                    $maxNum = $suffix;
                }
            }
        }
        $order['orderNumber'] = $prefix . sprintf('%03d', $maxNum + 1);
    }
    if (empty($order['status'])) {
        $order['status'] = 'UNDER_ORDER';
    }
    if (empty($order['orderDate'])) {
        $order['orderDate'] = date('Y-m-d');
    }
    $order['updatedAt'] = $now;

    $foundIndex = -1;
    // Priority 1: Match strictly by unique internal ID first (prevents collisions between branches sharing orderNumber)
    if (!empty($order['id'])) {
        foreach ($currentOrders as $idx => $existing) {
            if (($existing['id'] ?? '') === $order['id']) {
                $foundIndex = $idx;
                break;
            }
        }
    }
    // Priority 2: Fallback to orderNumber only if id is missing or not found, scoped to branch
    if ($foundIndex === -1 && !empty($order['orderNumber'])) {
        foreach ($currentOrders as $idx => $existing) {
            if (($existing['orderNumber'] ?? '') === $order['orderNumber']) {
                if (empty($order['branch']) || empty($existing['branch']) || $existing['branch'] === $order['branch']) {
                    $foundIndex = $idx;
                    break;
                }
            }
        }
    }

    if ($foundIndex >= 0) {
        $prev = $currentOrders[$foundIndex];
        if (isset($order['status']) && $prev['status'] !== $order['status']) {
            if (!isset($order['statusHistory']) || !is_array($order['statusHistory'])) {
                $order['statusHistory'] = is_array($prev['statusHistory'] ?? null) ? $prev['statusHistory'] : [];
            }
            $order['statusHistory'][] = [
                'status' => $order['status'],
                'time' => $now,
                'by' => (string)($order['recordedByUser'] ?? 'المستخدم'),
                'note' => (string)($order['notes'] ?? '')
            ];
        }
        $currentOrders[$foundIndex] = array_merge($prev, $order);
    } else {
        if (empty($order['createdAt'])) {
            $order['createdAt'] = $now;
        }
        array_unshift($currentOrders, $order);
    }

    $ok = saveStoredOrders($dataFile, $currentOrders);
    if ($lockFp) { flock($lockFp, LOCK_UN); fclose($lockFp); }

    if ($ok === false) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Failed to write data file on server']);
        exit;
    }

    echo json_encode([
        'success' => true,
        'action' => 'saved',
        'order' => $order,
        'totalOrders' => count($currentOrders),
        'timestamp' => $now
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'error' => 'Method not allowed']);
