module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/lib/api-client.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "attachTag",
    ()=>attachTag,
    "createSubtask",
    ()=>createSubtask,
    "createTag",
    ()=>createTag,
    "createTemplate",
    ()=>createTemplate,
    "createTodo",
    ()=>createTodo,
    "deleteSubtask",
    ()=>deleteSubtask,
    "deleteTag",
    ()=>deleteTag,
    "deleteTodo",
    ()=>deleteTodo,
    "detachTag",
    ()=>detachTag,
    "exportTodos",
    ()=>exportTodos,
    "importTodos",
    ()=>importTodos,
    "listHolidays",
    ()=>listHolidays,
    "listTags",
    ()=>listTags,
    "listTemplates",
    ()=>listTemplates,
    "listTodos",
    ()=>listTodos,
    "updateSubtask",
    ()=>updateSubtask,
    "updateTodo",
    ()=>updateTodo,
    "useTemplate",
    ()=>useTemplate
]);
async function parseResponse(response) {
    const text = await response.text();
    const payload = text ? JSON.parse(text) : null;
    if (!response.ok) {
        const message = payload?.error || payload?.errors?.join(', ') || 'API request failed';
        throw new Error(message);
    }
    return payload;
}
async function listTodos(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.priority) query.set('priority', params.priority);
    if (params.tagId) query.set('tagId', String(params.tagId));
    const response = await fetch(`/api/todos?${query.toString()}`, {
        cache: 'no-store'
    });
    return parseResponse(response);
}
async function createTodo(input) {
    const response = await fetch('/api/todos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
    });
    return parseResponse(response);
}
async function updateTodo(id, input) {
    const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
    });
    return parseResponse(response);
}
async function deleteTodo(id) {
    const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE'
    });
    await parseResponse(response);
}
async function createSubtask(todoId, title) {
    const response = await fetch(`/api/todos/${todoId}/subtasks`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            title
        })
    });
    return parseResponse(response);
}
async function updateSubtask(id, input) {
    const response = await fetch(`/api/subtasks/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
    });
    return parseResponse(response);
}
async function deleteSubtask(id) {
    const response = await fetch(`/api/subtasks/${id}`, {
        method: 'DELETE'
    });
    await parseResponse(response);
}
async function listTags() {
    const response = await fetch('/api/tags', {
        cache: 'no-store'
    });
    return parseResponse(response);
}
async function createTag(input) {
    const response = await fetch('/api/tags', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
    });
    return parseResponse(response);
}
async function deleteTag(id) {
    const response = await fetch(`/api/tags/${id}`, {
        method: 'DELETE'
    });
    await parseResponse(response);
}
async function attachTag(todoId, tagId) {
    const response = await fetch(`/api/todos/${todoId}/tags`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            tagId
        })
    });
    await parseResponse(response);
}
async function detachTag(todoId, tagId) {
    const response = await fetch(`/api/todos/${todoId}/tags`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            tagId
        })
    });
    await parseResponse(response);
}
async function listTemplates() {
    const response = await fetch('/api/templates', {
        cache: 'no-store'
    });
    return parseResponse(response);
}
async function createTemplate(input) {
    const response = await fetch('/api/templates', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
    });
    return parseResponse(response);
}
async function useTemplate(templateId) {
    const response = await fetch(`/api/templates/${templateId}/use`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
    });
    return parseResponse(response);
}
async function exportTodos() {
    const response = await fetch('/api/todos/export', {
        cache: 'no-store'
    });
    return parseResponse(response);
}
async function importTodos(payload) {
    const response = await fetch('/api/todos/import', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });
    return parseResponse(response);
}
async function listHolidays() {
    const response = await fetch('/api/holidays', {
        cache: 'no-store'
    });
    return parseResponse(response);
}
}),
"[project]/lib/timezone.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "dateToIso",
    ()=>dateToIso,
    "formatSingaporeDate",
    ()=>formatSingaporeDate,
    "getSingaporeNow",
    ()=>getSingaporeNow,
    "minutesUntilDue",
    ()=>minutesUntilDue,
    "shiftRecurringDate",
    ()=>shiftRecurringDate,
    "toDatetimeLocalInput",
    ()=>toDatetimeLocalInput
]);
const SINGAPORE_TIMEZONE = 'Asia/Singapore';
function getSingaporeNow() {
    const now = new Date();
    const singaporeText = now.toLocaleString('en-US', {
        timeZone: SINGAPORE_TIMEZONE
    });
    return new Date(singaporeText);
}
function formatSingaporeDate(isoDate) {
    if (!isoDate) {
        return 'No due date';
    }
    const date = new Date(isoDate);
    return date.toLocaleString('en-SG', {
        timeZone: SINGAPORE_TIMEZONE,
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}
function toDatetimeLocalInput(isoDate) {
    if (!isoDate) {
        return '';
    }
    const date = new Date(isoDate);
    const pad = (v)=>String(v).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function dateToIso(value) {
    if (!value) {
        return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return null;
    }
    return date.toISOString();
}
function minutesUntilDue(dueDate) {
    const due = new Date(dueDate);
    const now = getSingaporeNow();
    return Math.floor((due.getTime() - now.getTime()) / 60000);
}
function shiftRecurringDate(isoDate, pattern) {
    const date = new Date(isoDate);
    if (pattern === 'daily') {
        date.setUTCDate(date.getUTCDate() + 1);
    }
    if (pattern === 'weekly') {
        date.setUTCDate(date.getUTCDate() + 7);
    }
    if (pattern === 'monthly') {
        date.setUTCMonth(date.getUTCMonth() + 1);
    }
    if (pattern === 'yearly') {
        date.setUTCFullYear(date.getUTCFullYear() + 1);
    }
    return date.toISOString();
}
}),
"[project]/app/calendar/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CalendarPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api-client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$timezone$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/timezone.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
function startOfMonth(year, month) {
    return new Date(Date.UTC(year, month, 1));
}
function formatMonthLabel(date) {
    return date.toLocaleDateString('en-SG', {
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Singapore'
    });
}
function ymd(date) {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
function CalendarPage() {
    const now = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$timezone$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSingaporeNow"])();
    const [baseDate, setBaseDate] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1)));
    const [selectedDay, setSelectedDay] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [todos, setTodos] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [holidays, setHolidays] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listTodos"])().then(setTodos).catch(()=>setTodos([]));
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2d$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listHolidays"])().then(setHolidays).catch(()=>setHolidays([]));
    }, []);
    const days = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const first = startOfMonth(baseDate.getUTCFullYear(), baseDate.getUTCMonth());
        const startOffset = first.getUTCDay();
        const gridStart = new Date(first);
        gridStart.setUTCDate(first.getUTCDate() - startOffset);
        return Array.from({
            length: 42
        }).map((_, index)=>{
            const date = new Date(gridStart);
            date.setUTCDate(gridStart.getUTCDate() + index);
            return date;
        });
    }, [
        baseDate
    ]);
    const dayMap = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        const map = new Map();
        todos.forEach((todo)=>{
            if (!todo.dueDate) return;
            const key = ymd(new Date(todo.dueDate));
            const current = map.get(key) ?? [];
            current.push(todo);
            map.set(key, current);
        });
        return map;
    }, [
        todos
    ]);
    const selectedTodos = selectedDay ? dayMap.get(selectedDay) ?? [] : [];
    const todayKey = ymd(new Date());
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "shell stack",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "hero",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                children: "Calendar View"
                            }, void 0, false, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 68,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: "Monthly scheduling with due-date mapping."
                            }, void 0, false, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 69,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 67,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        className: "chip",
                        href: "/",
                        children: "Back to Todos"
                    }, void 0, false, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 71,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/calendar/page.tsx",
                lineNumber: 66,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "card stack",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "row space-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "row",
                                style: {
                                    width: 'fit-content'
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "btn-alt",
                                        style: {
                                            width: 'auto'
                                        },
                                        onClick: ()=>setBaseDate((current)=>new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1, 1))),
                                        children: "Prev"
                                    }, void 0, false, {
                                        fileName: "[project]/app/calendar/page.tsx",
                                        lineNumber: 77,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "btn-alt",
                                        style: {
                                            width: 'auto'
                                        },
                                        onClick: ()=>setBaseDate((current)=>new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 1))),
                                        children: "Next"
                                    }, void 0, false, {
                                        fileName: "[project]/app/calendar/page.tsx",
                                        lineNumber: 84,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "btn",
                                        style: {
                                            width: 'auto'
                                        },
                                        onClick: ()=>{
                                            const nowDate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$timezone$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSingaporeNow"])();
                                            setBaseDate(new Date(Date.UTC(nowDate.getFullYear(), nowDate.getMonth(), 1)));
                                        },
                                        children: "Today"
                                    }, void 0, false, {
                                        fileName: "[project]/app/calendar/page.tsx",
                                        lineNumber: 91,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 76,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: formatMonthLabel(baseDate)
                            }, void 0, false, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 102,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 75,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "calendar-grid",
                        style: {
                            fontWeight: 700,
                            color: 'var(--muted)'
                        },
                        children: [
                            'Sun',
                            'Mon',
                            'Tue',
                            'Wed',
                            'Thu',
                            'Fri',
                            'Sat'
                        ].map((day)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: day
                            }, day, false, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 107,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 105,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "calendar-grid",
                        children: days.map((day)=>{
                            const key = ymd(day);
                            const inMonth = day.getUTCMonth() === baseDate.getUTCMonth();
                            const items = dayMap.get(key) ?? [];
                            const holiday = holidays.find((entry)=>entry.date === key);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: `day ${key === todayKey ? 'today' : ''}`,
                                style: {
                                    opacity: inMonth ? 1 : 0.42,
                                    textAlign: 'left'
                                },
                                onClick: ()=>setSelectedDay(key),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "num",
                                        children: day.getUTCDate()
                                    }, void 0, false, {
                                        fileName: "[project]/app/calendar/page.tsx",
                                        lineNumber: 124,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "chips",
                                        style: {
                                            marginTop: 6
                                        },
                                        children: [
                                            holiday ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "chip",
                                                style: {
                                                    borderColor: '#b45309'
                                                },
                                                children: holiday.name
                                            }, void 0, false, {
                                                fileName: "[project]/app/calendar/page.tsx",
                                                lineNumber: 126,
                                                columnNumber: 30
                                            }, this) : null,
                                            items.slice(0, 3).map((todo)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "chip",
                                                    children: todo.title
                                                }, todo.id, false, {
                                                    fileName: "[project]/app/calendar/page.tsx",
                                                    lineNumber: 128,
                                                    columnNumber: 21
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/calendar/page.tsx",
                                        lineNumber: 125,
                                        columnNumber: 17
                                    }, this),
                                    items.length > 3 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "meta",
                                        children: [
                                            "+",
                                            items.length - 3,
                                            " more"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/calendar/page.tsx",
                                        lineNumber: 131,
                                        columnNumber: 37
                                    }, this) : null
                                ]
                            }, key, true, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 118,
                                columnNumber: 15
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 111,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/calendar/page.tsx",
                lineNumber: 74,
                columnNumber: 7
            }, this),
            selectedDay ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "card stack",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "row space-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                style: {
                                    margin: 0
                                },
                                children: [
                                    "Todos on ",
                                    selectedDay
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 141,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "btn-alt",
                                style: {
                                    width: 'auto'
                                },
                                onClick: ()=>setSelectedDay(null),
                                children: "Close"
                            }, void 0, false, {
                                fileName: "[project]/app/calendar/page.tsx",
                                lineNumber: 142,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 140,
                        columnNumber: 11
                    }, this),
                    selectedTodos.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        style: {
                            margin: 0
                        },
                        children: "No todos due on this day."
                    }, void 0, false, {
                        fileName: "[project]/app/calendar/page.tsx",
                        lineNumber: 145,
                        columnNumber: 41
                    }, this) : null,
                    selectedTodos.map((todo)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                            className: "todo-item",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: todo.title
                                }, void 0, false, {
                                    fileName: "[project]/app/calendar/page.tsx",
                                    lineNumber: 148,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "meta",
                                    style: {
                                        marginBottom: 0
                                    },
                                    children: [
                                        "Due: ",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$timezone$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatSingaporeDate"])(todo.dueDate)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/calendar/page.tsx",
                                    lineNumber: 149,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, todo.id, true, {
                            fileName: "[project]/app/calendar/page.tsx",
                            lineNumber: 147,
                            columnNumber: 13
                        }, this))
                ]
            }, void 0, true, {
                fileName: "[project]/app/calendar/page.tsx",
                lineNumber: 139,
                columnNumber: 9
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/app/calendar/page.tsx",
        lineNumber: 65,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__f7dae281._.js.map