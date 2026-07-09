<?php

return [
    /*
    | Cross-Origin Resource Sharing (CORS) Configuration
    |
    | Allow the frontend SPA (Vite dev :5173, plus common alt ports) to call
    | the API directly. Sanctum stateful domains already cover authentication
    | cookies; this list governs the actual API CORS handshake.
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,
];
