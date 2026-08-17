window.__ModuleLoader__.load({
	id: "dsh-plugin-dafeiyu-pet",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");

		//#region styles
		const css = "._pet_row{display:flex;flex-direction:column;gap:8px;padding:16px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}._pet_head{display:flex;align-items:center;justify-content:space-between;gap:12px}._pet_title{color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}._pet_hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}._pet_switch{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);font:inherit;cursor:pointer;border-radius:999px;padding:6px 16px;font-size:13px;line-height:18px;white-space:nowrap;transition:background .15s ease,border-color .15s ease,color .15s ease}._pet_switch:hover{border-color:var(--dsw-alias-border-l1)}._pet_switchOn{border-color:var(--dsw-static-neutral-bluish-400);background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary)}";
		const tagId = "dsh-plugin-dafeiyu-pet/pet-row.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-plugin-dafeiyu-pet";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		const styles = { row: "_pet_row", head: "_pet_head", title: "_pet_title", hint: "_pet_hint", switch: "_pet_switch", on: "_pet_switchOn" };
		//#endregion

		/**
		 * 大肥鱼桌宠开关行：通过 /dafeiyu-pet 路由读写开关状态，
		 * 服务端据此启动/停止桌宠进程。
		 */
		function PetToggleRow({ enabled, busy, onToggle }) {
			return react_jsx_runtime.jsxs("div", {
				className: styles.row,
				children: [
					react_jsx_runtime.jsxs("div", {
						className: styles.head,
						children: [
							react_jsx_runtime.jsxs("div", {
								children: [
									react_jsx_runtime.jsx("div", { className: styles.title, children: "大肥鱼桌宠" }),
									react_jsx_runtime.jsx("div", { className: styles.hint, children: enabled ? "桌宠正在桌面上游荡，点击按钮可隐藏" : "开启后鲸鱼娘会出现在桌面上" })
								]
							}),
							react_jsx_runtime.jsx("button", {
								type: "button",
								className: styles.switch + (enabled ? " " + styles.on : ""),
								"aria-pressed": enabled,
								disabled: busy,
								onClick: () => onToggle(!enabled),
								children: enabled ? "隐藏" : "显示"
							})
						]
					})
				]
			});
		}

		/**
		 * Required services: only the settings-surface slot registry.
		 */
		const inject = ["slots"];

		/**
		 * Client plugin body: register the toggle row into the General
		 * section's item slot, backed by the plugin-owned HTTP route.
		 */
		function apply(ctx) {
			const Row = () => {
				const [enabled, setEnabled] = react.useState(false);
				const [busy, setBusy] = react.useState(false);

				react.useEffect(() => {
					let cancelled = false;
					fetch("/dafeiyu-pet", { cache: "no-store" })
						.then((res) => res.json())
						.then((data) => {
							if (!cancelled) setEnabled(data.enabled === true);
						})
						.catch(() => {});
					return () => {
						cancelled = true;
					};
				}, []);

				const onToggle = (next) => {
					setBusy(true);
					setEnabled(next);
					fetch("/dafeiyu-pet", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({ enabled: next })
					})
						.then((res) => res.json())
						.then((data) => {
							if (data && data.ok === true) setEnabled(data.enabled === true);
							else setEnabled(!next);
						})
						.catch(() => setEnabled(!next))
						.finally(() => setBusy(false));
				};

				return react_jsx_runtime.jsx(PetToggleRow, { enabled, busy, onToggle });
			};

			ctx.slots.inject("settings.general.item", () => ctx.slots.register({
				name: "settings.general.item",
				id: "dafeiyu-pet",
				order: 30,
				inject: () => ({})
			}, Row));
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
