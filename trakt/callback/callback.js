"use strict";
(() => {
    const query = new URLSearchParams(location.search);
    // 尽早清除浏览器地址/历史中的授权码；不加载统计、图片或第三方脚本。
    history.replaceState(null, "", location.pathname);
    const status = document.getElementById("status");
    const heading = document.getElementById("heading");
    const link = document.getElementById("return");
    const state = query.get("state") || "";
    const isAndfuPrefix = state.startsWith("andfu.");
    const appName = isAndfuPrefix ? "Andfu" : "Winfu";
    if (isAndfuPrefix) {
        document.title = "返回 Andfu";
        if (heading) heading.textContent = "返回 Andfu";
        if (link) link.textContent = "打开 Andfu 完成登录";
    }
    const winfuMatch = /^winfu\.([1-9][0-9]{3,4})\.([A-Za-z0-9_-]{43})$/.exec(state);
    const andfuMatch = /^andfu\.([A-Za-z0-9_-]{43})$/.exec(state);
    const code = query.get("code");
    const error = query.get("error");
    const validState = Boolean(andfuMatch) || Boolean(winfuMatch && +winfuMatch[1] >= 1024 && +winfuMatch[1] <= 65535);
    if (!validState || query.getAll("state").length !== 1
        || query.getAll("code").length > 1 || query.getAll("error").length > 1
        || Boolean(code) === Boolean(error)) {
        status.textContent = `登录信息无效或已过期，请回到 ${appName} 重新点击登录 Trakt。`;
        return;
    }
    // 仅允许固定的桌面本机回环路径或 Android 原生 andfu:// 回调路径，杜绝任意外部跳转。
    const params = new URLSearchParams();
    params.set("state", state);
    if (code) params.set("code", code);
    else params.set("error", error);
    let targetHref;
    if (andfuMatch) {
        targetHref = `andfu://trakt/callback/?${params.toString()}`;
    } else {
        const target = new URL(`http://127.0.0.1:${winfuMatch[1]}/trakt/callback/`);
        target.search = params.toString();
        targetHref = target.href;
    }
    link.href = targetHref;
    link.hidden = false;
    status.textContent = `正在自动返回 ${appName}… 如果浏览器没有自动跳转，请点击下方按钮。`;
    location.replace(targetHref);
})();
