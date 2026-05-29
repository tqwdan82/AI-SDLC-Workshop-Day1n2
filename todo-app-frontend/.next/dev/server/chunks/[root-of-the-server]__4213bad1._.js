module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/backend-proxy.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "forwardToBackend",
    ()=>forwardToBackend
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
const BACKEND_BASE = process.env.TODO_BACKEND_URL || 'http://localhost:3001';
async function forwardToBackend(options) {
    const method = options.method || 'GET';
    const url = `${BACKEND_BASE}${options.path}`;
    let payload;
    if (options.body !== undefined) {
        payload = JSON.stringify(options.body);
    } else if (options.request && method !== 'GET') {
        const text = await options.request.text();
        payload = text || undefined;
    }
    const response = await fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: payload,
        cache: 'no-store'
    });
    const text = await response.text();
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"](text, {
        status: response.status,
        headers: {
            'Content-Type': response.headers.get('content-type') || 'application/json'
        }
    });
}
}),
"[project]/app/api/todos/[id]/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DELETE",
    ()=>DELETE,
    "GET",
    ()=>GET,
    "PUT",
    ()=>PUT
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/backend-proxy.ts [app-route] (ecmascript)");
;
async function GET(_request, { params }) {
    const { id } = await params;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["forwardToBackend"])({
        path: `/api/todos/${id}`
    });
}
async function PUT(request, { params }) {
    const { id } = await params;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["forwardToBackend"])({
        path: `/api/todos/${id}`,
        method: 'PUT',
        request
    });
}
async function DELETE(_request, { params }) {
    const { id } = await params;
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$backend$2d$proxy$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["forwardToBackend"])({
        path: `/api/todos/${id}`,
        method: 'DELETE'
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__4213bad1._.js.map