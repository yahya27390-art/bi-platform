<?php
header('Content-Type: application/json');
echo json_encode(['status' => 'ok', 'server' => 'hostinger', 'time' => date('Y-m-d H:i:s')]);
