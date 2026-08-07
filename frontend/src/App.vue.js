import { computed, onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { api, restoreSession, setToken } from "./api";
const user = ref(null), loading = ref(false), active = ref("dashboard");
const accounts = ref([]), categories = ref([]), transactions = ref([]), budgets = ref([]);
const summary = reactive({ income: "0", expense: "0", balance_change: "0", transaction_count: 0 });
const loginForm = reactive({ username: "", password: "" }), registerMode = ref(false);
const registerForm = reactive({ username: "", email: "", password: "", full_name: "" });
const accountDialog = ref(false), categoryDialog = ref(false), transactionDialog = ref(false), budgetDialog = ref(false);
const accountForm = reactive({ name: "", type: "bank_card", initial_balance: "0" });
const categoryForm = reactive({ name: "", transaction_type: "expense" });
const transactionForm = reactive({ account_id: undefined, category_id: undefined, type: "expense", amount: "", occurred_at: "", note: "" });
const month = ref(new Date().toISOString().slice(0, 7));
const budgetForm = reactive({ category_id: undefined, amount: "" });
const adminUsers = ref([]), adminSummary = reactive({ users: 0, active_users: 0, disabled_users: 0, accounts: 0, transactions: 0, budgets: 0 });
const expenseCategories = computed(() => categories.value.filter(x => x.transaction_type === "expense"));
const visibleCategories = computed(() => categories.value.filter(x => x.transaction_type === transactionForm.type));
const money = (v) => Number(v).toLocaleString("zh-CN", { style: "currency", currency: "CNY" });
const monthRange = () => { const start = `${month.value}-01T00:00:00Z`; const d = new Date(start); d.setUTCMonth(d.getUTCMonth() + 1); return { start, end: d.toISOString() }; };
async function authenticate() { loading.value = true; try {
    if (registerMode.value) {
        await api.post("/auth/register", registerForm);
        loginForm.username = registerForm.username;
        loginForm.password = registerForm.password;
    }
    const r = await api.post("/auth/login", loginForm);
    setToken(r.data.access_token);
    user.value = r.data.user;
    await loadAll();
    if (user.value?.role === "admin")
        await loadAdmin();
    ElMessage.success("登录成功");
}
catch (e) {
    ElMessage.error(e.response?.data?.message || "操作失败");
}
finally {
    loading.value = false;
} }
async function logout() { await api.post("/auth/logout"); setToken(""); user.value = null; }
async function loadAll() { const range = monthRange(); const [a, c, t, b, s] = await Promise.all([api.get("/accounts"), api.get("/categories"), api.get("/transactions", { params: { page_size: 100 } }), api.get("/budgets", { params: { month: month.value } }), api.get("/statistics/summary", { params: { start_at: range.start, end_at: range.end } })]); accounts.value = a.data; categories.value = c.data; transactions.value = t.data.items; budgets.value = b.data; Object.assign(summary, s.data); }
async function loadAdmin() { const [u, s] = await Promise.all([api.get("/admin/users"), api.get("/admin/summary")]); adminUsers.value = u.data; Object.assign(adminSummary, s.data); }
async function changeUserStatus(row) { const status = row.status === "active" ? "disabled" : "active"; await api.patch(`/admin/users/${row.id}/status`, { status }); await loadAdmin(); ElMessage.success("用户状态已更新"); }
async function addAccount() { await api.post("/accounts", accountForm); accountDialog.value = false; await loadAll(); ElMessage.success("账户已创建"); }
async function addCategory() { await api.post("/categories", categoryForm); categoryDialog.value = false; await loadAll(); ElMessage.success("分类已创建"); }
async function addTransaction() { await api.post("/transactions", { ...transactionForm, occurred_at: new Date(transactionForm.occurred_at).toISOString() }); transactionDialog.value = false; await loadAll(); ElMessage.success("账目已记录"); }
async function removeTransaction(row) { await ElMessageBox.confirm("删除后会自动反向调整账户余额，是否继续？", "确认删除"); await api.delete(`/transactions/${row.id}`, { params: { version: row.version } }); await loadAll(); ElMessage.success("账目已删除"); }
async function addBudget() { await api.post("/budgets", { ...budgetForm, month: month.value }); budgetDialog.value = false; await loadAll(); ElMessage.success("预算已创建"); }
onMounted(async () => { user.value = await restoreSession(); if (user.value) {
    await loadAll();
    if (user.value.role === "admin")
        await loadAdmin();
} });
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
if (!__VLS_ctx.user) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "login-page" },
    });
    const __VLS_0 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
        ...{ class: "login-card" },
    }));
    const __VLS_2 = __VLS_1({
        ...{ class: "login-card" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_3.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h2, __VLS_intrinsicElements.h2)({
        ...{ class: "login-title" },
    });
    if (!__VLS_ctx.registerMode) {
        const __VLS_4 = {}.ElForm;
        /** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
        // @ts-ignore
        const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
            ...{ 'onSubmit': {} },
            labelPosition: "top",
        }));
        const __VLS_6 = __VLS_5({
            ...{ 'onSubmit': {} },
            labelPosition: "top",
        }, ...__VLS_functionalComponentArgsRest(__VLS_5));
        let __VLS_8;
        let __VLS_9;
        let __VLS_10;
        const __VLS_11 = {
            onSubmit: (__VLS_ctx.authenticate)
        };
        __VLS_7.slots.default;
        const __VLS_12 = {}.ElFormItem;
        /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
        // @ts-ignore
        const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
            label: "用户名或邮箱",
        }));
        const __VLS_14 = __VLS_13({
            label: "用户名或邮箱",
        }, ...__VLS_functionalComponentArgsRest(__VLS_13));
        __VLS_15.slots.default;
        const __VLS_16 = {}.ElInput;
        /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
            modelValue: (__VLS_ctx.loginForm.username),
        }));
        const __VLS_18 = __VLS_17({
            modelValue: (__VLS_ctx.loginForm.username),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
        var __VLS_15;
        const __VLS_20 = {}.ElFormItem;
        /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
        // @ts-ignore
        const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
            label: "密码",
        }));
        const __VLS_22 = __VLS_21({
            label: "密码",
        }, ...__VLS_functionalComponentArgsRest(__VLS_21));
        __VLS_23.slots.default;
        const __VLS_24 = {}.ElInput;
        /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
            modelValue: (__VLS_ctx.loginForm.password),
            type: "password",
            showPassword: true,
        }));
        const __VLS_26 = __VLS_25({
            modelValue: (__VLS_ctx.loginForm.password),
            type: "password",
            showPassword: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        var __VLS_23;
        const __VLS_28 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
            type: "primary",
            nativeType: "submit",
            loading: (__VLS_ctx.loading),
            ...{ style: {} },
        }));
        const __VLS_30 = __VLS_29({
            type: "primary",
            nativeType: "submit",
            loading: (__VLS_ctx.loading),
            ...{ style: {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_29));
        __VLS_31.slots.default;
        var __VLS_31;
        const __VLS_32 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
            ...{ 'onClick': {} },
            link: true,
            ...{ style: {} },
        }));
        const __VLS_34 = __VLS_33({
            ...{ 'onClick': {} },
            link: true,
            ...{ style: {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_33));
        let __VLS_36;
        let __VLS_37;
        let __VLS_38;
        const __VLS_39 = {
            onClick: (...[$event]) => {
                if (!(!__VLS_ctx.user))
                    return;
                if (!(!__VLS_ctx.registerMode))
                    return;
                __VLS_ctx.registerMode = true;
            }
        };
        __VLS_35.slots.default;
        var __VLS_35;
        var __VLS_7;
    }
    else {
        const __VLS_40 = {}.ElForm;
        /** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
        // @ts-ignore
        const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
            ...{ 'onSubmit': {} },
            labelPosition: "top",
        }));
        const __VLS_42 = __VLS_41({
            ...{ 'onSubmit': {} },
            labelPosition: "top",
        }, ...__VLS_functionalComponentArgsRest(__VLS_41));
        let __VLS_44;
        let __VLS_45;
        let __VLS_46;
        const __VLS_47 = {
            onSubmit: (__VLS_ctx.authenticate)
        };
        __VLS_43.slots.default;
        const __VLS_48 = {}.ElFormItem;
        /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
        // @ts-ignore
        const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
            label: "用户名",
        }));
        const __VLS_50 = __VLS_49({
            label: "用户名",
        }, ...__VLS_functionalComponentArgsRest(__VLS_49));
        __VLS_51.slots.default;
        const __VLS_52 = {}.ElInput;
        /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
        // @ts-ignore
        const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
            modelValue: (__VLS_ctx.registerForm.username),
        }));
        const __VLS_54 = __VLS_53({
            modelValue: (__VLS_ctx.registerForm.username),
        }, ...__VLS_functionalComponentArgsRest(__VLS_53));
        var __VLS_51;
        const __VLS_56 = {}.ElFormItem;
        /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
        // @ts-ignore
        const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
            label: "邮箱",
        }));
        const __VLS_58 = __VLS_57({
            label: "邮箱",
        }, ...__VLS_functionalComponentArgsRest(__VLS_57));
        __VLS_59.slots.default;
        const __VLS_60 = {}.ElInput;
        /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
        // @ts-ignore
        const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
            modelValue: (__VLS_ctx.registerForm.email),
        }));
        const __VLS_62 = __VLS_61({
            modelValue: (__VLS_ctx.registerForm.email),
        }, ...__VLS_functionalComponentArgsRest(__VLS_61));
        var __VLS_59;
        const __VLS_64 = {}.ElFormItem;
        /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
        // @ts-ignore
        const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({
            label: "姓名",
        }));
        const __VLS_66 = __VLS_65({
            label: "姓名",
        }, ...__VLS_functionalComponentArgsRest(__VLS_65));
        __VLS_67.slots.default;
        const __VLS_68 = {}.ElInput;
        /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
        // @ts-ignore
        const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
            modelValue: (__VLS_ctx.registerForm.full_name),
        }));
        const __VLS_70 = __VLS_69({
            modelValue: (__VLS_ctx.registerForm.full_name),
        }, ...__VLS_functionalComponentArgsRest(__VLS_69));
        var __VLS_67;
        const __VLS_72 = {}.ElFormItem;
        /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
        // @ts-ignore
        const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
            label: "密码",
        }));
        const __VLS_74 = __VLS_73({
            label: "密码",
        }, ...__VLS_functionalComponentArgsRest(__VLS_73));
        __VLS_75.slots.default;
        const __VLS_76 = {}.ElInput;
        /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
        // @ts-ignore
        const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
            modelValue: (__VLS_ctx.registerForm.password),
            type: "password",
            showPassword: true,
        }));
        const __VLS_78 = __VLS_77({
            modelValue: (__VLS_ctx.registerForm.password),
            type: "password",
            showPassword: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_77));
        var __VLS_75;
        const __VLS_80 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
            type: "primary",
            nativeType: "submit",
            loading: (__VLS_ctx.loading),
            ...{ style: {} },
        }));
        const __VLS_82 = __VLS_81({
            type: "primary",
            nativeType: "submit",
            loading: (__VLS_ctx.loading),
            ...{ style: {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_81));
        __VLS_83.slots.default;
        var __VLS_83;
        const __VLS_84 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
            ...{ 'onClick': {} },
            link: true,
            ...{ style: {} },
        }));
        const __VLS_86 = __VLS_85({
            ...{ 'onClick': {} },
            link: true,
            ...{ style: {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_85));
        let __VLS_88;
        let __VLS_89;
        let __VLS_90;
        const __VLS_91 = {
            onClick: (...[$event]) => {
                if (!(!__VLS_ctx.user))
                    return;
                if (!!(!__VLS_ctx.registerMode))
                    return;
                __VLS_ctx.registerMode = false;
            }
        };
        __VLS_87.slots.default;
        var __VLS_87;
        var __VLS_43;
    }
    var __VLS_3;
}
else {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "shell" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.header, __VLS_intrinsicElements.header)({
        ...{ class: "header" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "brand" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    (__VLS_ctx.user.full_name);
    (__VLS_ctx.user.role);
    const __VLS_92 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
        ...{ 'onClick': {} },
        size: "small",
    }));
    const __VLS_94 = __VLS_93({
        ...{ 'onClick': {} },
        size: "small",
    }, ...__VLS_functionalComponentArgsRest(__VLS_93));
    let __VLS_96;
    let __VLS_97;
    let __VLS_98;
    const __VLS_99 = {
        onClick: (__VLS_ctx.logout)
    };
    __VLS_95.slots.default;
    var __VLS_95;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.main, __VLS_intrinsicElements.main)({
        ...{ class: "main" },
    });
    const __VLS_100 = {}.ElTabs;
    /** @type {[typeof __VLS_components.ElTabs, typeof __VLS_components.elTabs, typeof __VLS_components.ElTabs, typeof __VLS_components.elTabs, ]} */ ;
    // @ts-ignore
    const __VLS_101 = __VLS_asFunctionalComponent(__VLS_100, new __VLS_100({
        modelValue: (__VLS_ctx.active),
    }));
    const __VLS_102 = __VLS_101({
        modelValue: (__VLS_ctx.active),
    }, ...__VLS_functionalComponentArgsRest(__VLS_101));
    __VLS_103.slots.default;
    const __VLS_104 = {}.ElTabPane;
    /** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
    // @ts-ignore
    const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
        label: "财务概览",
        name: "dashboard",
    }));
    const __VLS_106 = __VLS_105({
        label: "财务概览",
        name: "dashboard",
    }, ...__VLS_functionalComponentArgsRest(__VLS_105));
    __VLS_107.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-grid" },
    });
    const __VLS_108 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_109 = __VLS_asFunctionalComponent(__VLS_108, new __VLS_108({
        ...{ class: "metric" },
    }));
    const __VLS_110 = __VLS_109({
        ...{ class: "metric" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_109));
    __VLS_111.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-label" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-value positive" },
    });
    (__VLS_ctx.money(__VLS_ctx.summary.income));
    var __VLS_111;
    const __VLS_112 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_113 = __VLS_asFunctionalComponent(__VLS_112, new __VLS_112({
        ...{ class: "metric" },
    }));
    const __VLS_114 = __VLS_113({
        ...{ class: "metric" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_113));
    __VLS_115.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-label" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-value negative" },
    });
    (__VLS_ctx.money(__VLS_ctx.summary.expense));
    var __VLS_115;
    const __VLS_116 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_117 = __VLS_asFunctionalComponent(__VLS_116, new __VLS_116({
        ...{ class: "metric" },
    }));
    const __VLS_118 = __VLS_117({
        ...{ class: "metric" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_117));
    __VLS_119.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-label" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "metric-value" },
    });
    (__VLS_ctx.money(__VLS_ctx.summary.balance_change));
    var __VLS_119;
    const __VLS_120 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_121 = __VLS_asFunctionalComponent(__VLS_120, new __VLS_120({
        ...{ class: "panel" },
    }));
    const __VLS_122 = __VLS_121({
        ...{ class: "panel" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_121));
    __VLS_123.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "toolbar" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({});
    const __VLS_124 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_125 = __VLS_asFunctionalComponent(__VLS_124, new __VLS_124({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_126 = __VLS_125({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_125));
    let __VLS_128;
    let __VLS_129;
    let __VLS_130;
    const __VLS_131 = {
        onClick: (...[$event]) => {
            if (!!(!__VLS_ctx.user))
                return;
            __VLS_ctx.accountDialog = true;
        }
    };
    __VLS_127.slots.default;
    var __VLS_127;
    const __VLS_132 = {}.ElTable;
    /** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
    // @ts-ignore
    const __VLS_133 = __VLS_asFunctionalComponent(__VLS_132, new __VLS_132({
        data: (__VLS_ctx.accounts),
    }));
    const __VLS_134 = __VLS_133({
        data: (__VLS_ctx.accounts),
    }, ...__VLS_functionalComponentArgsRest(__VLS_133));
    __VLS_135.slots.default;
    const __VLS_136 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_137 = __VLS_asFunctionalComponent(__VLS_136, new __VLS_136({
        prop: "name",
        label: "名称",
    }));
    const __VLS_138 = __VLS_137({
        prop: "name",
        label: "名称",
    }, ...__VLS_functionalComponentArgsRest(__VLS_137));
    const __VLS_140 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_141 = __VLS_asFunctionalComponent(__VLS_140, new __VLS_140({
        prop: "type",
        label: "类型",
    }));
    const __VLS_142 = __VLS_141({
        prop: "type",
        label: "类型",
    }, ...__VLS_functionalComponentArgsRest(__VLS_141));
    const __VLS_144 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_145 = __VLS_asFunctionalComponent(__VLS_144, new __VLS_144({
        label: "余额",
    }));
    const __VLS_146 = __VLS_145({
        label: "余额",
    }, ...__VLS_functionalComponentArgsRest(__VLS_145));
    __VLS_147.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_147.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        (__VLS_ctx.money(s.row.current_balance));
    }
    var __VLS_147;
    const __VLS_148 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_149 = __VLS_asFunctionalComponent(__VLS_148, new __VLS_148({
        prop: "status",
        label: "状态",
    }));
    const __VLS_150 = __VLS_149({
        prop: "status",
        label: "状态",
    }, ...__VLS_functionalComponentArgsRest(__VLS_149));
    var __VLS_135;
    var __VLS_123;
    var __VLS_107;
    const __VLS_152 = {}.ElTabPane;
    /** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
    // @ts-ignore
    const __VLS_153 = __VLS_asFunctionalComponent(__VLS_152, new __VLS_152({
        label: "收支记录",
        name: "transactions",
    }));
    const __VLS_154 = __VLS_153({
        label: "收支记录",
        name: "transactions",
    }, ...__VLS_functionalComponentArgsRest(__VLS_153));
    __VLS_155.slots.default;
    const __VLS_156 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_157 = __VLS_asFunctionalComponent(__VLS_156, new __VLS_156({
        ...{ class: "panel" },
    }));
    const __VLS_158 = __VLS_157({
        ...{ class: "panel" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_157));
    __VLS_159.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "toolbar" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({});
    const __VLS_160 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_161 = __VLS_asFunctionalComponent(__VLS_160, new __VLS_160({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_162 = __VLS_161({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_161));
    let __VLS_164;
    let __VLS_165;
    let __VLS_166;
    const __VLS_167 = {
        onClick: (...[$event]) => {
            if (!!(!__VLS_ctx.user))
                return;
            __VLS_ctx.transactionDialog = true;
        }
    };
    __VLS_163.slots.default;
    var __VLS_163;
    const __VLS_168 = {}.ElTable;
    /** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
    // @ts-ignore
    const __VLS_169 = __VLS_asFunctionalComponent(__VLS_168, new __VLS_168({
        data: (__VLS_ctx.transactions),
    }));
    const __VLS_170 = __VLS_169({
        data: (__VLS_ctx.transactions),
    }, ...__VLS_functionalComponentArgsRest(__VLS_169));
    __VLS_171.slots.default;
    const __VLS_172 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_173 = __VLS_asFunctionalComponent(__VLS_172, new __VLS_172({
        prop: "occurred_at",
        label: "时间",
        width: "210",
    }));
    const __VLS_174 = __VLS_173({
        prop: "occurred_at",
        label: "时间",
        width: "210",
    }, ...__VLS_functionalComponentArgsRest(__VLS_173));
    const __VLS_176 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_177 = __VLS_asFunctionalComponent(__VLS_176, new __VLS_176({
        prop: "type",
        label: "类型",
    }));
    const __VLS_178 = __VLS_177({
        prop: "type",
        label: "类型",
    }, ...__VLS_functionalComponentArgsRest(__VLS_177));
    const __VLS_180 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_181 = __VLS_asFunctionalComponent(__VLS_180, new __VLS_180({
        label: "金额",
    }));
    const __VLS_182 = __VLS_181({
        label: "金额",
    }, ...__VLS_functionalComponentArgsRest(__VLS_181));
    __VLS_183.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_183.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: (s.row.type === 'income' ? 'positive' : 'negative') },
        });
        (__VLS_ctx.money(s.row.amount));
    }
    var __VLS_183;
    const __VLS_184 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_185 = __VLS_asFunctionalComponent(__VLS_184, new __VLS_184({
        prop: "note",
        label: "备注",
    }));
    const __VLS_186 = __VLS_185({
        prop: "note",
        label: "备注",
    }, ...__VLS_functionalComponentArgsRest(__VLS_185));
    const __VLS_188 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_189 = __VLS_asFunctionalComponent(__VLS_188, new __VLS_188({
        label: "操作",
    }));
    const __VLS_190 = __VLS_189({
        label: "操作",
    }, ...__VLS_functionalComponentArgsRest(__VLS_189));
    __VLS_191.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_191.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        const __VLS_192 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_193 = __VLS_asFunctionalComponent(__VLS_192, new __VLS_192({
            ...{ 'onClick': {} },
            link: true,
            type: "danger",
        }));
        const __VLS_194 = __VLS_193({
            ...{ 'onClick': {} },
            link: true,
            type: "danger",
        }, ...__VLS_functionalComponentArgsRest(__VLS_193));
        let __VLS_196;
        let __VLS_197;
        let __VLS_198;
        const __VLS_199 = {
            onClick: (...[$event]) => {
                if (!!(!__VLS_ctx.user))
                    return;
                __VLS_ctx.removeTransaction(s.row);
            }
        };
        __VLS_195.slots.default;
        var __VLS_195;
    }
    var __VLS_191;
    var __VLS_171;
    var __VLS_159;
    var __VLS_155;
    const __VLS_200 = {}.ElTabPane;
    /** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
    // @ts-ignore
    const __VLS_201 = __VLS_asFunctionalComponent(__VLS_200, new __VLS_200({
        label: "分类",
        name: "categories",
    }));
    const __VLS_202 = __VLS_201({
        label: "分类",
        name: "categories",
    }, ...__VLS_functionalComponentArgsRest(__VLS_201));
    __VLS_203.slots.default;
    const __VLS_204 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_205 = __VLS_asFunctionalComponent(__VLS_204, new __VLS_204({
        ...{ class: "panel" },
    }));
    const __VLS_206 = __VLS_205({
        ...{ class: "panel" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_205));
    __VLS_207.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "toolbar" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({});
    const __VLS_208 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_209 = __VLS_asFunctionalComponent(__VLS_208, new __VLS_208({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_210 = __VLS_209({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_209));
    let __VLS_212;
    let __VLS_213;
    let __VLS_214;
    const __VLS_215 = {
        onClick: (...[$event]) => {
            if (!!(!__VLS_ctx.user))
                return;
            __VLS_ctx.categoryDialog = true;
        }
    };
    __VLS_211.slots.default;
    var __VLS_211;
    const __VLS_216 = {}.ElTable;
    /** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
    // @ts-ignore
    const __VLS_217 = __VLS_asFunctionalComponent(__VLS_216, new __VLS_216({
        data: (__VLS_ctx.categories),
    }));
    const __VLS_218 = __VLS_217({
        data: (__VLS_ctx.categories),
    }, ...__VLS_functionalComponentArgsRest(__VLS_217));
    __VLS_219.slots.default;
    const __VLS_220 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_221 = __VLS_asFunctionalComponent(__VLS_220, new __VLS_220({
        prop: "name",
        label: "名称",
    }));
    const __VLS_222 = __VLS_221({
        prop: "name",
        label: "名称",
    }, ...__VLS_functionalComponentArgsRest(__VLS_221));
    const __VLS_224 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_225 = __VLS_asFunctionalComponent(__VLS_224, new __VLS_224({
        prop: "transaction_type",
        label: "类型",
    }));
    const __VLS_226 = __VLS_225({
        prop: "transaction_type",
        label: "类型",
    }, ...__VLS_functionalComponentArgsRest(__VLS_225));
    const __VLS_228 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_229 = __VLS_asFunctionalComponent(__VLS_228, new __VLS_228({
        label: "来源",
    }));
    const __VLS_230 = __VLS_229({
        label: "来源",
    }, ...__VLS_functionalComponentArgsRest(__VLS_229));
    __VLS_231.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_231.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        (s.row.is_system ? '系统' : '自定义');
    }
    var __VLS_231;
    var __VLS_219;
    var __VLS_207;
    var __VLS_203;
    const __VLS_232 = {}.ElTabPane;
    /** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
    // @ts-ignore
    const __VLS_233 = __VLS_asFunctionalComponent(__VLS_232, new __VLS_232({
        label: "预算",
        name: "budgets",
    }));
    const __VLS_234 = __VLS_233({
        label: "预算",
        name: "budgets",
    }, ...__VLS_functionalComponentArgsRest(__VLS_233));
    __VLS_235.slots.default;
    const __VLS_236 = {}.ElCard;
    /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
    // @ts-ignore
    const __VLS_237 = __VLS_asFunctionalComponent(__VLS_236, new __VLS_236({
        ...{ class: "panel" },
    }));
    const __VLS_238 = __VLS_237({
        ...{ class: "panel" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_237));
    __VLS_239.slots.default;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "toolbar" },
    });
    const __VLS_240 = {}.ElDatePicker;
    /** @type {[typeof __VLS_components.ElDatePicker, typeof __VLS_components.elDatePicker, ]} */ ;
    // @ts-ignore
    const __VLS_241 = __VLS_asFunctionalComponent(__VLS_240, new __VLS_240({
        ...{ 'onChange': {} },
        modelValue: (__VLS_ctx.month),
        type: "month",
        valueFormat: "YYYY-MM",
    }));
    const __VLS_242 = __VLS_241({
        ...{ 'onChange': {} },
        modelValue: (__VLS_ctx.month),
        type: "month",
        valueFormat: "YYYY-MM",
    }, ...__VLS_functionalComponentArgsRest(__VLS_241));
    let __VLS_244;
    let __VLS_245;
    let __VLS_246;
    const __VLS_247 = {
        onChange: (__VLS_ctx.loadAll)
    };
    var __VLS_243;
    const __VLS_248 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_249 = __VLS_asFunctionalComponent(__VLS_248, new __VLS_248({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_250 = __VLS_249({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_249));
    let __VLS_252;
    let __VLS_253;
    let __VLS_254;
    const __VLS_255 = {
        onClick: (...[$event]) => {
            if (!!(!__VLS_ctx.user))
                return;
            __VLS_ctx.budgetDialog = true;
        }
    };
    __VLS_251.slots.default;
    var __VLS_251;
    const __VLS_256 = {}.ElTable;
    /** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
    // @ts-ignore
    const __VLS_257 = __VLS_asFunctionalComponent(__VLS_256, new __VLS_256({
        data: (__VLS_ctx.budgets),
    }));
    const __VLS_258 = __VLS_257({
        data: (__VLS_ctx.budgets),
    }, ...__VLS_functionalComponentArgsRest(__VLS_257));
    __VLS_259.slots.default;
    const __VLS_260 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_261 = __VLS_asFunctionalComponent(__VLS_260, new __VLS_260({
        prop: "category_name",
        label: "分类",
    }));
    const __VLS_262 = __VLS_261({
        prop: "category_name",
        label: "分类",
    }, ...__VLS_functionalComponentArgsRest(__VLS_261));
    const __VLS_264 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_265 = __VLS_asFunctionalComponent(__VLS_264, new __VLS_264({
        label: "预算",
    }));
    const __VLS_266 = __VLS_265({
        label: "预算",
    }, ...__VLS_functionalComponentArgsRest(__VLS_265));
    __VLS_267.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_267.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        (__VLS_ctx.money(s.row.amount));
    }
    var __VLS_267;
    const __VLS_268 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_269 = __VLS_asFunctionalComponent(__VLS_268, new __VLS_268({
        label: "已使用",
    }));
    const __VLS_270 = __VLS_269({
        label: "已使用",
    }, ...__VLS_functionalComponentArgsRest(__VLS_269));
    __VLS_271.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_271.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        (__VLS_ctx.money(s.row.used_amount));
    }
    var __VLS_271;
    const __VLS_272 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_273 = __VLS_asFunctionalComponent(__VLS_272, new __VLS_272({
        label: "剩余",
    }));
    const __VLS_274 = __VLS_273({
        label: "剩余",
    }, ...__VLS_functionalComponentArgsRest(__VLS_273));
    __VLS_275.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_275.slots;
        const [s] = __VLS_getSlotParams(__VLS_thisSlot);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
            ...{ class: (s.row.status === 'exceeded' ? 'negative' : '') },
        });
        (__VLS_ctx.money(s.row.remaining_amount));
    }
    var __VLS_275;
    const __VLS_276 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_277 = __VLS_asFunctionalComponent(__VLS_276, new __VLS_276({
        prop: "status",
        label: "状态",
    }));
    const __VLS_278 = __VLS_277({
        prop: "status",
        label: "状态",
    }, ...__VLS_functionalComponentArgsRest(__VLS_277));
    var __VLS_259;
    var __VLS_239;
    var __VLS_235;
    if (__VLS_ctx.user.role === 'admin') {
        const __VLS_280 = {}.ElTabPane;
        /** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
        // @ts-ignore
        const __VLS_281 = __VLS_asFunctionalComponent(__VLS_280, new __VLS_280({
            label: "后台管理",
            name: "admin",
        }));
        const __VLS_282 = __VLS_281({
            label: "后台管理",
            name: "admin",
        }, ...__VLS_functionalComponentArgsRest(__VLS_281));
        __VLS_283.slots.default;
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-grid" },
        });
        const __VLS_284 = {}.ElCard;
        /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
        // @ts-ignore
        const __VLS_285 = __VLS_asFunctionalComponent(__VLS_284, new __VLS_284({
            ...{ class: "metric" },
        }));
        const __VLS_286 = __VLS_285({
            ...{ class: "metric" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_285));
        __VLS_287.slots.default;
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-label" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-value" },
        });
        (__VLS_ctx.adminSummary.users);
        var __VLS_287;
        const __VLS_288 = {}.ElCard;
        /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
        // @ts-ignore
        const __VLS_289 = __VLS_asFunctionalComponent(__VLS_288, new __VLS_288({
            ...{ class: "metric" },
        }));
        const __VLS_290 = __VLS_289({
            ...{ class: "metric" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_289));
        __VLS_291.slots.default;
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-label" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-value" },
        });
        (__VLS_ctx.adminSummary.transactions);
        var __VLS_291;
        const __VLS_292 = {}.ElCard;
        /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
        // @ts-ignore
        const __VLS_293 = __VLS_asFunctionalComponent(__VLS_292, new __VLS_292({
            ...{ class: "metric" },
        }));
        const __VLS_294 = __VLS_293({
            ...{ class: "metric" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_293));
        __VLS_295.slots.default;
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-label" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "metric-value" },
        });
        (__VLS_ctx.adminSummary.budgets);
        var __VLS_295;
        const __VLS_296 = {}.ElCard;
        /** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
        // @ts-ignore
        const __VLS_297 = __VLS_asFunctionalComponent(__VLS_296, new __VLS_296({
            ...{ class: "panel" },
        }));
        const __VLS_298 = __VLS_297({
            ...{ class: "panel" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_297));
        __VLS_299.slots.default;
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            ...{ class: "toolbar" },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.h3, __VLS_intrinsicElements.h3)({});
        const __VLS_300 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_301 = __VLS_asFunctionalComponent(__VLS_300, new __VLS_300({
            ...{ 'onClick': {} },
        }));
        const __VLS_302 = __VLS_301({
            ...{ 'onClick': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_301));
        let __VLS_304;
        let __VLS_305;
        let __VLS_306;
        const __VLS_307 = {
            onClick: (__VLS_ctx.loadAdmin)
        };
        __VLS_303.slots.default;
        var __VLS_303;
        const __VLS_308 = {}.ElTable;
        /** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
        // @ts-ignore
        const __VLS_309 = __VLS_asFunctionalComponent(__VLS_308, new __VLS_308({
            data: (__VLS_ctx.adminUsers),
        }));
        const __VLS_310 = __VLS_309({
            data: (__VLS_ctx.adminUsers),
        }, ...__VLS_functionalComponentArgsRest(__VLS_309));
        __VLS_311.slots.default;
        const __VLS_312 = {}.ElTableColumn;
        /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
        // @ts-ignore
        const __VLS_313 = __VLS_asFunctionalComponent(__VLS_312, new __VLS_312({
            prop: "username",
            label: "用户名",
        }));
        const __VLS_314 = __VLS_313({
            prop: "username",
            label: "用户名",
        }, ...__VLS_functionalComponentArgsRest(__VLS_313));
        const __VLS_316 = {}.ElTableColumn;
        /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
        // @ts-ignore
        const __VLS_317 = __VLS_asFunctionalComponent(__VLS_316, new __VLS_316({
            prop: "email",
            label: "邮箱",
        }));
        const __VLS_318 = __VLS_317({
            prop: "email",
            label: "邮箱",
        }, ...__VLS_functionalComponentArgsRest(__VLS_317));
        const __VLS_320 = {}.ElTableColumn;
        /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
        // @ts-ignore
        const __VLS_321 = __VLS_asFunctionalComponent(__VLS_320, new __VLS_320({
            prop: "role",
            label: "角色",
        }));
        const __VLS_322 = __VLS_321({
            prop: "role",
            label: "角色",
        }, ...__VLS_functionalComponentArgsRest(__VLS_321));
        const __VLS_324 = {}.ElTableColumn;
        /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
        // @ts-ignore
        const __VLS_325 = __VLS_asFunctionalComponent(__VLS_324, new __VLS_324({
            prop: "status",
            label: "状态",
        }));
        const __VLS_326 = __VLS_325({
            prop: "status",
            label: "状态",
        }, ...__VLS_functionalComponentArgsRest(__VLS_325));
        const __VLS_328 = {}.ElTableColumn;
        /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
        // @ts-ignore
        const __VLS_329 = __VLS_asFunctionalComponent(__VLS_328, new __VLS_328({
            label: "操作",
        }));
        const __VLS_330 = __VLS_329({
            label: "操作",
        }, ...__VLS_functionalComponentArgsRest(__VLS_329));
        __VLS_331.slots.default;
        {
            const { default: __VLS_thisSlot } = __VLS_331.slots;
            const [s] = __VLS_getSlotParams(__VLS_thisSlot);
            const __VLS_332 = {}.ElButton;
            /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
            // @ts-ignore
            const __VLS_333 = __VLS_asFunctionalComponent(__VLS_332, new __VLS_332({
                ...{ 'onClick': {} },
                link: true,
                type: (s.row.status === 'active' ? 'danger' : 'success'),
                disabled: (s.row.id === __VLS_ctx.user.id),
            }));
            const __VLS_334 = __VLS_333({
                ...{ 'onClick': {} },
                link: true,
                type: (s.row.status === 'active' ? 'danger' : 'success'),
                disabled: (s.row.id === __VLS_ctx.user.id),
            }, ...__VLS_functionalComponentArgsRest(__VLS_333));
            let __VLS_336;
            let __VLS_337;
            let __VLS_338;
            const __VLS_339 = {
                onClick: (...[$event]) => {
                    if (!!(!__VLS_ctx.user))
                        return;
                    if (!(__VLS_ctx.user.role === 'admin'))
                        return;
                    __VLS_ctx.changeUserStatus(s.row);
                }
            };
            __VLS_335.slots.default;
            (s.row.status === 'active' ? '停用' : '启用');
            var __VLS_335;
        }
        var __VLS_331;
        var __VLS_311;
        var __VLS_299;
        var __VLS_283;
    }
    var __VLS_103;
    const __VLS_340 = {}.ElDialog;
    /** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
    // @ts-ignore
    const __VLS_341 = __VLS_asFunctionalComponent(__VLS_340, new __VLS_340({
        modelValue: (__VLS_ctx.accountDialog),
        title: "新增账户",
        width: "420",
    }));
    const __VLS_342 = __VLS_341({
        modelValue: (__VLS_ctx.accountDialog),
        title: "新增账户",
        width: "420",
    }, ...__VLS_functionalComponentArgsRest(__VLS_341));
    __VLS_343.slots.default;
    const __VLS_344 = {}.ElForm;
    /** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
    // @ts-ignore
    const __VLS_345 = __VLS_asFunctionalComponent(__VLS_344, new __VLS_344({
        labelPosition: "top",
    }));
    const __VLS_346 = __VLS_345({
        labelPosition: "top",
    }, ...__VLS_functionalComponentArgsRest(__VLS_345));
    __VLS_347.slots.default;
    const __VLS_348 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_349 = __VLS_asFunctionalComponent(__VLS_348, new __VLS_348({
        label: "名称",
    }));
    const __VLS_350 = __VLS_349({
        label: "名称",
    }, ...__VLS_functionalComponentArgsRest(__VLS_349));
    __VLS_351.slots.default;
    const __VLS_352 = {}.ElInput;
    /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
    // @ts-ignore
    const __VLS_353 = __VLS_asFunctionalComponent(__VLS_352, new __VLS_352({
        modelValue: (__VLS_ctx.accountForm.name),
    }));
    const __VLS_354 = __VLS_353({
        modelValue: (__VLS_ctx.accountForm.name),
    }, ...__VLS_functionalComponentArgsRest(__VLS_353));
    var __VLS_351;
    const __VLS_356 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_357 = __VLS_asFunctionalComponent(__VLS_356, new __VLS_356({
        label: "类型",
    }));
    const __VLS_358 = __VLS_357({
        label: "类型",
    }, ...__VLS_functionalComponentArgsRest(__VLS_357));
    __VLS_359.slots.default;
    const __VLS_360 = {}.ElSelect;
    /** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
    // @ts-ignore
    const __VLS_361 = __VLS_asFunctionalComponent(__VLS_360, new __VLS_360({
        modelValue: (__VLS_ctx.accountForm.type),
    }));
    const __VLS_362 = __VLS_361({
        modelValue: (__VLS_ctx.accountForm.type),
    }, ...__VLS_functionalComponentArgsRest(__VLS_361));
    __VLS_363.slots.default;
    const __VLS_364 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_365 = __VLS_asFunctionalComponent(__VLS_364, new __VLS_364({
        label: "银行卡",
        value: "bank_card",
    }));
    const __VLS_366 = __VLS_365({
        label: "银行卡",
        value: "bank_card",
    }, ...__VLS_functionalComponentArgsRest(__VLS_365));
    const __VLS_368 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_369 = __VLS_asFunctionalComponent(__VLS_368, new __VLS_368({
        label: "现金",
        value: "cash",
    }));
    const __VLS_370 = __VLS_369({
        label: "现金",
        value: "cash",
    }, ...__VLS_functionalComponentArgsRest(__VLS_369));
    const __VLS_372 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_373 = __VLS_asFunctionalComponent(__VLS_372, new __VLS_372({
        label: "电子钱包",
        value: "e_wallet",
    }));
    const __VLS_374 = __VLS_373({
        label: "电子钱包",
        value: "e_wallet",
    }, ...__VLS_functionalComponentArgsRest(__VLS_373));
    var __VLS_363;
    var __VLS_359;
    const __VLS_376 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_377 = __VLS_asFunctionalComponent(__VLS_376, new __VLS_376({
        label: "初始余额",
    }));
    const __VLS_378 = __VLS_377({
        label: "初始余额",
    }, ...__VLS_functionalComponentArgsRest(__VLS_377));
    __VLS_379.slots.default;
    const __VLS_380 = {}.ElInput;
    /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
    // @ts-ignore
    const __VLS_381 = __VLS_asFunctionalComponent(__VLS_380, new __VLS_380({
        modelValue: (__VLS_ctx.accountForm.initial_balance),
    }));
    const __VLS_382 = __VLS_381({
        modelValue: (__VLS_ctx.accountForm.initial_balance),
    }, ...__VLS_functionalComponentArgsRest(__VLS_381));
    var __VLS_379;
    var __VLS_347;
    {
        const { footer: __VLS_thisSlot } = __VLS_343.slots;
        const __VLS_384 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_385 = __VLS_asFunctionalComponent(__VLS_384, new __VLS_384({
            ...{ 'onClick': {} },
        }));
        const __VLS_386 = __VLS_385({
            ...{ 'onClick': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_385));
        let __VLS_388;
        let __VLS_389;
        let __VLS_390;
        const __VLS_391 = {
            onClick: (...[$event]) => {
                if (!!(!__VLS_ctx.user))
                    return;
                __VLS_ctx.accountDialog = false;
            }
        };
        __VLS_387.slots.default;
        var __VLS_387;
        const __VLS_392 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_393 = __VLS_asFunctionalComponent(__VLS_392, new __VLS_392({
            ...{ 'onClick': {} },
            type: "primary",
        }));
        const __VLS_394 = __VLS_393({
            ...{ 'onClick': {} },
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_393));
        let __VLS_396;
        let __VLS_397;
        let __VLS_398;
        const __VLS_399 = {
            onClick: (__VLS_ctx.addAccount)
        };
        __VLS_395.slots.default;
        var __VLS_395;
    }
    var __VLS_343;
    const __VLS_400 = {}.ElDialog;
    /** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
    // @ts-ignore
    const __VLS_401 = __VLS_asFunctionalComponent(__VLS_400, new __VLS_400({
        modelValue: (__VLS_ctx.categoryDialog),
        title: "新增分类",
        width: "420",
    }));
    const __VLS_402 = __VLS_401({
        modelValue: (__VLS_ctx.categoryDialog),
        title: "新增分类",
        width: "420",
    }, ...__VLS_functionalComponentArgsRest(__VLS_401));
    __VLS_403.slots.default;
    const __VLS_404 = {}.ElForm;
    /** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
    // @ts-ignore
    const __VLS_405 = __VLS_asFunctionalComponent(__VLS_404, new __VLS_404({
        labelPosition: "top",
    }));
    const __VLS_406 = __VLS_405({
        labelPosition: "top",
    }, ...__VLS_functionalComponentArgsRest(__VLS_405));
    __VLS_407.slots.default;
    const __VLS_408 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_409 = __VLS_asFunctionalComponent(__VLS_408, new __VLS_408({
        label: "名称",
    }));
    const __VLS_410 = __VLS_409({
        label: "名称",
    }, ...__VLS_functionalComponentArgsRest(__VLS_409));
    __VLS_411.slots.default;
    const __VLS_412 = {}.ElInput;
    /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
    // @ts-ignore
    const __VLS_413 = __VLS_asFunctionalComponent(__VLS_412, new __VLS_412({
        modelValue: (__VLS_ctx.categoryForm.name),
    }));
    const __VLS_414 = __VLS_413({
        modelValue: (__VLS_ctx.categoryForm.name),
    }, ...__VLS_functionalComponentArgsRest(__VLS_413));
    var __VLS_411;
    const __VLS_416 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_417 = __VLS_asFunctionalComponent(__VLS_416, new __VLS_416({
        label: "类型",
    }));
    const __VLS_418 = __VLS_417({
        label: "类型",
    }, ...__VLS_functionalComponentArgsRest(__VLS_417));
    __VLS_419.slots.default;
    const __VLS_420 = {}.ElRadioGroup;
    /** @type {[typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, ]} */ ;
    // @ts-ignore
    const __VLS_421 = __VLS_asFunctionalComponent(__VLS_420, new __VLS_420({
        modelValue: (__VLS_ctx.categoryForm.transaction_type),
    }));
    const __VLS_422 = __VLS_421({
        modelValue: (__VLS_ctx.categoryForm.transaction_type),
    }, ...__VLS_functionalComponentArgsRest(__VLS_421));
    __VLS_423.slots.default;
    const __VLS_424 = {}.ElRadio;
    /** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
    // @ts-ignore
    const __VLS_425 = __VLS_asFunctionalComponent(__VLS_424, new __VLS_424({
        value: "expense",
    }));
    const __VLS_426 = __VLS_425({
        value: "expense",
    }, ...__VLS_functionalComponentArgsRest(__VLS_425));
    __VLS_427.slots.default;
    var __VLS_427;
    const __VLS_428 = {}.ElRadio;
    /** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
    // @ts-ignore
    const __VLS_429 = __VLS_asFunctionalComponent(__VLS_428, new __VLS_428({
        value: "income",
    }));
    const __VLS_430 = __VLS_429({
        value: "income",
    }, ...__VLS_functionalComponentArgsRest(__VLS_429));
    __VLS_431.slots.default;
    var __VLS_431;
    var __VLS_423;
    var __VLS_419;
    var __VLS_407;
    {
        const { footer: __VLS_thisSlot } = __VLS_403.slots;
        const __VLS_432 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_433 = __VLS_asFunctionalComponent(__VLS_432, new __VLS_432({
            ...{ 'onClick': {} },
        }));
        const __VLS_434 = __VLS_433({
            ...{ 'onClick': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_433));
        let __VLS_436;
        let __VLS_437;
        let __VLS_438;
        const __VLS_439 = {
            onClick: (...[$event]) => {
                if (!!(!__VLS_ctx.user))
                    return;
                __VLS_ctx.categoryDialog = false;
            }
        };
        __VLS_435.slots.default;
        var __VLS_435;
        const __VLS_440 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_441 = __VLS_asFunctionalComponent(__VLS_440, new __VLS_440({
            ...{ 'onClick': {} },
            type: "primary",
        }));
        const __VLS_442 = __VLS_441({
            ...{ 'onClick': {} },
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_441));
        let __VLS_444;
        let __VLS_445;
        let __VLS_446;
        const __VLS_447 = {
            onClick: (__VLS_ctx.addCategory)
        };
        __VLS_443.slots.default;
        var __VLS_443;
    }
    var __VLS_403;
    const __VLS_448 = {}.ElDialog;
    /** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
    // @ts-ignore
    const __VLS_449 = __VLS_asFunctionalComponent(__VLS_448, new __VLS_448({
        modelValue: (__VLS_ctx.transactionDialog),
        title: "记录收支",
        width: "480",
    }));
    const __VLS_450 = __VLS_449({
        modelValue: (__VLS_ctx.transactionDialog),
        title: "记录收支",
        width: "480",
    }, ...__VLS_functionalComponentArgsRest(__VLS_449));
    __VLS_451.slots.default;
    const __VLS_452 = {}.ElForm;
    /** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
    // @ts-ignore
    const __VLS_453 = __VLS_asFunctionalComponent(__VLS_452, new __VLS_452({
        labelPosition: "top",
    }));
    const __VLS_454 = __VLS_453({
        labelPosition: "top",
    }, ...__VLS_functionalComponentArgsRest(__VLS_453));
    __VLS_455.slots.default;
    const __VLS_456 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_457 = __VLS_asFunctionalComponent(__VLS_456, new __VLS_456({
        label: "类型",
    }));
    const __VLS_458 = __VLS_457({
        label: "类型",
    }, ...__VLS_functionalComponentArgsRest(__VLS_457));
    __VLS_459.slots.default;
    const __VLS_460 = {}.ElRadioGroup;
    /** @type {[typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, ]} */ ;
    // @ts-ignore
    const __VLS_461 = __VLS_asFunctionalComponent(__VLS_460, new __VLS_460({
        modelValue: (__VLS_ctx.transactionForm.type),
    }));
    const __VLS_462 = __VLS_461({
        modelValue: (__VLS_ctx.transactionForm.type),
    }, ...__VLS_functionalComponentArgsRest(__VLS_461));
    __VLS_463.slots.default;
    const __VLS_464 = {}.ElRadio;
    /** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
    // @ts-ignore
    const __VLS_465 = __VLS_asFunctionalComponent(__VLS_464, new __VLS_464({
        value: "expense",
    }));
    const __VLS_466 = __VLS_465({
        value: "expense",
    }, ...__VLS_functionalComponentArgsRest(__VLS_465));
    __VLS_467.slots.default;
    var __VLS_467;
    const __VLS_468 = {}.ElRadio;
    /** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
    // @ts-ignore
    const __VLS_469 = __VLS_asFunctionalComponent(__VLS_468, new __VLS_468({
        value: "income",
    }));
    const __VLS_470 = __VLS_469({
        value: "income",
    }, ...__VLS_functionalComponentArgsRest(__VLS_469));
    __VLS_471.slots.default;
    var __VLS_471;
    var __VLS_463;
    var __VLS_459;
    const __VLS_472 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_473 = __VLS_asFunctionalComponent(__VLS_472, new __VLS_472({
        label: "账户",
    }));
    const __VLS_474 = __VLS_473({
        label: "账户",
    }, ...__VLS_functionalComponentArgsRest(__VLS_473));
    __VLS_475.slots.default;
    const __VLS_476 = {}.ElSelect;
    /** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
    // @ts-ignore
    const __VLS_477 = __VLS_asFunctionalComponent(__VLS_476, new __VLS_476({
        modelValue: (__VLS_ctx.transactionForm.account_id),
        ...{ style: {} },
    }));
    const __VLS_478 = __VLS_477({
        modelValue: (__VLS_ctx.transactionForm.account_id),
        ...{ style: {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_477));
    __VLS_479.slots.default;
    for (const [a] of __VLS_getVForSourceType((__VLS_ctx.accounts))) {
        const __VLS_480 = {}.ElOption;
        /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
        // @ts-ignore
        const __VLS_481 = __VLS_asFunctionalComponent(__VLS_480, new __VLS_480({
            key: (a.id),
            label: (a.name),
            value: (a.id),
        }));
        const __VLS_482 = __VLS_481({
            key: (a.id),
            label: (a.name),
            value: (a.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_481));
    }
    var __VLS_479;
    var __VLS_475;
    const __VLS_484 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_485 = __VLS_asFunctionalComponent(__VLS_484, new __VLS_484({
        label: "分类",
    }));
    const __VLS_486 = __VLS_485({
        label: "分类",
    }, ...__VLS_functionalComponentArgsRest(__VLS_485));
    __VLS_487.slots.default;
    const __VLS_488 = {}.ElSelect;
    /** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
    // @ts-ignore
    const __VLS_489 = __VLS_asFunctionalComponent(__VLS_488, new __VLS_488({
        modelValue: (__VLS_ctx.transactionForm.category_id),
        ...{ style: {} },
    }));
    const __VLS_490 = __VLS_489({
        modelValue: (__VLS_ctx.transactionForm.category_id),
        ...{ style: {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_489));
    __VLS_491.slots.default;
    for (const [c] of __VLS_getVForSourceType((__VLS_ctx.visibleCategories))) {
        const __VLS_492 = {}.ElOption;
        /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
        // @ts-ignore
        const __VLS_493 = __VLS_asFunctionalComponent(__VLS_492, new __VLS_492({
            key: (c.id),
            label: (c.name),
            value: (c.id),
        }));
        const __VLS_494 = __VLS_493({
            key: (c.id),
            label: (c.name),
            value: (c.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_493));
    }
    var __VLS_491;
    var __VLS_487;
    const __VLS_496 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_497 = __VLS_asFunctionalComponent(__VLS_496, new __VLS_496({
        label: "金额",
    }));
    const __VLS_498 = __VLS_497({
        label: "金额",
    }, ...__VLS_functionalComponentArgsRest(__VLS_497));
    __VLS_499.slots.default;
    const __VLS_500 = {}.ElInput;
    /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
    // @ts-ignore
    const __VLS_501 = __VLS_asFunctionalComponent(__VLS_500, new __VLS_500({
        modelValue: (__VLS_ctx.transactionForm.amount),
    }));
    const __VLS_502 = __VLS_501({
        modelValue: (__VLS_ctx.transactionForm.amount),
    }, ...__VLS_functionalComponentArgsRest(__VLS_501));
    var __VLS_499;
    const __VLS_504 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_505 = __VLS_asFunctionalComponent(__VLS_504, new __VLS_504({
        label: "发生时间",
    }));
    const __VLS_506 = __VLS_505({
        label: "发生时间",
    }, ...__VLS_functionalComponentArgsRest(__VLS_505));
    __VLS_507.slots.default;
    const __VLS_508 = {}.ElDatePicker;
    /** @type {[typeof __VLS_components.ElDatePicker, typeof __VLS_components.elDatePicker, ]} */ ;
    // @ts-ignore
    const __VLS_509 = __VLS_asFunctionalComponent(__VLS_508, new __VLS_508({
        modelValue: (__VLS_ctx.transactionForm.occurred_at),
        type: "datetime",
        ...{ style: {} },
    }));
    const __VLS_510 = __VLS_509({
        modelValue: (__VLS_ctx.transactionForm.occurred_at),
        type: "datetime",
        ...{ style: {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_509));
    var __VLS_507;
    const __VLS_512 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_513 = __VLS_asFunctionalComponent(__VLS_512, new __VLS_512({
        label: "备注",
    }));
    const __VLS_514 = __VLS_513({
        label: "备注",
    }, ...__VLS_functionalComponentArgsRest(__VLS_513));
    __VLS_515.slots.default;
    const __VLS_516 = {}.ElInput;
    /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
    // @ts-ignore
    const __VLS_517 = __VLS_asFunctionalComponent(__VLS_516, new __VLS_516({
        modelValue: (__VLS_ctx.transactionForm.note),
    }));
    const __VLS_518 = __VLS_517({
        modelValue: (__VLS_ctx.transactionForm.note),
    }, ...__VLS_functionalComponentArgsRest(__VLS_517));
    var __VLS_515;
    var __VLS_455;
    {
        const { footer: __VLS_thisSlot } = __VLS_451.slots;
        const __VLS_520 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_521 = __VLS_asFunctionalComponent(__VLS_520, new __VLS_520({
            ...{ 'onClick': {} },
        }));
        const __VLS_522 = __VLS_521({
            ...{ 'onClick': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_521));
        let __VLS_524;
        let __VLS_525;
        let __VLS_526;
        const __VLS_527 = {
            onClick: (...[$event]) => {
                if (!!(!__VLS_ctx.user))
                    return;
                __VLS_ctx.transactionDialog = false;
            }
        };
        __VLS_523.slots.default;
        var __VLS_523;
        const __VLS_528 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_529 = __VLS_asFunctionalComponent(__VLS_528, new __VLS_528({
            ...{ 'onClick': {} },
            type: "primary",
        }));
        const __VLS_530 = __VLS_529({
            ...{ 'onClick': {} },
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_529));
        let __VLS_532;
        let __VLS_533;
        let __VLS_534;
        const __VLS_535 = {
            onClick: (__VLS_ctx.addTransaction)
        };
        __VLS_531.slots.default;
        var __VLS_531;
    }
    var __VLS_451;
    const __VLS_536 = {}.ElDialog;
    /** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
    // @ts-ignore
    const __VLS_537 = __VLS_asFunctionalComponent(__VLS_536, new __VLS_536({
        modelValue: (__VLS_ctx.budgetDialog),
        title: "设置月度预算",
        width: "420",
    }));
    const __VLS_538 = __VLS_537({
        modelValue: (__VLS_ctx.budgetDialog),
        title: "设置月度预算",
        width: "420",
    }, ...__VLS_functionalComponentArgsRest(__VLS_537));
    __VLS_539.slots.default;
    const __VLS_540 = {}.ElForm;
    /** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
    // @ts-ignore
    const __VLS_541 = __VLS_asFunctionalComponent(__VLS_540, new __VLS_540({
        labelPosition: "top",
    }));
    const __VLS_542 = __VLS_541({
        labelPosition: "top",
    }, ...__VLS_functionalComponentArgsRest(__VLS_541));
    __VLS_543.slots.default;
    const __VLS_544 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_545 = __VLS_asFunctionalComponent(__VLS_544, new __VLS_544({
        label: "支出分类",
    }));
    const __VLS_546 = __VLS_545({
        label: "支出分类",
    }, ...__VLS_functionalComponentArgsRest(__VLS_545));
    __VLS_547.slots.default;
    const __VLS_548 = {}.ElSelect;
    /** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
    // @ts-ignore
    const __VLS_549 = __VLS_asFunctionalComponent(__VLS_548, new __VLS_548({
        modelValue: (__VLS_ctx.budgetForm.category_id),
        ...{ style: {} },
    }));
    const __VLS_550 = __VLS_549({
        modelValue: (__VLS_ctx.budgetForm.category_id),
        ...{ style: {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_549));
    __VLS_551.slots.default;
    for (const [c] of __VLS_getVForSourceType((__VLS_ctx.expenseCategories))) {
        const __VLS_552 = {}.ElOption;
        /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
        // @ts-ignore
        const __VLS_553 = __VLS_asFunctionalComponent(__VLS_552, new __VLS_552({
            key: (c.id),
            label: (c.name),
            value: (c.id),
        }));
        const __VLS_554 = __VLS_553({
            key: (c.id),
            label: (c.name),
            value: (c.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_553));
    }
    var __VLS_551;
    var __VLS_547;
    const __VLS_556 = {}.ElFormItem;
    /** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
    // @ts-ignore
    const __VLS_557 = __VLS_asFunctionalComponent(__VLS_556, new __VLS_556({
        label: "预算金额",
    }));
    const __VLS_558 = __VLS_557({
        label: "预算金额",
    }, ...__VLS_functionalComponentArgsRest(__VLS_557));
    __VLS_559.slots.default;
    const __VLS_560 = {}.ElInput;
    /** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
    // @ts-ignore
    const __VLS_561 = __VLS_asFunctionalComponent(__VLS_560, new __VLS_560({
        modelValue: (__VLS_ctx.budgetForm.amount),
    }));
    const __VLS_562 = __VLS_561({
        modelValue: (__VLS_ctx.budgetForm.amount),
    }, ...__VLS_functionalComponentArgsRest(__VLS_561));
    var __VLS_559;
    var __VLS_543;
    {
        const { footer: __VLS_thisSlot } = __VLS_539.slots;
        const __VLS_564 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_565 = __VLS_asFunctionalComponent(__VLS_564, new __VLS_564({
            ...{ 'onClick': {} },
        }));
        const __VLS_566 = __VLS_565({
            ...{ 'onClick': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_565));
        let __VLS_568;
        let __VLS_569;
        let __VLS_570;
        const __VLS_571 = {
            onClick: (...[$event]) => {
                if (!!(!__VLS_ctx.user))
                    return;
                __VLS_ctx.budgetDialog = false;
            }
        };
        __VLS_567.slots.default;
        var __VLS_567;
        const __VLS_572 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_573 = __VLS_asFunctionalComponent(__VLS_572, new __VLS_572({
            ...{ 'onClick': {} },
            type: "primary",
        }));
        const __VLS_574 = __VLS_573({
            ...{ 'onClick': {} },
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_573));
        let __VLS_576;
        let __VLS_577;
        let __VLS_578;
        const __VLS_579 = {
            onClick: (__VLS_ctx.addBudget)
        };
        __VLS_575.slots.default;
        var __VLS_575;
    }
    var __VLS_539;
}
/** @type {__VLS_StyleScopedClasses['login-page']} */ ;
/** @type {__VLS_StyleScopedClasses['login-card']} */ ;
/** @type {__VLS_StyleScopedClasses['login-title']} */ ;
/** @type {__VLS_StyleScopedClasses['shell']} */ ;
/** @type {__VLS_StyleScopedClasses['header']} */ ;
/** @type {__VLS_StyleScopedClasses['brand']} */ ;
/** @type {__VLS_StyleScopedClasses['main']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-value']} */ ;
/** @type {__VLS_StyleScopedClasses['positive']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-value']} */ ;
/** @type {__VLS_StyleScopedClasses['negative']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-value']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-grid']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-value']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-value']} */ ;
/** @type {__VLS_StyleScopedClasses['metric']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-label']} */ ;
/** @type {__VLS_StyleScopedClasses['metric-value']} */ ;
/** @type {__VLS_StyleScopedClasses['panel']} */ ;
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            user: user,
            loading: loading,
            active: active,
            accounts: accounts,
            categories: categories,
            transactions: transactions,
            budgets: budgets,
            summary: summary,
            loginForm: loginForm,
            registerMode: registerMode,
            registerForm: registerForm,
            accountDialog: accountDialog,
            categoryDialog: categoryDialog,
            transactionDialog: transactionDialog,
            budgetDialog: budgetDialog,
            accountForm: accountForm,
            categoryForm: categoryForm,
            transactionForm: transactionForm,
            month: month,
            budgetForm: budgetForm,
            adminUsers: adminUsers,
            adminSummary: adminSummary,
            expenseCategories: expenseCategories,
            visibleCategories: visibleCategories,
            money: money,
            authenticate: authenticate,
            logout: logout,
            loadAll: loadAll,
            loadAdmin: loadAdmin,
            changeUserStatus: changeUserStatus,
            addAccount: addAccount,
            addCategory: addCategory,
            addTransaction: addTransaction,
            removeTransaction: removeTransaction,
            addBudget: addBudget,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
