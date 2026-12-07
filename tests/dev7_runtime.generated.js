(() => {
  const CONFIG = {"extensionVersion":"1.1.1-dev.9","cssCategoryHoldDelay":400,"cssCategoryArmDuration":400,"showHints":true};
  const VWB_SHADOW_STYLE = "/* DEV.35 — Inheritance shield against generic styles of the inspected page.\n   Keep specificity low to preserve ALL existing component rules and layouts.\n   `button { text-transform:uppercase }` and other page-wide control styles\n   must not restyle VWB. The UI lives alongside the page DOM in DEV.35;\n   this targeted protection avoids the regressions of a blanket `all:revert`. */\n:where([id^=\"__vwb_\"]):is(button,input,select,textarea,option),\n:where(#__vwb_root) button,\n:where(#__vwb_root) input,\n:where(#__vwb_root) select,\n:where(#__vwb_root) textarea,\n:where(#__vwb_root) option,\n:where([id^=\"__vwb_\"]) button,\n:where([id^=\"__vwb_\"]) input,\n:where([id^=\"__vwb_\"]) select,\n:where([id^=\"__vwb_\"]) textarea,\n:where([id^=\"__vwb_\"]) option {\n  font:inherit;\n  text-transform:none;\n  transition:none;\n  corner-shape:round;\n}\n/* Le modèle de boîte VWB ne dépend pas du reset universel de la page. */\n[id^=\"__vwb_\"], [id^=\"__vwb_\"] *,\n[id^=\"__vwb_\"] *::before, [id^=\"__vwb_\"] *::after {box-sizing:border-box;}\n\n/* Bouton flottant de l'explorateur : ni coins ni curseur hérités du site. */\n#__vwb_children_panel .head button {border-radius:6px;cursor:pointer;}\n/* Conserver des focus visibles même si la page contient `*{outline:0}`. */\n#__vwb_zoom_dock input:focus-visible,\n#__vwb_link_panel input:focus-visible,\n#__vwb_children_panel button:focus-visible {\n  outline:2px solid #6faaff!important;\n  outline-offset:2px!important;\n}\n\n/* Les labels du site ne doivent jamais rendre toutes les lignes CSS grasses. */\n:where(#__vwb_root) label, :where([id^=\"__vwb_\"]) label {font-weight:400;margin-bottom:0;}\n/* Les boîtes du chrome VWB gardent leur propre modèle même si * affecte la page. */\n#__vwb_root{box-sizing:border-box;}\n\n/* Enhanced selector on page-side form elements may override the above.\n   VWB does not use corner-shape, so this safe invariant can be enforced. */\n#__vwb_root input, #__vwb_root select, #__vwb_root textarea,\n[id^=\"__vwb_\"] input, [id^=\"__vwb_\"] select, [id^=\"__vwb_\"] textarea{\n  corner-shape:round!important;\n}\n\n/* DEV: isoler les fonds de l’interface contre les règles universelles du site,\n   notamment * { background-color: red; }. Transparent n'est appliqué que\n   comme valeur de repli, avant les véritables surfaces de VWB. */\n#__vwb_root, #__vwb_root *, #__vwb_root *::before, #__vwb_root *::after,\n[id^=\"__vwb_\"], [id^=\"__vwb_\"] *, [id^=\"__vwb_\"] *::before, [id^=\"__vwb_\"] *::after{\n  background-color:transparent;\n}\n\n#__vwb_root{--vwb-bg:#15171b;--vwb-bg2:#1d2127;--vwb-bg3:#262c34;--vwb-border:#3b424d;--vwb-text:#f5f7fa;--vwb-muted:#aab3bf;--vwb-accent:#5aa2ff;--vwb-good:#4fd18b;--vwb-warn:#ffbf69;--vwb-danger:#ff6868;position:fixed;z-index:2147483647;left:50%;bottom:10px;transform:translateX(-50%);width:min(var(--vwb-panel-width,1480px),calc(100vw - 6px));font:12px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:var(--vwb-text);pointer-events:none}\n#__vwb_root *{box-sizing:border-box;font-family:inherit}\n/* Protect the panel's base foreground even when the site styles html/body/* . */\n#__vwb_root{color:var(--vwb-text)!important}\n/* L'UI VWB ne doit jamais se comporter comme du contenu de page sélectionnable. */\n#__vwb_page_menu,#__vwb_page_menu *,#__vwb_console_panel,#__vwb_console_panel *,#__vwb_root,#__vwb_root *,#__vwb_search_panel,#__vwb_search_panel *,#__vwb_crumb_menu,#__vwb_crumb_menu *,#__vwb_children_panel,#__vwb_children_panel *,#__vwb_confirm,#__vwb_confirm *,#__vwb_external_nav,#__vwb_external_nav *,#__vwb_textbar,#__vwb_textbar *,#__vwb_link_shield,#__vwb_link_panel,#__vwb_link_panel *,#__vwb_smart_menu,#__vwb_smart_menu *,#__vwb_statusbar,#__vwb_statusbar *,#__vwb_tooltip,#__vwb_tooltip *,#__vwb_action_tip,#__vwb_action_tip *,#__vwb_loading_tooltip,#__vwb_loading_tooltip *,#__vwb_history_popup,#__vwb_history_popup *,#__vwb_hover_info,#__vwb_hover_info *,#__vwb_fab,#__vwb_fab *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}\n\n/* DEV.4 — Les règles auteur universelles (* { color: red }) ne doivent\n   jamais recolorer le chrome VWB. :where() garde une spécificité nulle :\n   les couleurs explicites des composants restent prioritaires. */\n:where(#__vwb_root, #__vwb_root *, #__vwb_root *::before, #__vwb_root *::after,\n       #__vwb_zoom_dock, #__vwb_zoom_dock *, #__vwb_url_dock, #__vwb_url_dock *,\n       [id^=\"__vwb_\"]:not(#__vwb_root):not(#__vwb_zoom_dock):not(#__vwb_url_dock),\n       [id^=\"__vwb_\"]:not(#__vwb_root):not(#__vwb_zoom_dock):not(#__vwb_url_dock) *){\n  color:inherit;\n}\n/* Smart Page Zoom V1 : dans documentElement, hors de body zoomé. */\n#__vwb_zoom_dock{position:fixed!important;top:12px;right:10px;z-index:2147483646!important;display:flex;align-items:center;height:42px;width:290px;max-width:calc(100vw - 16px);padding:5px 7px!important;box-sizing:border-box!important;color:#eaf2fc!important;background:rgba(20,25,33,.97)!important;border:1px solid #485a72!important;border-radius:12px!important;box-shadow:0 12px 34px #0008!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font:600 12px/1.25 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif!important;pointer-events:auto!important;transition:width .25s cubic-bezier(.16,.82,.28,1),opacity .2s ease,transform .25s cubic-bezier(.16,.82,.28,1)!important;transform-origin:right center!important}\n#__vwb_zoom_dock *,#__vwb_zoom_dock *::before,#__vwb_zoom_dock *::after{box-sizing:border-box!important;font:inherit!important;-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}#__vwb_zoom_dock{-webkit-user-select:none!important;user-select:none!important}\n#__vwb_zoom_dock button{height:29px;min-width:29px;padding:0 7px;border-radius:7px;border:1px solid #3d4b60;background:#252e3d;color:#eaf2fc;cursor:pointer;white-space:nowrap}\n#__vwb_zoom_dock button:hover{background:#34445c;border-color:#77a9f1}\n#__vwb_zoom_dock button:focus-visible,#__vwb_zoom_dock input:focus-visible{outline:2px solid #6faaff;outline-offset:2px}\n#__vwb_zoom_dock button:disabled{opacity:.4;cursor:not-allowed}\n#__vwb_zoom_dock .vwb-zoom-full{display:flex;align-items:center;gap:5px;width:100%;height:100%;opacity:1;transform:translateX(0);transition:opacity .15s ease,transform .25s ease;overflow:hidden;white-space:nowrap}\n#__vwb_zoom_dock .vwb-zoom-full input[type=range]{min-width:50px;flex:1;width:90px;height:16px;cursor:pointer;accent-color:#70aaff;touch-action:pan-y}\n#__vwb_zoom_dock .vwb-zoom-value{min-width:0!important;padding:0 5px!important;font-variant-numeric:tabular-nums!important;color:#d4e7ff!important;transition:border-color .16s ease,box-shadow .16s ease,background-color .16s ease!important}\n#__vwb_zoom_dock .vwb-zoom-value.reset-armed{border-color:#66aaff!important;background:#263f60!important;box-shadow:0 0 0 2px rgba(92,157,255,.55)!important;color:#fff!important}\n/* DEV.37 — tentative de réinitialisation déjà à 100 % : signal visuel discret,\n   sans changement du texte ni création d'un second tooltip. */\n#__vwb_zoom_dock .vwb-zoom-value{position:relative!important;}\n#__vwb_zoom_dock .vwb-zoom-value.vwb-zoom-reset-denied::after{\n  content:\"\"!important;\n  position:absolute!important;\n  inset:-1px!important;\n  display:block!important;\n  pointer-events:none!important;\n  border:2px solid #fa5364!important;\n  border-radius:inherit!important;\n  background:rgba(246,64,83,.18)!important;\n  box-shadow:0 0 0 2px rgba(247,66,84,.22)!important;\n  opacity:0;\n  animation:vwb-zoom-reset-denied-pulse 600ms linear 1 both!important;\n}\n@keyframes vwb-zoom-reset-denied-pulse{\n  0%{opacity:0}\n  50%{opacity:1}\n  100%{opacity:0}\n}\n#__vwb_zoom_dock .vwb-zoom-compact{position:absolute;right:6px;top:5px;height:30px;min-width:0!important;padding:0 7px!important;display:flex;align-items:center;justify-content:center;gap:3px;opacity:0;pointer-events:none;transform:translateX(-10px) scale(.92);transition:opacity .17s ease,transform .25s ease}\n#__vwb_zoom_dock .vwb-zoom-compact .pct{font-variant-numeric:tabular-nums}\n#__vwb_zoom_dock.compact{width:var(--vwb-zoom-compact-width,70px)}\n#__vwb_zoom_dock.compact .vwb-zoom-full{opacity:0;pointer-events:none;transform:translateX(20px) scale(.87)}\n#__vwb_zoom_dock.compact .vwb-zoom-compact{opacity:1;pointer-events:auto;transform:translateX(0) scale(1)}\n/* The zoom dock always remains available; no visibility toggle. */\n#__vwb_zoom_dock.reattaching,#__vwb_zoom_dock.detaching{transition:top .34s cubic-bezier(.18,.8,.28,1),right .34s cubic-bezier(.18,.8,.28,1),width .25s cubic-bezier(.16,.82,.28,1)!important}\n#__vwb_zoom_dock .vwb-zoom-reset-tip{position:absolute!important;bottom:calc(100% + 8px)!important;right:0!important;white-space:nowrap!important;max-width:min(260px,calc(100vw - 24px))!important;background:#1c2a3c!important;color:#eaf3ff!important;border:1px solid #5889c4!important;border-radius:8px!important;padding:7px 10px!important;box-shadow:0 12px 30px #0008!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateY(5px) scale(.98)!important;transition:opacity .2s ease,transform .2s ease,visibility .2s!important}\n#__vwb_zoom_dock .vwb-zoom-reset-tip.show{opacity:1!important;visibility:visible!important;transform:translateY(0) scale(1)!important}\n@media(prefers-reduced-motion:reduce){#__vwb_zoom_dock,#__vwb_zoom_dock *,#__vwb_zoom_dock *::before{transition:none!important}}\n\n/* Les champs restent éditables sans rendre le chrome de VWB sélectionnable. */\n#__vwb_root input,#__vwb_root textarea,#__vwb_root [contenteditable=\"true\"],#__vwb_search_panel input,#__vwb_link_panel input,#__vwb_link_panel textarea,#__vwb_smart_menu input{-webkit-user-select:text!important;user-select:text!important}\n/* VWB reste visuellement isolé des règles génériques de la page (ex. p { margin: ... }). */\n#__vwb_root p,#__vwb_search_panel p,#__vwb_crumb_menu p,#__vwb_children_panel p,#__vwb_confirm p,#__vwb_external_nav p,#__vwb_textbar p,#__vwb_link_panel p,#__vwb_smart_menu p{margin:0!important}\n#__vwb_shell{position:relative;pointer-events:auto;background:rgb(21 23 27 / var(--vwb-panel-opacity,.96));border:1px solid var(--vwb-border);border-radius:14px;box-shadow:0 18px 60px rgba(0,0,0,.4);overflow:hidden;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}\n\n/* DEV.28 — chaque conteneur défilant VWB garde sa propre molette,\n   sans propager son dépassement à la page HTML. Les autres surfaces sont\n   protégées par le gestionnaire de molette du panneau. */\n#__vwb_drawer, #__vwb_footer, #__vwb_tabs, #__vwb_actions,\n#__vwb_breadcrumbs, #__vwb_search_filters, #__vwb_dom_search_results,\n#__vwb_history_popup .items{overscroll-behavior:contain!important}\n\n/* The grip is an overlay in BOTH states: toggling .collapsed must never\n   change the top toolbar's normal-flow position by switching grip layout. */\n#__vwb_resize_handle{position:absolute;top:0;left:0;right:0;z-index:5;height:7px;display:flex;align-items:center;justify-content:center;cursor:ns-resize;touch-action:none;background:transparent;overflow:hidden}\n#__vwb_resize_handle span{width:46px;height:3px;border-radius:3px;background:color-mix(in srgb,var(--vwb-muted) 45%,transparent);transition:.12s ease}\n#__vwb_resize_handle:hover span,#__vwb_resize_handle.dragging span{width:72px;background:var(--vwb-accent)}\n#__vwb_tooltip{position:fixed;z-index:2147483647;display:none;max-width:min(420px,calc(100vw - 24px));padding:7px 9px;border:1px solid #505966;border-radius:8px;background:#101318;color:#eef2f7;box-shadow:0 8px 30px rgba(0,0,0,.38);font:11px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;pointer-events:none;white-space:normal}\n#__vwb_tooltip.crumb-info{white-space:pre-line;max-width:min(460px,calc(100vw - 24px))}\n#__vwb_tooltip.field-info{white-space:pre-line}\n/* V0.7.8 : bulles VWB personnalisées, réactives, sans délai natif du title. */\n#__vwb_action_tip{position:fixed!important;z-index:2147483647!important;pointer-events:none!important;display:block!important;max-width:min(330px,calc(100vw - 18px))!important;padding:9px 11px!important;border-radius:9px!important;border:1px solid #526d90!important;background:linear-gradient(155deg,rgba(31,43,60,.985),rgba(15,22,33,.985))!important;color:#ebf5ff!important;box-shadow:0 13px 38px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.07)!important;font:500 11px/1.4 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif!important;letter-spacing:normal!important;white-space:normal!important;overflow-wrap:anywhere!important;opacity:0!important;visibility:hidden!important;transform:translateY(5px) scale(.98)!important;transition:opacity .17s ease,transform .17s ease,visibility .17s!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important}\n#__vwb_action_tip.show{opacity:1!important;visibility:visible!important;transform:translateY(0) scale(1)!important}\n/* La bulle de la poignée reprend sa taille naturelle, comme en V0.8.44. */\n@keyframes __vwb_ready_shake{0%,100%{translate:0 0}20%{translate:-2px 0}40%{translate:2px 0}60%{translate:-1.5px 0}80%{translate:1.5px 0}}\n#__vwb_action_tip.show.vwb-gesture-ready{animation:__vwb_ready_shake .42s ease-in-out infinite!important;border-color:#4fd18b!important}\n#__vwb_action_tip.vwb-resize-tip.show.vwb-gesture-ready{border-color:#4fd18b!important}\n@media(prefers-reduced-motion:reduce){#__vwb_action_tip.show.vwb-gesture-ready{animation:none!important}}\n#__vwb_action_tip .key{display:inline-flex!important;margin-left:8px!important;color:#8dbcf5!important;font-size:10px!important}\n/* Liste contextuelle des actions à annuler ou rétablir. */\n#__vwb_history_popup{position:fixed!important;z-index:2147483647!important;display:none!important;flex-direction:column!important;width:min(365px,calc(100vw - 16px))!important;max-height:min(420px,calc(100dvh - 22px))!important;border:1px solid #4a617f!important;border-radius:12px!important;background:rgba(19,26,37,.99)!important;color:#ecf5ff!important;box-shadow:0 22px 65px rgba(0,0,0,.6)!important;font:11px/1.4 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif!important;overflow:hidden!important;pointer-events:auto!important;-webkit-user-select:none!important;user-select:none!important;backdrop-filter:blur(15px)!important}\n#__vwb_history_popup.open{display:flex!important}\n#__vwb_history_popup .head{padding:11px 13px!important;border-bottom:1px solid #334257!important;background:#202c3e!important;display:flex!important;align-items:center!important;gap:8px!important;font-size:12px!important;font-weight:750!important}\n#__vwb_history_popup .head small{margin-left:auto!important;color:#92a9c3!important;font-size:10px!important;font-weight:500!important}\n#__vwb_history_popup .items{padding:5px!important;overflow-y:auto!important;min-height:0!important;scrollbar-width:thin!important;scrollbar-color:#667c98 transparent!important}\n#__vwb_history_popup button{display:flex!important;align-items:center!important;gap:8px!important;width:100%!important;min-height:43px!important;border:1px solid transparent!important;border-radius:8px!important;padding:7px 9px!important;background:transparent!important;color:#f0f5fc!important;text-align:left!important;cursor:pointer!important;font:inherit!important}\n#__vwb_history_popup button:hover{background:#293f59!important;border-color:#42658b!important}\n#__vwb_history_popup button .index{width:22px!important;text-align:center!important;color:#83b6f8!important;font-weight:750!important}\n#__vwb_history_popup button .body{flex:1!important;min-width:0!important}\n#__vwb_history_popup button .name{display:block!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;font-weight:700!important}\n#__vwb_history_popup button .meta{display:block!important;color:#9eafc4!important;font-size:10px!important;margin-top:2px!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}\n#__vwb_history_popup .empty{padding:17px 13px!important;color:#a1b1c6!important;text-align:center!important}\n#__vwb_history_popup .foot{padding:8px 12px!important;border-top:1px solid #2f3b4e!important;color:#96a8bf!important;font-size:10px!important}\n\n#__vwb_hover_info{position:fixed;z-index:2147483647;display:none;max-width:min(330px,calc(100vw - 20px));padding:8px 10px;border:1px solid rgba(105,174,255,.55);border-radius:10px;background:rgba(14,17,22,.94);color:#eef4fb;box-shadow:0 12px 34px rgba(0,0,0,.38);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);pointer-events:none;font:11px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;opacity:0;transform:translateY(3px);transition:opacity .12s ease,transform .12s ease}\n#__vwb_hover_info.show{display:block;opacity:1;transform:translateY(0)}\n#__vwb_hover_info .title{font-weight:760;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:300px}\n#__vwb_hover_info .line{display:flex;align-items:center;gap:7px;margin-top:3px;color:#aeb9c8;white-space:nowrap}\n#__vwb_hover_info .line b{font-weight:650;color:#dce7f5}\n#__vwb_hover_info .badge{display:inline-flex;align-items:center;height:17px;padding:0 6px;border:1px solid rgba(90,162,255,.38);border-radius:999px;background:rgba(90,162,255,.10);color:#bdd8ff;font-size:9px;font-weight:720}\n\n/* V0.7.6 : menus contextuels de page et console locale, isolés du CSS du projet. */\n#__vwb_page_menu,#__vwb_console_panel{position:fixed!important;z-index:2147483647!important;box-sizing:border-box!important;display:none;color:#eaf1f9!important;border:1px solid #48576b!important;border-radius:12px!important;background:rgba(18,22,29,.985)!important;box-shadow:0 18px 58px rgba(0,0,0,.63)!important;font:12px/1.35 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif!important;pointer-events:auto!important;-webkit-user-select:none!important;user-select:none!important;backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px)}\n#__vwb_page_menu *,#__vwb_console_panel *{box-sizing:border-box!important;font-family:inherit!important;letter-spacing:normal!important;text-transform:none!important}\n#__vwb_page_menu.open{display:block!important}\n#__vwb_page_menu{width:min(325px,calc(100vw - 14px))!important;max-height:calc(100dvh - 16px)!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#52657d transparent;padding:5px!important}\n#__vwb_page_menu .vwb-pm-heading{position:sticky;top:-5px;z-index:1;background:#161d28;padding:9px 10px 8px;border-bottom:1px solid #344152;border-radius:8px 8px 4px 4px;margin:0 0 3px;color:#e8f2ff;font-weight:730;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#__vwb_page_menu .vwb-pm-heading small{display:block;color:#90a3b8;font-size:10px;font-weight:500;overflow:hidden;text-overflow:ellipsis;margin-top:3px}\n#__vwb_page_menu .vwb-pm-section{font-size:10px!important;color:#94a9c1!important;font-weight:750!important;letter-spacing:.065em!important;padding:9px 9px 4px!important}\n#__vwb_page_menu button{display:flex!important;align-items:center!important;gap:9px!important;width:100%!important;min-height:32px!important;margin:1px 0!important;padding:6px 10px!important;border:1px solid transparent!important;border-radius:7px!important;background:transparent!important;color:#e2eaf5!important;font-size:11px!important;font-weight:550!important;line-height:1.3!important;text-align:left!important;cursor:pointer!important;box-shadow:none!important;outline:none!important}\n#__vwb_page_menu button .i{display:inline-grid;place-items:center;flex:0 0 22px;width:22px;font-size:14px;color:#95c4ff}\n#__vwb_page_menu button .t{min-width:0;flex:1;white-space:normal;overflow-wrap:anywhere}\n#__vwb_page_menu button .key{color:#788a9d;font-size:10px;flex-shrink:0}\n#__vwb_page_menu button:hover,#__vwb_page_menu button:focus-visible{background:#29374b!important;border-color:#45618a!important;color:#fff!important}\n#__vwb_page_menu button:disabled{opacity:.4!important;cursor:not-allowed!important;background:transparent!important}\n#__vwb_page_menu button.danger{color:#ffb7bc!important}#__vwb_page_menu button.danger .i{color:#ff9199!important}#__vwb_page_menu button.danger:hover{background:rgba(247,80,96,.16)!important;border-color:rgba(247,80,96,.38)!important}\n#__vwb_console_panel.open{display:flex!important;flex-direction:column!important;width:var(--vwb-console-width,min(580px,calc(100vw - 18px)))!important;height:var(--vwb-console-height,min(335px,calc(100dvh - 24px)))!important;min-width:min(300px,calc(100vw - 16px))!important;min-height:min(170px,calc(100dvh - 16px))!important;max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 16px)!important;overflow:visible!important}\n#__vwb_console_panel.open .vwb-console-header{border-radius:11px 11px 0 0!important}\n#__vwb_console_panel .vwb-console-rows{overflow-x:hidden!important}\n#__vwb_console_panel .vwb-console-note{border-radius:0 0 11px 11px!important}\n#__vwb_console_panel .vwb-console-edge{position:absolute!important;display:block!important;z-index:6!important;background:transparent!important;touch-action:none!important;pointer-events:auto!important;user-select:none!important;-webkit-user-select:none!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=n]{top:-5px!important;left:12px!important;right:12px!important;height:10px!important;cursor:ns-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=s]{bottom:-5px!important;left:12px!important;right:12px!important;height:10px!important;cursor:ns-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=w]{top:12px!important;bottom:12px!important;left:-5px!important;width:10px!important;cursor:ew-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=e]{top:12px!important;bottom:12px!important;right:-5px!important;width:10px!important;cursor:ew-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=nw]{top:-6px!important;left:-6px!important;width:19px!important;height:19px!important;cursor:nwse-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=ne]{top:-6px!important;right:-6px!important;width:19px!important;height:19px!important;cursor:nesw-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=sw]{bottom:-6px!important;left:-6px!important;width:19px!important;height:19px!important;cursor:nesw-resize!important}\n#__vwb_console_panel .vwb-console-edge[data-dir=se]{bottom:-6px!important;right:-6px!important;width:19px!important;height:19px!important;cursor:nwse-resize!important}\n#__vwb_console_panel .vwb-console-edge:hover{background:rgba(106,174,255,.14)!important}\n#__vwb_console_fab{position:fixed!important;z-index:2147483647!important;display:none!important;align-items:center!important;justify-content:center!important;gap:7px!important;min-width:94px!important;height:36px!important;padding:0 12px!important;background:rgba(21,28,39,.96)!important;border:1px solid #5b90d2!important;border-radius:999px!important;color:#e7f3ff!important;box-shadow:0 12px 35px rgba(0,0,0,.48)!important;font:700 11px/1 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif!important;touch-action:none!important;cursor:grab!important;user-select:none!important;-webkit-user-select:none!important;pointer-events:auto!important}\n#__vwb_console_fab.visible{display:flex!important}#__vwb_console_fab:hover{background:#2b415b!important;border-color:#80b9ff!important}#__vwb_console_fab.dragging{cursor:grabbing!important}#__vwb_console_fab .led{width:8px!important;height:8px!important;border-radius:50%!important;background:#6be2b4!important;box-shadow:0 0 9px #48c497!important}\n\n#__vwb_console_panel .vwb-console-header{display:flex!important;align-items:center!important;gap:9px!important;flex:0 0 38px!important;padding:0 10px!important;border-bottom:1px solid #3c4757!important;background:#202734!important;cursor:grab!important;touch-action:none!important}\n/* Main ouverte au repos, main fermée dès la prise du titre — même hors de son rectangle pendant le drag. */\n#__vwb_console_panel .vwb-console-header.dragging,#__vwb_console_panel .vwb-console-header.dragging *{cursor:grabbing!important}\nhtml.__vwb_console_window_dragging,html.__vwb_console_window_dragging *{cursor:grabbing!important}\n#__vwb_console_panel .vwb-console-header strong{font-weight:750;color:#f0f6ff}\n#__vwb_console_panel .vwb-console-header small{font-size:10px;color:#88a6c7}\n#__vwb_console_panel button{border:1px solid #445265!important;border-radius:6px!important;background:#273444!important;color:#e5eff9!important;padding:4px 8px!important;cursor:pointer!important;font:inherit!important}\n#__vwb_console_panel button:hover:not(:disabled){background:#354c67!important}\n#__vwb_console_panel button:disabled{opacity:.36!important;cursor:not-allowed!important;filter:grayscale(.5)!important;background:#222934!important;border-color:#343e4d!important}\n#__vwb_console_panel .vwb-console-eager{display:none!important;align-items:center!important;gap:8px!important;min-height:28px!important;padding:4px 10px 6px 26px!important;color:#96b4d8!important;background:#171d26!important;font:11px/1.35 ui-monospace,SFMono-Regular,Consolas,monospace!important;overflow:hidden!important;flex:0 0 auto!important;pointer-events:none!important;border-top:1px solid #253448!important}\n#__vwb_console_panel .vwb-console-eager.show{display:flex!important}\n#__vwb_console_panel .vwb-console-eager .arrow{font-size:14px!important;color:#6faaff!important;flex-shrink:0!important}\n#__vwb_console_panel .vwb-console-eager .result{white-space:nowrap!important;text-overflow:ellipsis!important;overflow:hidden!important;min-width:0!important}\n#__vwb_console_panel .vwb-console-eager.muted .result{color:#7892ac!important;font-style:italic!important}\n\n#__vwb_console_panel .vwb-console-rows{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important;padding:7px!important;scrollbar-width:thin;scrollbar-color:#5e7289 transparent;color:#d9e6f4;font:11px/1.46 ui-monospace,SFMono-Regular,Consolas,monospace!important;user-select:text!important;-webkit-user-select:text!important}\n#__vwb_console_panel .vwb-console-row{display:flex;gap:7px;border-bottom:1px solid #29313e;padding:4px 3px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text!important;-webkit-user-select:text!important;font:inherit!important}\n#__vwb_console_panel .vwb-console-row .clock{flex-shrink:0;color:#73869e}.vwb-console-row .msg{min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text!important;-webkit-user-select:text!important}\n#__vwb_console_panel .vwb-console-row.warn .msg{color:#ffd395}#__vwb_console_panel .vwb-console-row.error .msg{color:#ff9da6}#__vwb_console_panel .vwb-console-row.info .msg{color:#a9ceff}#__vwb_console_panel .vwb-console-row.command .msg{color:#80efc1}\n#__vwb_console_panel .vwb-console-inputbar{display:flex!important;align-items:center!important;gap:6px!important;padding:8px!important;border-top:1px solid #3c4757!important;background:#171d26!important;flex:0 0 auto!important}\n#__vwb_console_panel .vwb-console-inputbar input{flex:1 1 auto!important;min-width:0!important;width:auto!important;height:29px!important;padding:5px 9px!important;background:#0f141b!important;border:1px solid #40536b!important;border-radius:6px!important;color:#e9f7f0!important;font:12px/1.4 ui-monospace,SFMono-Regular,Consolas,monospace!important;-webkit-user-select:text!important;user-select:text!important;outline:none!important}\n#__vwb_console_panel .vwb-console-inputbar input:focus{border-color:#69a7f4!important}#__vwb_console_panel .vwb-console-inputbar input:disabled{opacity:.4!important}\n\n/* V0.7.7 : suggestions JavaScript façon DevTools, devant la zone des logs. */\n#__vwb_console_panel .vwb-console-inputbar{position:relative!important;z-index:3!important;overflow:visible!important}\n#__vwb_console_panel .vwb-console-input-wrap{position:relative!important;flex:1 1 auto!important;min-width:0!important;display:flex!important;align-items:center!important}\n#__vwb_console_panel .vwb-console-input-wrap input{width:100%!important;flex:1 1 auto!important}\n#__vwb_console_panel .vwb-console-suggestions{position:absolute!important;display:none!important;bottom:calc(100% + 5px)!important;left:0!important;right:0!important;max-height:min(215px,45dvh)!important;min-width:0!important;overflow-y:auto!important;overscroll-behavior:contain!important;scrollbar-width:thin!important;scrollbar-color:#6989b4 #172333!important;background:#171e2a!important;border:1px solid #516c92!important;border-radius:9px!important;box-shadow:0 10px 35px rgba(0,0,0,.55)!important;padding:4px!important;color:#e6f1ff!important;font:11px/1.4 ui-monospace,SFMono-Regular,Consolas,monospace!important;z-index:5!important;user-select:none!important;-webkit-user-select:none!important}\n#__vwb_console_panel .vwb-console-suggestions.open{display:block!important}\n#__vwb_console_panel .vwb-console-suggestion{display:flex!important;align-items:center!important;min-height:27px!important;gap:8px!important;border-radius:5px!important;padding:5px 7px!important;cursor:pointer!important;white-space:nowrap!important;line-height:1.35!important}\n#__vwb_console_panel .vwb-console-suggestion:hover,#__vwb_console_panel .vwb-console-suggestion.active{background:#2a496c!important;color:white!important}\n#__vwb_console_panel .vwb-console-suggestion .name{flex:1 1 auto!important;min-width:0!important;text-overflow:ellipsis!important;overflow:hidden!important;color:inherit!important;font:inherit!important}\n#__vwb_console_panel .vwb-console-suggestion .kind{flex:0 0 auto!important;font-size:10px!important;color:#95b8dd!important;opacity:.85!important}\n#__vwb_console_panel .vwb-console-suggestion .mark{color:#7edac1!important;font-weight:750!important}\n#__vwb_console_panel .vwb-console-suggestions .empty{color:#97abc5!important;padding:9px!important}\n\n#__vwb_console_panel .vwb-console-note{font-size:10px!important;color:#9baec2!important;background:#141b24!important;padding:5px 9px!important;border-top:1px solid #2d3c4e!important}\n\n#__vwb_fab{position:fixed;z-index:2147483647;display:none;align-items:center;justify-content:center;gap:6px;min-width:58px;height:36px;padding:0 11px;border:1px solid #4b5664;border-radius:999px;background:rgba(20,23,28,.96);color:#f6f8fb;box-shadow:0 12px 34px rgba(0,0,0,.42);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font:700 11px/1 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;cursor:grab;pointer-events:auto;touch-action:none;-webkit-user-select:none!important;user-select:none!important}\n#__vwb_fab:hover{border-color:#6aaeff;background:#252b33;transform:none!important;scale:1!important}#__vwb_fab:focus-visible{outline:2px solid #83b8ff!important;outline-offset:2px!important}#__vwb_fab.dragging{cursor:grabbing;transform:none!important;scale:1!important}#__vwb_fab .dot{width:8px;height:8px;border-radius:50%;background:#5aa2ff;box-shadow:0 0 10px rgba(90,162,255,.55)}\n.__vwb_choice_control select{flex:1 1 auto;width:100%!important;border-radius:7px!important;margin-left:0!important}\n.__vwb_choice_control input{flex:1 1 auto;border-radius:7px!important;display:none}\n.__vwb_choice_control.custom{gap:5px}\n.__vwb_choice_control.custom select{flex:0 0 42%;border-radius:8px!important}\n.__vwb_choice_control.custom .__vwb_smart_select{flex:0 0 42%;min-width:0}\n.__vwb_choice_control.custom input{display:block;border-radius:8px!important;margin-left:0}\n\n/* V0.8.41 : hauteur/espacement de la barre déployée identiques à la barre réduite, sans déplacer la poignée. */\n#__vwb_top{margin-top:0;display:flex;align-items:center;gap:7px;padding:15px 8px 7px;border-bottom:1px solid var(--vwb-border);height:60px;min-height:60px;max-height:60px;flex:0 0 60px;box-sizing:border-box}\n#__vwb_brand{font-weight:780;white-space:nowrap;display:inline-flex;align-items:center;gap:7px}\n#__vwb_brand_version{font-size:10px!important;font-weight:700!important;line-height:1.1!important;color:#9ac9ff!important;background:rgba(90,162,255,.12)!important;border:1px solid rgba(90,162,255,.24)!important;border-radius:5px!important;padding:3px 5px!important;letter-spacing:.15px!important}\n#__vwb_breadcrumbs{min-width:0;flex:1;display:flex;align-items:center;height:31px;max-height:31px;gap:1px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;color:var(--vwb-muted);scrollbar-width:none;padding:2px 0}\n#__vwb_breadcrumbs::-webkit-scrollbar{display:none}\n.__vwb_canvas_label{display:inline-flex;align-items:center;gap:5px;padding:3px 6px;border-radius:6px;color:var(--vwb-muted);font-size:11px;line-height:1.2;white-space:nowrap}\n/* État sans sélection : libellé simple, sans symbole décoratif. */\n.__vwb_crumb{display:inline-flex!important;align-items:center!important;gap:4px!important;min-width:0!important;max-width:220px!important;padding:4px 6px!important;border:1px solid transparent!important;border-radius:6px!important;background:transparent!important;color:var(--vwb-muted)!important;font-size:11px!important;line-height:1.2!important;overflow:hidden!important;text-overflow:ellipsis!important;cursor:pointer!important;transition:background .12s ease,color .12s ease,border-color .12s ease!important}\n.__vwb_crumb:hover,.__vwb_crumb.previewing{background:var(--vwb-bg3)!important;color:var(--vwb-text)!important;border-color:color-mix(in srgb,var(--vwb-accent) 38%,transparent)!important}\n.__vwb_crumb.current{color:#fff!important;font-weight:700!important;background:color-mix(in srgb,var(--vwb-accent) 15%,transparent)!important;border-color:color-mix(in srgb,var(--vwb-accent) 45%,transparent)!important}\n.__vwb_crumb_sep{flex:0 0 auto;color:#707986;user-select:none;font-size:11px;padding:0 1px}\n.__vwb_crumb_tag{overflow:hidden;text-overflow:ellipsis}\n#__vwb_source{max-width:300px;color:#9dc7ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}\n/* Indicateur unifié du chargement : animation ASCII originale, diagnostic et annulation. */\n#__vwb_loading{display:none;align-items:center;gap:5px;flex:0 0 auto;max-width:min(255px,45vw);padding:3px 4px 3px 8px;border:1px solid #3c4653;border-radius:999px;background:#181d23;color:#aeb8c5;font-size:10px;white-space:nowrap;cursor:help}\n#__vwb_loading.show{display:inline-flex}#__vwb_loading{opacity:1;transform:translateY(0) scale(1);transition:opacity .36s cubic-bezier(.22,1,.36,1),transform .36s cubic-bezier(.22,1,.36,1)}\n#__vwb_loading.fading{opacity:0;transform:translateY(-4px) scale(.985);pointer-events:none}\n#__vwb_loading.completed{border-color:#436e60;color:#b3e8d0;background:#182721}#__vwb_loading.completed .spin,#__vwb_loading.completed .percent{color:#91deb9}\n#__vwb_loading.show .spin{display:inline-block;width:9px;text-align:center;color:#7db6ff;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800}\n#__vwb_loading .label{overflow:hidden;text-overflow:ellipsis;min-width:0;max-width:115px}\n#__vwb_loading .percent{min-width:35px;text-align:right;color:#9acaff;font:700 10px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}\n#__vwb_loading.slow{border-color:#bb8a44;color:#ffcf87;background:#322719}\n#__vwb_loading.slow .spin,#__vwb_loading.slow .percent{color:#ffcd78}\n#__vwb_loading.very-slow{border-color:#ec9459;background:#402522;color:#ffe2ba}\n#__vwb_loading .cancel{width:20px!important;height:20px!important;min-width:20px!important;flex:0 0 20px!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;color:#aebacd!important;line-height:18px!important;font-size:15px!important;text-align:center!important;cursor:pointer!important}\n#__vwb_loading .cancel:hover,#__vwb_loading .cancel:focus-visible{background:#ab454568!important;color:#fff!important}\n#__vwb_loading:not(.cancelable) .cancel{display:none!important}\n#__vwb_loading_tooltip{display:none!important;position:fixed!important;z-index:2147483647!important;pointer-events:none!important;max-width:min(300px,calc(100vw - 16px))!important;padding:9px 11px!important;border:1px solid #526d90!important;border-radius:9px!important;background:linear-gradient(155deg,rgba(31,43,60,.99),rgba(15,22,33,.99))!important;color:#ebf5ff!important;box-shadow:0 13px 38px #0008!important;font:500 11px/1.5 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif!important;white-space:pre-line!important;text-align:left!important}\n#__vwb_loading_tooltip.show{display:block!important}\n.__vwb_crumb_hover{outline:0!important;outline-offset:0!important}\n#__vwb_crumb_menu{position:fixed;z-index:2147483647;display:none;min-width:210px;max-width:300px;padding:5px;background:#15191f;border:1px solid #46505d;border-radius:10px;box-shadow:0 14px 42px rgba(0,0,0,.48);font:12px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#f5f7fa;pointer-events:auto}\n#__vwb_crumb_menu .title{padding:5px 7px 7px;color:#aab3bf;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:1px solid #303741;margin-bottom:4px}\n#__vwb_crumb_menu button{display:flex;width:100%;align-items:center;gap:7px;padding:7px 8px;border:0;border-radius:6px;background:transparent;color:#f5f7fa;text-align:left;cursor:pointer;font:inherit}\n#__vwb_crumb_menu button:hover{background:#262c34}\n#__vwb_crumb_menu button.danger:hover{background:rgba(255,104,104,.16);color:#ff9292}\n#__vwb_crumb_menu .sep{height:1px;background:#303741;margin:4px 3px}\n#__vwb_child_toggle{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;min-width:30px!important;padding:4px 6px!important;border-color:color-mix(in srgb,var(--vwb-accent) 24%,var(--vwb-border))!important;background:color-mix(in srgb,var(--vwb-accent) 7%,transparent)!important;color:#a9cfff!important;font-size:10px!important;line-height:1.2!important}\n#__vwb_child_toggle:hover{background:color-mix(in srgb,var(--vwb-accent) 15%,var(--vwb-bg3))!important;border-color:color-mix(in srgb,var(--vwb-accent) 55%,var(--vwb-border))!important;color:#fff!important}\n#__vwb_children_panel{position:fixed;z-index:2147483647;display:none;width:min(500px,calc(100vw - 16px));max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:hidden;border:1px solid #46505d;border-radius:12px;background:rgba(18,21,26,.985);box-shadow:0 20px 70px rgba(0,0,0,.52);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:12px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#f5f7fa;pointer-events:auto}\n#__vwb_children_panel.open{display:flex;flex-direction:column}\n#__vwb_children_panel .head{display:flex;align-items:center;gap:8px;padding:9px 10px;border-bottom:1px solid #303741;background:#101318;flex:0 0 auto}\n#__vwb_children_panel .head .title{font-weight:760;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#__vwb_children_panel .head .meta{margin-left:auto;color:#8f9aaa;font-size:10px;white-space:nowrap}\n#__vwb_children_panel .head button{width:24px;height:24px;min-width:24px!important;padding:0!important;border:0!important;background:transparent!important;color:#9fa9b6!important;font-size:15px!important}\n#__vwb_children_tree{flex:1 1 auto;min-height:0;max-height:100%;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:6px;scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:#566171 #171b21}\n#__vwb_children_tree::-webkit-scrollbar{width:10px}#__vwb_children_tree::-webkit-scrollbar-track{background:#171b21}#__vwb_children_tree::-webkit-scrollbar-thumb{background:#566171;border:2px solid #171b21;border-radius:999px}\n.__vwb_child_row{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:center;gap:5px;min-height:31px;padding:3px 6px 3px calc(6px + var(--depth,0)*15px);border:1px solid transparent;border-radius:7px;color:#dce2e9;cursor:pointer;transition:background .12s ease,border-color .12s ease,transform .12s ease}\n.__vwb_child_row:hover,.__vwb_child_row.previewing{background:#252b33;border-color:#3c4653;transform:translateX(1px)}\n.__vwb_child_row .twisty{display:grid;place-items:center;width:20px;height:20px;padding:0!important;border:0!important;background:transparent!important;color:#9dbbe2!important;font-size:11px!important;cursor:pointer}\n.__vwb_child_row .twisty.empty{opacity:.22;cursor:default}\n.__vwb_child_row .label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#d7e8ff}\n.__vwb_child_row .snippet{margin-left:6px;color:#8f9aaa;font-family:-apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif}\n.__vwb_child_row .count{color:#7d8998;font-size:9px;white-space:nowrap}\n.__vwb_child_empty{padding:18px 14px;text-align:center;color:#929dab}\n#__vwb_confirm{position:fixed;z-index:2147483647;inset:0;display:none;align-items:center;justify-content:center;padding:22px;background:rgba(5,7,10,.54);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);font:12px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#f5f7fa;pointer-events:auto}\n#__vwb_confirm.open{display:flex}\n#__vwb_confirm .panel{width:min(460px,calc(100vw - 28px));background:#15191f;border:1px solid #46505d;border-radius:14px;box-shadow:0 24px 80px rgba(0,0,0,.55);overflow:hidden}\n#__vwb_confirm .head{display:flex;gap:10px;align-items:flex-start;padding:15px 16px 9px}\n#__vwb_confirm .icon{display:grid;place-items:center;flex:0 0 30px;height:30px;border-radius:9px;background:rgba(255,104,104,.13);color:#ff8f8f;font-size:16px;font-weight:800}\n#__vwb_confirm .title{font-size:13px;font-weight:780;color:#fff;margin:1px 0 3px}\n#__vwb_confirm .message{color:#b7c0cc}\n#__vwb_confirm .meta{margin:0 16px 12px;padding:9px 10px;border:1px solid #333b46;border-radius:9px;background:#101318;color:#cfd6df;white-space:pre-line}\n#__vwb_confirm .actions{display:flex;justify-content:flex-end;gap:7px;padding:11px 12px;border-top:1px solid #303741;background:#12151a}\n#__vwb_confirm button{font:inherit;color:#f5f7fa;background:#1d2127;border:1px solid #3b424d;border-radius:8px;padding:7px 10px;cursor:pointer}\n#__vwb_confirm button:hover{background:#262c34}\n#__vwb_confirm button.danger{border-color:rgba(255,104,104,.52);background:rgba(255,104,104,.12);color:#ffb1b1}\n#__vwb_confirm button.danger:hover{background:rgba(255,104,104,.22);border-color:#ff6868;color:#fff}\n#__vwb_external_nav{position:fixed;z-index:2147483647;inset:0;display:none;align-items:center;justify-content:center;padding:22px;background:rgba(5,7,10,.58);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font:12px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#f5f7fa;pointer-events:auto}\n#__vwb_external_nav.open{display:flex}\n#__vwb_external_nav .panel{width:min(530px,calc(100vw - 28px));background:#15191f;border:1px solid #46505d;border-radius:14px;box-shadow:0 24px 90px rgba(0,0,0,.58);overflow:hidden}\n#__vwb_external_nav .head{display:flex;gap:11px;align-items:flex-start;padding:16px 17px 10px}\n#__vwb_external_nav .icon{display:grid;place-items:center;flex:0 0 34px;height:34px;border-radius:10px;background:rgba(90,162,255,.15);color:#8fc0ff;font-size:18px}\n#__vwb_external_nav .title{font-size:14px;font-weight:800;color:#fff;margin:1px 0 4px}\n#__vwb_external_nav .message{color:#bac4d0}\n#__vwb_external_nav .url{margin:0 17px 10px;padding:9px 10px;border:1px solid #343d48;border-radius:9px;background:#0f1217;color:#d7e5f7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}\n#__vwb_external_nav .hint{margin:0 17px 14px;color:#8f9aa8}\n#__vwb_external_nav .actions{display:flex;justify-content:flex-end;gap:7px;flex-wrap:wrap;padding:11px 12px;border-top:1px solid #303741;background:#12151a}\n#__vwb_external_nav button{font:inherit;color:#f5f7fa;background:#1d2127;border:1px solid #3b424d;border-radius:8px;padding:7px 10px;cursor:pointer}\n#__vwb_external_nav button:hover{background:#262c34}\n#__vwb_external_nav button.primary{background:rgba(90,162,255,.16);border-color:rgba(90,162,255,.62);color:#cfe4ff}\n#__vwb_external_nav button.primary:hover{background:rgba(90,162,255,.28);border-color:#5aa2ff;color:#fff}\n#__vwb_root.__vwb_external_readonly #__vwb_toggle{border-color:rgba(255,191,105,.55);background:rgba(255,191,105,.11);color:#ffd69a;cursor:pointer}#__vwb_root.__vwb_external_readonly #__vwb_toggle:hover{background:rgba(255,191,105,.19);border-color:rgba(255,191,105,.78)}\n#__vwb_root.__vwb_external_readonly #__vwb_source{max-width:300px;color:#ffd69a}\n#__vwb_root.__vwb_external_readonly #__vwb_fields input:disabled,#__vwb_root.__vwb_external_readonly #__vwb_fields select:disabled,#__vwb_root.__vwb_external_readonly #__vwb_fields textarea:disabled{opacity:.82;cursor:not-allowed}\n#__vwb_root.__vwb_external_readonly #__vwb_fields button:disabled{opacity:.45;cursor:not-allowed}\n#__vwb_root.__vwb_external_readonly~#__vwb_box .h,#__vwb_root.__vwb_external_readonly #__vwb_box .h{display:none!important}\n#__vwb_actions{display:flex;gap:4px;align-items:center;position:relative}\n.__vwb_action_sep{width:1px;height:22px;background:color-mix(in srgb,var(--vwb-border) 88%,transparent);margin:0 2px;flex:0 0 1px}\n#__vwb_root .__vwb_nav_btn{font-size:14px;transition:background .12s ease,border-color .12s ease,opacity .12s ease}\n#__vwb_root .__vwb_nav_btn:hover:not(:disabled){border-color:color-mix(in srgb,var(--vwb-accent) 38%,var(--vwb-border))}\n#__vwb_search_control{display:flex;align-items:center;gap:4px;position:relative;min-width:30px}\n#__vwb_search_toggle{position:relative;z-index:3;transition:background .16s ease,border-color .16s ease,transform .16s ease,opacity .16s ease}\n#__vwb_search_toggle svg{display:block;width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round}\n#__vwb_search_control.open #__vwb_search_toggle{border-color:color-mix(in srgb,var(--vwb-accent) 70%,var(--vwb-border));background:color-mix(in srgb,var(--vwb-accent) 14%,var(--vwb-bg2));transform:scale(.96)}\n#__vwb_search_shell{position:relative;display:flex;align-items:center;width:0;max-width:0;opacity:0;overflow:hidden;transform:translateX(18px);pointer-events:none;transition:width .24s cubic-bezier(.16,.82,.28,1),max-width .24s cubic-bezier(.16,.82,.28,1),opacity .16s ease,transform .24s cubic-bezier(.16,.82,.28,1)}\n#__vwb_search_control.open #__vwb_search_shell{width:min(370px,34vw);max-width:min(370px,34vw);opacity:1;transform:translateX(0);pointer-events:auto}\n#__vwb_search_control.has-query:not(.open) #__vwb_search_shell{width:min(210px,21vw);max-width:min(210px,21vw);opacity:.46;transform:translateX(0);pointer-events:auto}\n#__vwb_search_control.has-query:not(.open):hover #__vwb_search_shell{opacity:.68}\n#__vwb_search_input{position:relative;z-index:2;width:100%;height:30px;padding:6px 30px 6px 9px!important;border-radius:8px!important;background:#101318!important;border-color:color-mix(in srgb,var(--vwb-accent) 45%,var(--vwb-border))!important;box-shadow:0 0 0 1px rgba(90,162,255,.06) inset}\n#__vwb_search_input::-webkit-search-cancel-button{display:none!important;-webkit-appearance:none!important}\n#__vwb_search_input:focus{border-color:var(--vwb-accent)!important;box-shadow:0 0 0 2px rgba(90,162,255,.16)!important}\n#__vwb_search_ghost{position:absolute;z-index:4;left:9px;right:34px;top:50%;transform:translateY(-50%);height:18px;line-height:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;font:inherit;color:rgba(196,207,221,.48)}\n#__vwb_search_ghost .prefix{visibility:hidden}\n#__vwb_search_ghost .hint{opacity:.8}\n#__vwb_search_clear{position:absolute;z-index:5;right:4px;top:50%;transform:translateY(-50%);display:none;width:22px;height:22px;min-width:22px!important;padding:0!important;border:0!important;background:transparent!important;color:var(--vwb-muted)!important;font-size:14px!important}\n#__vwb_search_control.open.has-query #__vwb_search_clear{display:grid;place-items:center}\n#__vwb_search_panel{position:fixed;z-index:2147483647;display:flex;flex-direction:column;visibility:hidden;pointer-events:none;width:min(620px,calc(100vw - 16px));max-height:min(500px,70vh);overflow:hidden;border:1px solid #46505d;border-radius:13px;background:rgba(18,21,26,.98);box-shadow:0 20px 70px rgba(0,0,0,.52);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:12px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#f5f7fa;opacity:0;transform:translateY(10px) scale(.98);transform-origin:bottom right;transition:opacity .16s ease,transform .2s cubic-bezier(.16,.82,.28,1),visibility .2s}\n#__vwb_search_panel.open{visibility:visible;pointer-events:auto;opacity:1;transform:translateY(0) scale(1)}\n#__vwb_search_panel .search-head{display:flex;align-items:center;gap:8px;padding:9px 10px 7px;border-bottom:1px solid #303741;background:rgba(16,19,24,.8);flex:0 0 auto}\n#__vwb_search_panel .search-title{font-weight:760;color:#fff;white-space:nowrap}\n#__vwb_search_panel .search-summary{flex:1;min-width:0;color:#9fa9b6;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .14s ease,transform .14s ease}\n#__vwb_search_panel .search-summary.bump{animation:__vwb_search_summary .18s ease}\n#__vwb_search_filters{display:flex;align-items:center;gap:5px;overflow-x:auto;overflow-y:hidden;padding:7px 9px;border-bottom:1px solid #2d343e;scrollbar-width:thin;min-height:39px;flex:0 0 39px}\n#__vwb_search_filters button{flex:0 0 auto;height:24px;min-height:24px;min-width:max-content;border:1px solid #39424e;border-radius:999px;background:#1b2027;color:#b9c2cd;padding:0 9px;cursor:pointer;font:10px/1 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;white-space:nowrap;overflow:visible;transition:transform .14s ease,background .14s ease,border-color .14s ease,color .14s ease}\n#__vwb_search_filters button:hover{background:#262d36;color:#fff;transform:translateY(-1px)}\n#__vwb_search_filters button.active{border-color:#5aa2ff;background:rgba(90,162,255,.14);color:#d9eaff}\n#__vwb_search_filters button.excluded{border-color:rgba(255,104,104,.58);background:rgba(255,104,104,.11);color:#ffb2b2}\n#__vwb_search_filters button.excluded:hover{background:rgba(255,104,104,.18);color:#ffd1d1}\n#__vwb_search_list{flex:1 1 auto;min-height:54px;overflow-x:hidden;overflow-y:scroll;overscroll-behavior:contain;scrollbar-gutter:stable;padding:6px 4px 6px 6px;scrollbar-width:auto;scrollbar-color:#596474 #171b20;transition:opacity .14s ease,transform .14s ease}\n#__vwb_search_list::-webkit-scrollbar{width:12px}\n#__vwb_search_list::-webkit-scrollbar-track{background:#171b20;border-left:1px solid #2b323b}\n#__vwb_search_list::-webkit-scrollbar-thumb{background:#596474;border:3px solid #171b20;border-radius:999px}\n#__vwb_search_list::-webkit-scrollbar-thumb:hover{background:#758296}\n#__vwb_search_list.morphing{animation:__vwb_search_list_morph .18s cubic-bezier(.2,.75,.25,1)}\n.__vwb_search_result{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 9px;border:1px solid transparent;border-radius:9px;cursor:pointer;transition:background .12s ease,border-color .12s ease,transform .12s ease,opacity .12s ease;animation:__vwb_search_row_in .2s cubic-bezier(.2,.75,.25,1) both}\n.__vwb_search_result:hover,.__vwb_search_result.active{background:#252b34;border-color:#3e4855;transform:translateX(2px)}\n.__vwb_search_result.active{border-color:color-mix(in srgb,#5aa2ff 62%,#3e4855);box-shadow:0 0 0 1px rgba(90,162,255,.08) inset}\n.__vwb_search_result.inactive{opacity:.66}\n.__vwb_search_icon{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:#1b2430;color:#a9cfff;border:1px solid #34465b;font-size:11px;font-weight:800;text-transform:uppercase}\n.__vwb_search_main{min-width:0}\n.__vwb_search_line{display:flex;align-items:baseline;gap:7px;min-width:0}\n.__vwb_search_label{font-weight:720;color:#f6f8fa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_search_prop{font:10px ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;color:#83b9f4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_search_desc{margin-top:2px;color:#9da7b3;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_search_meta{display:flex;flex-direction:column;align-items:flex-end;gap:3px;max-width:180px;min-width:82px}\n.__vwb_search_cat{padding:2px 6px;border-radius:999px;background:#20262e;border:1px solid #353e49;color:#c3ccd7;font-size:9px;white-space:nowrap}\n.__vwb_search_value{max-width:170px;color:#8f9ba8;font:9px ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_search_state{color:#e8b66f;font-size:9px;white-space:nowrap}\n#__vwb_search_empty{padding:24px 18px;color:#9fa9b6;text-align:center;animation:__vwb_search_row_in .2s ease both}\n#__vwb_search_empty b{display:block;color:#dfe5ec;margin-bottom:4px}\n.__vwb_search_focus{animation:__vwb_search_pulse 3.2s ease both}\n@keyframes __vwb_search_pulse{0%{box-shadow:0 0 0 0 rgba(90,162,255,.82);background-color:rgba(90,162,255,.16)}12%{box-shadow:0 0 0 5px rgba(90,162,255,.30);background-color:rgba(90,162,255,.13)}72%{box-shadow:0 0 0 4px rgba(90,162,255,.22);background-color:rgba(90,162,255,.10)}100%{box-shadow:0 0 0 0 rgba(90,162,255,0);background-color:transparent}}\n@keyframes __vwb_search_row_in{from{opacity:0;transform:translateY(6px) scale(.992)}to{opacity:1;transform:translateY(0) scale(1)}}\n@keyframes __vwb_search_list_morph{0%{opacity:.58;transform:translateY(3px)}100%{opacity:1;transform:translateY(0)}}\n@keyframes __vwb_search_summary{0%{opacity:.45;transform:translateY(2px)}100%{opacity:1;transform:translateY(0)}}\n#__vwb_root button,#__vwb_root input,#__vwb_root select,#__vwb_root textarea{font:inherit;color:var(--vwb-text);background:var(--vwb-bg2);border:1px solid var(--vwb-border);border-radius:8px;outline:none}\n#__vwb_root select{border-radius:8px!important}\n.__vwb_native_select_hidden{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important}\n.__vwb_smart_select{position:relative;display:flex;flex:1 1 auto;min-width:0}\n.__vwb_smart_select.unit{flex:0 1 78px;min-width:58px;max-width:82px}\n.__vwb_smart_select_btn{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:7px!important;width:100%!important;min-width:0!important;height:100%;padding:7px 8px!important;border-radius:8px!important;text-align:left!important;background:var(--vwb-bg2)!important}\n.__vwb_smart_select_btn .value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--vwb-text)}\n.__vwb_smart_select_btn .chev{flex:0 0 auto;color:#8d98a6;font-size:9px;transition:transform .12s ease}\n.__vwb_smart_select.open .__vwb_smart_select_btn{border-color:var(--vwb-accent)!important;box-shadow:0 0 0 1px rgba(90,162,255,.18) inset!important}\n.__vwb_smart_select.open .chev{transform:rotate(180deg);color:#bcd8ff}\n#__vwb_smart_menu{position:fixed;z-index:2147483647;display:none;min-width:190px;max-width:min(460px,calc(100vw - 16px));padding:5px;border:1px solid #46505d;border-radius:10px;background:rgba(18,21,26,.992);box-shadow:0 16px 50px rgba(0,0,0,.52);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:12px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#f5f7fa;pointer-events:auto;overflow:hidden;overscroll-behavior:contain;contain:layout paint}\n#__vwb_smart_menu.open{display:flex;flex-direction:column}\n#__vwb_smart_menu .__vwb_smart_search{display:flex;align-items:center;gap:6px;padding:2px 2px 6px;flex:0 0 auto}\n#__vwb_smart_menu .__vwb_smart_search input{width:100%;height:30px;min-width:0;padding:5px 8px;border:1px solid #3e4753;border-radius:8px;background:#101318;color:#f5f7fa;outline:none;font:inherit}\n#__vwb_smart_menu .__vwb_smart_search input:focus{border-color:#5aa2ff;box-shadow:0 0 0 2px rgba(90,162,255,.16)}\n#__vwb_smart_menu .__vwb_smart_list{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#596474 #171b20}\n#__vwb_smart_menu .__vwb_smart_option{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;padding:7px 8px;border:0;border-radius:7px;background:transparent;color:#e8edf3;text-align:left;cursor:pointer;font:inherit;white-space:nowrap}\n#__vwb_smart_menu .__vwb_smart_option:hover,#__vwb_smart_menu .__vwb_smart_option.active{background:#28303a;color:#fff}\n#__vwb_smart_menu .__vwb_smart_option.selected{color:#bcd8ff;background:rgba(90,162,255,.12)}\n#__vwb_smart_menu .__vwb_smart_option .check{width:14px;color:#79b4ff;text-align:center}\n#__vwb_smart_menu .__vwb_smart_empty{padding:12px 10px;color:#8f9aaa;text-align:center;white-space:normal}\n#__vwb_root button{padding:6px 8px;cursor:pointer;white-space:nowrap}\n#__vwb_root button:hover:not(:disabled){background:var(--vwb-bg3)}\n#__vwb_root button:disabled,#__vwb_root input:disabled,#__vwb_root select:disabled,#__vwb_root textarea:disabled{opacity:.35;cursor:not-allowed!important}\n#__vwb_root button.active{border-color:var(--vwb-accent);box-shadow:0 0 0 1px var(--vwb-accent) inset}\n#__vwb_root label.__vwb_context_disabled>span{opacity:.52}\n#__vwb_root button.icon{min-width:30px;padding:6px 7px;font-size:15px;line-height:1}\n#__vwb_root button.good{border-color:color-mix(in srgb,var(--vwb-good) 45%,var(--vwb-border))}\n#__vwb_root button.danger:hover{border-color:var(--vwb-danger);background:color-mix(in srgb,var(--vwb-danger) 20%,var(--vwb-bg2))}\n#__vwb_tabs{display:flex;align-items:center;gap:3px;padding:6px 7px;overflow-x:auto;border-bottom:1px solid var(--vwb-border);scrollbar-width:thin}\n#__vwb_tabs button{border-color:transparent;background:transparent;padding:5px 8px}\n#__vwb_tabs button.active{background:var(--vwb-bg3);border-color:var(--vwb-border);box-shadow:none}\n/* DEV.7 retouchée — bordure du bouton actif glissante, jamais les options CSS. */\n#__vwb_tabs{position:relative!important;isolation:isolate!important}\n#__vwb_tabs #__vwb_tab_selection_indicator{\n  position:absolute!important;left:0!important;top:0!important;display:block!important;\n  width:0;height:0;box-sizing:border-box!important;pointer-events:none!important;\n  border-radius:7px!important;border:1px solid var(--vwb-border)!important;\n  background:var(--vwb-bg3)!important;\n  box-shadow:inset 0 0 0 1px rgba(100,166,245,.17)!important;\n  opacity:0;z-index:0!important;will-change:transform,width!important;\n}\n#__vwb_tabs #__vwb_tab_selection_indicator.__vwb_indicator_ready{opacity:1!important}\n#__vwb_tabs #__vwb_tab_selection_indicator.__vwb_indicator_animated{\n  transition:transform 290ms cubic-bezier(.2,.82,.24,1),\n             width 290ms cubic-bezier(.2,.82,.24,1),\n             height 290ms cubic-bezier(.2,.82,.24,1)!important;\n}\n#__vwb_tabs button[data-tab]{z-index:1!important}\n#__vwb_tabs button[data-tab].active{background:transparent!important;border-color:transparent!important;box-shadow:none!important}\n#__vwb_tabs button[data-tab].active:hover{background:transparent!important}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_tabs #__vwb_tab_selection_indicator{transition:none!important}\n}\n\n#__vwb_drawer{height:min(var(--vwb-panel-height,400px),72vh);max-height:72vh;min-height:86px;overflow:auto;padding:10px 8px;background:var(--vwb-bg)}\n#__vwb_root.collapsed #__vwb_resize_handle,#__vwb_root.collapsed #__vwb_tabs,#__vwb_root.collapsed #__vwb_drawer,#__vwb_root.collapsed #__vwb_footer{display:none!important}\n#__vwb_root.collapsed #__vwb_top{border-bottom:0!important}\n/* Réduire/Déployer : les sections restent montées pendant la transition ;\n   leur fondu est synchronisé à l'animation de hauteur (pas d'effacement brusque). */\n#__vwb_root.__vwb_transitioning #__vwb_tabs,#__vwb_root.__vwb_transitioning #__vwb_drawer,#__vwb_root.__vwb_transitioning #__vwb_footer,#__vwb_root.__vwb_transitioning #__vwb_resize_handle{pointer-events:none!important}\n#__vwb_shell{will-change:height}\n#__vwb_root.__vwb_transitioning #__vwb_shell{overflow:hidden!important}\n#__vwb_fields{display:grid;grid-template-columns:repeat(4,minmax(150px,1fr));gap:8px}\n/* DEV.9 — Petit glissement/fondu des options, en complément du contour mobile\n   des catégories. Déclenché uniquement par setTab(), pas par renderFields(). */\n@keyframes __vwb_tab_fields_in_forward{\n  from{opacity:.36;transform:translate3d(10px,0,0)}\n  to{opacity:1;transform:translate3d(0,0,0)}\n}\n@keyframes __vwb_tab_fields_in_backward{\n  from{opacity:.36;transform:translate3d(-10px,0,0)}\n  to{opacity:1;transform:translate3d(0,0,0)}\n}\n#__vwb_fields.__vwb_tab_fields_in_forward{\n  animation:__vwb_tab_fields_in_forward 220ms cubic-bezier(.2,.82,.24,1) both!important;\n}\n#__vwb_fields.__vwb_tab_fields_in_backward{\n  animation:__vwb_tab_fields_in_backward 220ms cubic-bezier(.2,.82,.24,1) both!important;\n}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_fields.__vwb_tab_fields_in_forward,#__vwb_fields.__vwb_tab_fields_in_backward{animation:none!important}\n}\n\n#__vwb_fields .wide{grid-column:span 2}\n#__vwb_fields .full{grid-column:1/-1}\n#__vwb_fields label{display:flex;flex-direction:column;gap:4px;color:#cbd2db;min-width:0}\n#__vwb_fields input,#__vwb_fields select,#__vwb_fields textarea{width:100%;padding:7px 8px;min-width:0}\n#__vwb_fields textarea{resize:vertical;min-height:68px}\n.__vwb_control{display:flex;align-items:stretch;min-width:0;gap:5px}\n.__vwb_control input{border-radius:8px!important;min-width:0}\n.__vwb_control select{width:auto;min-width:72px;border-radius:8px!important;margin-left:0;padding:7px 24px 7px 7px}\n.__vwb_numeric_control input[data-role=number]{flex:1 1 104px;width:88px}\n.__vwb_numeric_control select[data-role=unit]{flex:0 1 78px;min-width:58px;max-width:82px;padding-left:7px;padding-right:22px}\n.__vwb_numeric_control input[data-role=raw]{flex:1 1 auto;border-radius:8px!important}\n.__vwb_fx{border-radius:8px!important;margin-left:0;padding:0 7px!important;min-width:30px}\n.__vwb_fx.active{color:var(--vwb-accent)}\n.__vwb_color_control input[type=text]{flex:1 1 auto}\n.__vwb_color_control input[type=color]{flex:0 0 42px;width:42px;padding:3px;border-radius:8px!important;margin-left:0;cursor:pointer}\n.__vwb_section_label{font-weight:650;color:#cbd2db;margin-bottom:6px}\n.__vwb_bool_row{display:flex;gap:7px;flex-wrap:wrap}\n#__vwb_fields label.__vwb_bool{display:inline-flex;flex-direction:row;align-items:center;gap:5px;padding:5px 8px;border:1px solid var(--vwb-border);background:var(--vwb-bg2);border-radius:7px;color:var(--vwb-text);cursor:pointer}\n#__vwb_fields label.__vwb_bool input{width:auto;margin:0;accent-color:var(--vwb-accent)}\n.__vwb_step{display:flex;gap:4px;margin-left:0}\n.__vwb_step button{border-radius:8px!important;padding:0 6px!important;min-width:24px}\n.__vwb_step.disabled{opacity:.5}\n.__vwb_hint{color:var(--vwb-muted);font-size:10px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:help}#__vwb_root.hide-hints .__vwb_hint{display:none}\n.__vwb_field_inactive{opacity:.52;position:relative}\n/* V0.8.22 : bouton de priorité au niveau de chaque propriété. */\n#__vwb_fields label[data-field-prop]{position:relative}\n#__vwb_fields label[data-field-prop] > .__vwb_label_text{padding-right:29px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#__vwb_fields label[data-field-prop] > .__vwb_priority_btn{position:absolute!important;top:0!important;right:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:24px!important;width:24px!important;max-width:24px!important;height:19px!important;min-height:19px!important;max-height:19px!important;margin:0!important;padding:0!important;border:1px solid #3f495c!important;border-radius:5px!important;background:#171e29!important;color:#7c8798!important;font:750 11px/1 ui-monospace,Menlo,monospace!important;cursor:pointer!important;opacity:1!important;z-index:1}\n#__vwb_fields label[data-field-prop] > .__vwb_priority_btn:not(:disabled):hover{border-color:#6198e4!important;color:#dbeaff!important}\n#__vwb_fields label[data-field-prop] > .__vwb_priority_btn[aria-pressed=\"true\"]{border-color:#d5a356!important;background:rgba(211,156,58,.18)!important;color:#ffd282!important}\n#__vwb_fields label[data-field-prop] > .__vwb_priority_btn:disabled{opacity:.38!important;cursor:not-allowed!important}\n#__vwb_footer .__vwb_footer_controls{justify-content:center!important;gap:12px!important}\n.__vwb_field_inactive .__vwb_label_text{text-decoration:underline dotted;text-underline-offset:3px}\n.__vwb_field_inactive input,.__vwb_field_inactive select,.__vwb_field_inactive textarea,.__vwb_field_inactive button{cursor:not-allowed!important}\n.__vwb_applicability{display:flex;align-items:center;gap:5px;color:#e8b66f;font-size:10px;min-width:0}\n.__vwb_applicability .dot{width:6px;height:6px;flex:0 0 6px;border-radius:50%;background:#e8b66f}\n.__vwb_applicability .why{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.__vwb_computed{font-size:9px;color:#7fa9d8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_field_invalid .__vwb_control input,.__vwb_field_invalid .__vwb_control select,.__vwb_field_invalid>input,.__vwb_field_invalid>select{border-color:var(--vwb-danger)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--vwb-danger) 45%,transparent)!important}\n.__vwb_invalid_note{font-size:9px;color:#ff8f8f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_context_banner{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;border:1px solid color-mix(in srgb,var(--vwb-accent) 35%,var(--vwb-border));border-radius:9px;background:color-mix(in srgb,var(--vwb-accent) 8%,var(--vwb-bg2));color:#dbeaff}\n.__vwb_context_banner .text{min-width:0}.__vwb_context_banner b{color:#fff}\n.__vwb_context_banner button{flex:0 0 auto;border-color:color-mix(in srgb,var(--vwb-accent) 55%,var(--vwb-border))}\n.__vwb_target_picker{display:flex;flex-wrap:wrap;gap:6px;padding:10px;border:1px solid #455c78;border-radius:9px;background:#202b39}.__vwb_target_picker>.title{flex-basis:100%;color:#d3e5fc;font-weight:700;margin-bottom:3px}.__vwb_target_picker>button{color:#e4eefb;background:#263b55;border:1px solid #4a6c94;border-radius:7px;padding:7px 9px;cursor:pointer}.__vwb_target_picker>button:hover{background:#345174}.__vwb_multi_safe_note{color:#adbed3;background:#17202d;border:1px solid #3e526b;border-radius:8px;padding:10px}.__vwb_multi_css_button{grid-column:1/-1}\n#__vwb_statusbar{--vwb-warn:#ffbf69;--vwb-border:#3b424d;position:fixed!important;z-index:2147483647!important;left:50%;top:6px;width:max-content!important;min-width:min(300px,calc(100vw - 12px))!important;max-width:min(720px,calc(100vw - 12px))!important;height:auto!important;min-height:0!important;box-sizing:border-box!important;display:grid!important;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:start!important;column-gap:8px;row-gap:0;margin:0!important;opacity:0;visibility:hidden;overflow:hidden!important;padding:8px 10px 10px!important;background:rgba(45,37,20,.985)!important;border:1px solid color-mix(in srgb,var(--vwb-warn) 48%,var(--vwb-border))!important;border-radius:11px!important;box-shadow:0 12px 36px rgba(0,0,0,.42)!important;transform:translate(-50%,-6px);pointer-events:none;transition:opacity .15s ease,transform .18s cubic-bezier(.16,.82,.28,1),visibility 0s linear .18s;font:11px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif!important}\n#__vwb_statusbar.show{opacity:1;visibility:visible;transform:translate(-50%,0);pointer-events:auto;transition-delay:0s}\n#__vwb_statusbar.manual{transform:none!important}\n#__vwb_notice_drag{width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;display:grid!important;place-items:center!important;margin:-2px 0 0!important;padding:0!important;border:1px solid rgba(255,191,105,.2)!important;border-radius:7px!important;background:rgba(255,191,105,.07)!important;color:#d7b87f!important;font-size:13px!important;line-height:1!important;cursor:grab!important;align-self:start;touch-action:none!important;user-select:none!important}\n#__vwb_notice_drag:active{cursor:grabbing!important;background:rgba(255,191,105,.15)!important;color:#fff0c9!important}\n#__vwb_notice{display:block!important;min-width:0!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;color:#ffd58f!important;font-weight:650!important;line-height:1.45!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere!important;word-break:normal!important;align-self:center}\n#__vwb_notice_timer{display:block!important;min-width:38px;height:auto!important;min-height:0!important;margin:0!important;padding:2px 6px!important;border-radius:999px!important;background:rgba(255,191,105,.11)!important;color:#ffd38a!important;font-size:10px!important;line-height:1.35!important;text-align:center!important;font-variant-numeric:tabular-nums;align-self:start}\n#__vwb_notice_close{width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;display:grid!important;place-items:center!important;margin:-2px 0 0!important;padding:0!important;border:0!important;border-radius:7px!important;background:transparent!important;color:#d7b87f!important;font-size:15px!important;line-height:1!important;cursor:pointer!important;align-self:start}\n#__vwb_notice_close:hover{background:rgba(255,191,105,.12)!important;color:#fff1d0!important}\n#__vwb_notice_progress{position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:3px!important;margin:0!important;padding:0!important;background:linear-gradient(90deg,#ffbd62,#ffd38a)!important;transform:scaleX(0);transform-origin:left center;transition:transform .08s linear;pointer-events:none}\n#__vwb_footer{display:flex;align-items:center;justify-content:center;padding:7px 10px;color:var(--vwb-muted);border-top:1px solid var(--vwb-border);font-size:11px;white-space:nowrap;overflow:hidden;background:linear-gradient(180deg,rgba(255,255,255,.012),rgba(255,255,255,.025))}\n#__vwb_footer .__vwb_footer_controls{display:flex;align-items:center;justify-content:center;gap:9px;min-width:0;max-width:100%;flex-wrap:wrap}\n#__vwb_footer label{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:3px 7px;border:1px solid #303741;border-radius:9px;background:#181c22;color:#aeb8c5}\n#__vwb_footer label>span:first-child{color:#8f9aaa}\n#__vwb_footer label{flex:0 0 auto!important;width:max-content!important;max-width:100%!important;white-space:nowrap}\n/* V0.8.11 : élimine les larges boîtes vides autour d'État et Breakpoint.\n   Le bouton affiche seulement le texte de la valeur + le chevron. */\n#__vwb_footer .__vwb_footer_controls{gap:6px!important}\n#__vwb_footer label{gap:4px!important;padding:2px 5px!important;min-height:28px!important}\n#__vwb_footer .__vwb_smart_select,\n#__vwb_footer label:nth-child(2) .__vwb_smart_select{display:inline-flex!important;flex:0 0 auto!important;width:max-content!important;min-width:0!important;max-width:none!important}\n#__vwb_footer .__vwb_smart_select_btn{flex:0 0 auto!important;width:max-content!important;min-width:0!important;max-width:none!important;min-height:24px!important;height:24px!important;padding:3px 5px!important;gap:5px!important;justify-content:flex-start!important;background:#20252c!important}\n#__vwb_footer .__vwb_smart_select_btn .value{flex:0 0 auto!important;max-width:none!important;white-space:nowrap!important}\n\n#__vwb_footer input[type=checkbox]{width:auto;margin:0;accent-color:var(--vwb-accent)}\n.__vwb_empty_state{grid-column:1/-1;display:grid;place-items:center;min-height:220px;padding:28px 18px;text-align:center;border:1px dashed #39424e;border-radius:12px;background:linear-gradient(180deg,rgba(90,162,255,.035),rgba(255,255,255,.012));color:var(--vwb-muted)}\n.__vwb_empty_state .icon{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 11px;border:1px solid #3e4a59;border-radius:14px;background:#1a2028;color:#a9cfff;font:800 18px ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;box-shadow:0 10px 30px rgba(0,0,0,.2)}\n.__vwb_empty_state h3{margin:0 0 6px;color:#f4f7fb;font-size:14px}.__vwb_empty_state p{margin:0 auto!important;max-width:560px;line-height:1.5}\n.__vwb_empty_state .features{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:13px}\n.__vwb_empty_state .feature{padding:4px 7px;border:1px solid #343d48;border-radius:999px;background:#1a1f26;color:#aeb8c5;font-size:10px}\n.__vwb_empty_state .actions{display:flex;justify-content:center;gap:7px;flex-wrap:wrap;margin-top:15px}\n#__vwb_history_list{display:flex;flex-direction:column;gap:8px}\n.__vwb_history_loading{display:flex;align-items:center;justify-content:center;gap:9px;min-height:180px;color:var(--vwb-muted)}\n.__vwb_history_loading span{width:16px;height:16px;border:2px solid #3b4653;border-top-color:var(--vwb-accent);border-radius:50%;animation:__vwb_hist_spin .8s linear infinite}\n@keyframes __vwb_hist_spin{to{transform:rotate(360deg)}}\n.__vwb_history_hero{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:11px;align-items:center;padding:13px 14px;border:1px solid color-mix(in srgb,var(--vwb-accent) 28%,var(--vwb-border));border-radius:12px;background:linear-gradient(135deg,rgba(90,162,255,.10),rgba(255,255,255,.02))}\n.__vwb_history_hero_icon{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#1a2532;border:1px solid #38526e;color:#9dccff;font-size:21px}\n.__vwb_history_hero_copy{display:flex;flex-direction:column;gap:3px;min-width:0}.__vwb_history_hero_copy b{font-size:13px;color:#f7f9fb}.__vwb_history_hero_copy span{color:var(--vwb-muted);font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_history_count{padding:4px 8px;border:1px solid #3c4653;border-radius:999px;background:#171c22;color:#bcc6d2;font-size:10px;white-space:nowrap}\n.__vwb_history_actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n#__vwb_root .__vwb_history_action{display:flex;align-items:center;gap:9px;min-height:52px;padding:8px 10px;text-align:left;border-radius:10px;background:linear-gradient(180deg,#20252c,#1b2026);transition:transform .12s ease,border-color .12s ease,background .12s ease}\n#__vwb_root .__vwb_history_action:hover:not(:disabled){transform:translateY(-1px);border-color:#566273;background:#272d35}\n#__vwb_root .__vwb_history_action.primary{border-color:rgba(90,162,255,.42);background:linear-gradient(180deg,rgba(90,162,255,.16),rgba(90,162,255,.07))}\n#__vwb_root .__vwb_history_action.code{border-color:rgba(126,208,170,.30)}\n.__vwb_history_action .ico{display:grid;place-items:center;flex:0 0 30px;height:30px;border-radius:9px;background:#13171c;color:#b9d8ff;font-size:16px;border:1px solid #38414c}\n.__vwb_history_action>span:last-child{display:flex;flex-direction:column;min-width:0}.__vwb_history_action b{font-size:11px;color:#f5f7fa}.__vwb_history_action small{margin-top:1px;color:#929daa;font-size:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.__vwb_history_empty{min-height:200px}\n.__vwb_history_item{display:grid;grid-template-columns:86px minmax(0,1fr) auto;gap:11px;align-items:center;padding:10px 11px;background:linear-gradient(180deg,#1e2329,#1b1f25);border:1px solid var(--vwb-border);border-radius:11px;transition:transform .12s ease,border-color .12s ease,background .12s ease}\n.__vwb_history_item:hover{transform:translateX(2px);border-color:#515c69;background:#222830}\n.__vwb_history_item.inactive{opacity:.53}\n.__vwb_history_kind{display:flex;align-items:center;gap:6px;color:#aeb8c4;font-size:9px;font-weight:750;text-transform:uppercase;letter-spacing:.04em}.__vwb_history_kind .ico{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;border:1px solid #39434f;background:#151a20;color:#a9cfff;font:800 10px ui-monospace,SFMono-Regular,Menlo,monospace}.__vwb_history_item.html .__vwb_history_kind .ico{color:#ffca8a}.__vwb_history_item.text .__vwb_history_kind .ico{color:#d9b1ff}.__vwb_history_item.structure .__vwb_history_kind .ico{color:#8fe0b2}\n.__vwb_history_main{min-width:0}.__vwb_history_title{font-weight:720;color:#f1f4f7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.__vwb_history_value{margin-top:2px;color:#b9c2cd;font:10px ui-monospace,SFMono-Regular,Menlo,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.__vwb_history_meta{display:flex;gap:10px;margin-top:5px;color:#7f8b99;font-size:9px}.__vwb_history_meta .file{color:#94bfee}\n.__vwb_history_side{display:flex;align-items:center;gap:7px}.__vwb_history_state{padding:3px 7px;border:1px solid #4a4040;border-radius:999px;background:rgba(255,104,104,.06);color:#c99595;font-size:9px;white-space:nowrap}.__vwb_history_state.applied{border-color:rgba(79,209,139,.30);background:rgba(79,209,139,.08);color:#8adbad}.__vwb_history_reveal{padding:5px 7px!important;border-radius:8px!important;font-size:9px!important}\n.__vwb_hover{outline:0 solid transparent!important;outline-offset:0!important}\n.__vwb_selected{outline:0 solid transparent!important;outline-offset:0!important;box-shadow:none!important}\n.__vwb_selected_multi{outline:0 solid transparent!important;outline-offset:0!important;box-shadow:none!important}\n#__vwb_marquee{position:fixed;z-index:2147483644;display:none;pointer-events:none;border:1px solid rgba(84,200,255,.95);background:rgba(84,200,255,.12);box-shadow:0 0 0 1px rgba(84,200,255,.12) inset;border-radius:3px;box-sizing:border-box}\n#__vwb_marquee[data-mode=all]{border-style:dashed;background:rgba(76,213,165,.13);border-color:rgba(79,209,139,.95)}\n#__vwb_marquee .__vwb_marquee_label{position:absolute!important;left:0!important;top:-31px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:max-content!important;min-width:0!important;min-height:26px!important;max-width:min(320px,calc(100vw - 20px))!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;pointer-events:none!important;padding:6px 10px!important;border:1px solid rgba(85,183,255,.64)!important;border-radius:7px!important;background:rgba(13,29,49,.98)!important;color:#d8edff!important;font:700 11px/1.25 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif!important;box-shadow:0 6px 18px rgba(0,0,0,.33)!important}\n#__vwb_marquee[data-label-below] .__vwb_marquee_label{top:4px;left:4px}\n#__vwb_lasso_preview{position:fixed;inset:0;z-index:2147483644;pointer-events:none;overflow:hidden}\nhtml.__vwb_lasso_dragging,html.__vwb_lasso_dragging *{-webkit-user-select:none!important;user-select:none!important}\n#__vwb_lasso_preview .__vwb_lasso_target{position:absolute;box-sizing:border-box;pointer-events:none;border:2px solid #58bbff;border-radius:4px;background:rgba(58,176,255,.12);box-shadow:0 0 0 1px rgba(7,22,38,.78),0 0 11px rgba(58,176,255,.26)}\n#__vwb_multi_boxes{position:fixed;z-index:2147483645;inset:0;pointer-events:none;overflow:visible}\n.__vwb_multi_box{position:fixed;pointer-events:none;border:2px solid #ffb84d;border-radius:3px;background:rgba(255,184,77,.055);box-shadow:0 0 0 1px rgba(255,184,77,.22),0 0 14px rgba(255,184,77,.15)}\n.__vwb_multi_box .tag{position:absolute;left:-2px;top:-20px;max-width:180px;padding:2px 5px;border:1px solid rgba(255,184,77,.55);border-radius:5px;background:rgba(37,27,13,.96);color:#ffe2b3;font:700 9px -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.__vwb_multi_badge{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;margin-left:5px;border:1px solid rgba(255,184,77,.5);border-radius:999px;background:rgba(255,184,77,.13);color:#ffe2b3;font-size:10px;font-weight:750;white-space:nowrap}\n.__vwb_text_editing{outline:3px solid #4fd18b!important;outline-offset:3px!important;cursor:text!important}\n#__vwb_before_box{position:fixed;pointer-events:none;z-index:2147483645;display:none;border:2px dashed rgba(80,190,255,.88);border-radius:4px;background:rgba(80,190,255,.08);box-shadow:0 0 0 1px rgba(4,18,30,.25) inset;transition:opacity .14s ease}\n#__vwb_before_box .tag{position:absolute;left:-2px;top:-25px;padding:4px 7px;border:1px solid rgba(80,190,255,.55);border-radius:6px;background:rgba(12,25,36,.94);color:#9ddcff;font:700 10px -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;letter-spacing:.04em;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.24)}\n#__vwb_before_box.fade{opacity:0}\n#__vwb_group_before{position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483645!important;display:none!important}\n#__vwb_group_before.show{display:block!important}\n#__vwb_group_before .ghost{position:fixed!important;box-sizing:border-box!important;border:2px dashed #58bcff!important;background:rgba(82,185,255,.12)!important;border-radius:4px!important;box-shadow:inset 0 0 0 1px rgba(230,248,255,.18)!important;pointer-events:none!important}\n#__vwb_group_before.fade{opacity:0;transition:opacity .16s ease}\n#__vwb_hover_box{position:fixed!important;pointer-events:none!important;z-index:2147483645!important;display:none;box-sizing:border-box!important;margin:0!important;padding:0!important;border:3px dashed #55b7ff!important;border-radius:4px!important;background:rgba(85,183,255,.055)!important;box-shadow:0 0 0 1px rgba(5,18,30,.92),inset 0 0 0 1px rgba(210,238,255,.15),0 0 16px rgba(85,183,255,.18)!important}\n#__vwb_preview_box{position:fixed!important;pointer-events:none!important;z-index:2147483646!important;display:none;box-sizing:border-box!important;margin:0!important;padding:0!important;border:3px dashed #65c2ff!important;border-radius:4px!important;background:rgba(72,179,255,.09)!important;box-shadow:0 0 0 1px rgba(4,15,25,.96),inset 0 0 0 1px rgba(225,245,255,.18),0 0 18px rgba(85,183,255,.25)!important}\n/* La sélection orange utilise le même plan que le survol bleu, sous les docks Zoom/URL. */\n#__vwb_box{position:fixed!important;pointer-events:none!important;z-index:2147483645!important;display:none;box-sizing:border-box!important;margin:0!important;padding:0!important;border:3px solid #ffad32!important;border-radius:4px!important;background:rgba(255,173,50,.035)!important;box-shadow:0 0 0 1px rgba(12,8,2,.92),inset 0 0 0 1px rgba(255,235,188,.18),0 0 18px rgba(255,173,50,.22)!important}\n#__vwb_box .h{position:absolute;width:8px;height:8px;background:#ffb84d;border:1px solid #111;border-radius:50%;pointer-events:none;transition:transform .11s ease,box-shadow .11s ease,background .11s ease,width .11s ease,height .11s ease}\n#__vwb_box .tl{left:-5px;top:-5px}#__vwb_box .tr{right:-5px;top:-5px}#__vwb_box .bl{left:-5px;bottom:-5px}#__vwb_box .br{right:-5px;bottom:-5px}\n#__vwb_box.__vwb_resize_ready .h{width:12px;height:12px;margin:-2px;pointer-events:auto;background:#ffb84d;box-shadow:0 0 0 3px rgba(255,184,77,.18),0 2px 10px rgba(0,0,0,.35)}\n#__vwb_box.__vwb_resize_ready .tl,#__vwb_box.__vwb_resize_ready .br{cursor:nwse-resize!important}\n#__vwb_box.__vwb_resize_ready .tr,#__vwb_box.__vwb_resize_ready .bl{cursor:nesw-resize!important}\n#__vwb_box.__vwb_resize_ready .h:hover,#__vwb_box.__vwb_resize_ready .h.__vwb_handle_hot{transform:scale(1.45);background:#fff1d4;box-shadow:0 0 0 4px rgba(255,184,77,.32),0 0 18px rgba(255,184,77,.72)}\n.__vwb_move_ready,.__vwb_move_ready *{cursor:grab!important}\n.__vwb_move_dragging,.__vwb_move_dragging *{cursor:grabbing!important}\n/* Curseur fiable : un seul état de geste, y compris au-dessus des overlays. */\nhtml.__vwb_alt_grab,html.__vwb_alt_grab body,html.__vwb_alt_grab body *{cursor:grab!important}\nhtml.__vwb_alt_dragging,html.__vwb_alt_dragging body,html.__vwb_alt_dragging body *{cursor:grabbing!important}\n.__vwb_resize_target,.__vwb_resize_target *{cursor:all-scroll!important}\n#__vwb_gesture_hint{position:fixed;z-index:2147483647;display:none;align-items:center;gap:7px;max-width:min(360px,calc(100vw - 20px));padding:7px 10px;border:1px solid #454c57;border-radius:9px;background:rgba(22,25,30,.96);color:#f6f7f9;box-shadow:0 8px 26px rgba(0,0,0,.35);font:11px -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;pointer-events:none;white-space:nowrap}\n#__vwb_gesture_hint .keys{font-weight:700;color:#ffca7a}#__vwb_gesture_hint .detail{color:#c9ced6;overflow:hidden;text-overflow:ellipsis}\n#__vwb_textbar{position:fixed;z-index:2147483647;display:none;align-items:center;gap:4px;padding:5px;background:#171a1f;border:1px solid #3d444e;border-radius:9px;box-shadow:0 8px 28px rgba(0,0,0,.35);font:12px -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;color:#fff}\n#__vwb_textbar button{color:#fff;background:#232830;border:1px solid #3d444e;border-radius:6px;padding:5px 7px;cursor:pointer;font:inherit;transition:background .14s ease,border-color .14s ease,color .14s ease,box-shadow .14s ease,transform .12s ease}\n#__vwb_textbar button:hover{background:#303741}\n#__vwb_textbar button[data-cmd].active{background:rgba(90,162,255,.24);border-color:#5aa2ff;color:#dcecff;box-shadow:inset 0 0 0 1px rgba(90,162,255,.18),0 0 0 1px rgba(90,162,255,.08)}\n#__vwb_textbar button[data-cmd].active:hover{background:rgba(90,162,255,.34);border-color:#7ab4ff}\n#__vwb_textbar button[data-cmd]:active{transform:translateY(1px)}\n#__vwb_textbar .drag{display:inline-flex;align-items:center;justify-content:center;width:24px;height:26px;margin:-2px 1px -2px -2px;border-radius:6px;color:#9ca6b3;cursor:grab;user-select:none;touch-action:none;font-size:14px;letter-spacing:-2px}\n#__vwb_textbar .drag:hover{background:#262c34;color:#e8edf3}\n#__vwb_textbar.dragging .drag{cursor:grabbing;background:#303741;color:#fff}\n#__vwb_textbar .sep{width:1px;height:22px;background:#3d444e;margin:0 2px}\n#__vwb_link_shield{position:fixed;z-index:2147483647;inset:0;display:none;background:rgba(4,6,9,.36);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);pointer-events:auto;cursor:not-allowed}\n#__vwb_link_shield.open{display:block}\n#__vwb_link_panel{position:fixed;z-index:2147483647;display:none;width:min(390px,calc(100vw - 16px));padding:10px;border:1px solid #46505d;border-radius:10px;background:rgba(17,20,25,.995);box-shadow:0 18px 56px rgba(0,0,0,.58);color:#eef3f8;font:11px/1.35 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif;pointer-events:auto}\n#__vwb_link_panel.open{display:block}#__vwb_link_panel .title{font-weight:760;font-size:12px;margin-bottom:3px}#__vwb_link_panel .help{color:#9fa9b6;margin-bottom:8px}\n#__vwb_link_panel .field{display:block;margin-top:8px;color:#c7d0da}#__vwb_link_panel .field>span{display:block;margin-bottom:4px;font-size:10px;color:#aeb8c5}#__vwb_link_panel input[type=text]{box-sizing:border-box;width:100%;height:30px;padding:5px 8px;border:1px solid #3e4753;border-radius:7px;background:#11151a;color:#f5f7fa;outline:none}#__vwb_link_panel input[type=text]:focus{border-color:#5aa2ff;box-shadow:0 0 0 2px rgba(90,162,255,.16)}\n#__vwb_link_panel .error{display:none;margin-top:8px;padding:6px 8px;border:1px solid rgba(255,105,105,.38);border-radius:7px;background:rgba(255,90,90,.08);color:#ffb0b0;line-height:1.4;white-space:normal;overflow-wrap:anywhere}#__vwb_link_panel .error.show{display:block}#__vwb_link_panel .row{display:flex;align-items:center;gap:7px;margin-top:8px}#__vwb_link_panel .row.actions{justify-content:flex-end}#__vwb_link_panel label{display:flex;align-items:center;gap:6px;color:#c7d0da}#__vwb_link_panel button{border:1px solid #3e4753;border-radius:7px;background:#252b33;color:#f4f6f8;padding:5px 8px;cursor:pointer}#__vwb_link_panel button.primary{border-color:#5aa2ff;background:rgba(90,162,255,.22)}#__vwb_link_panel button.danger{margin-right:auto;color:#ffaaaa;border-color:rgba(255,104,104,.42);background:rgba(255,104,104,.08)}\n#__vwb_root.__vwb_edit_off #__vwb_tabs{opacity:.52}#__vwb_root.__vwb_edit_off #__vwb_tabs button{cursor:default}#__vwb_root.__vwb_edit_off #__vwb_undo,#__vwb_root.__vwb_edit_off #__vwb_redo{opacity:.45}#__vwb_root.__vwb_edit_off #__vwb_search_control{opacity:1}#__vwb_root.__vwb_edit_off #__vwb_toggle{border-color:#656b75;background:#252a31;color:#d5d9df}#__vwb_root .__vwb_read_mode{padding:14px;border:1px dashed #3b434e;border-radius:8px;background:rgba(255,255,255,.025)}\n/* The legacy child-frame console remains as a capture compatibility layer only.\n   The visible console is rendered exclusively by the independent host DevTools. */\n#__vwb_console_panel,#__vwb_console_fab{display:none!important}\n\n/* 0.8.31 — Compact optical spacing while keeping dropdown arrows readable. */\n#__vwb_root #__vwb_pseudo,#__vwb_root #__vwb_media{padding-right:3px!important;min-width:0!important}\n#__vwb_zoom_dock.compact .vwb-zoom-compact{padding-right:4px!important;min-width:0!important;width:max-content!important}\n\n/* V0.8.30: deliberate multi-selection semantics and motion hints */\nhtml.__vwb_alt_move #__vwb_box .h,html.__vwb_alt_move #__vwb_box .edge{pointer-events:none!important}\n\n#__vwb_box:not(.__vwb_resize_interactive) .h,\n#__vwb_box:not(.__vwb_resize_interactive) .edge{display:none!important;pointer-events:none!important}\n#__vwb_box.__vwb_group_dragging{border:2px dashed #65c2ff!important;background:rgba(73,180,255,.13)!important;box-shadow:0 0 0 1px #08253d,inset 0 0 14px rgba(73,180,255,.14)!important}\n#__vwb_multi_boxes.__vwb_group_dragging .__vwb_multi_box{border:2px dashed #65c2ff!important;background:rgba(73,180,255,.13)!important;box-shadow:0 0 0 1px #08253d!important}\n#__vwb_multi_boxes.__vwb_group_dragging .tag{background:#1b4264!important;border-color:#65c2ff!important}\n/* V0.8.48 : lueur du secret, sans changer largeur, hauteur ni géométrie du badge. */\n#__vwb_brand_version{cursor:pointer!important;user-select:none!important;-webkit-user-select:none!important;box-shadow:0 0 0 1px rgba(105,185,255,var(--vwb-glow-ring,0)),0 0 15px 5px rgba(89,160,255,var(--vwb-glow-main,0)),0 0 32px 10px rgba(89,160,255,var(--vwb-glow-halo,0))!important;transition:background .16s ease,color .16s ease,border-color .16s ease,box-shadow .19s ease-out!important}\n/* La lueur est pilotée de 4 à 8 s par le minutage du survol, pas par un \":hover\" fragile. */\n#__vwb_brand_version:focus-visible{outline:2px solid #73baff;outline-offset:3px}\n#__vwb_root.__vwb_external_browser #__vwb_dom_search{display:none!important}\n#__vwb_root.__vwb_external_browser #__vwb_toggle{min-width:max-content!important;padding-inline:12px!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button .detail{white-space:normal!important;line-height:1.45!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button .path{white-space:normal!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button{min-height:52px!important}\n@media(prefers-reduced-motion:reduce){#__vwb_brand_version,#__vwb_brand_version.vwb-version-glowing{transition:none!important}}\n\n/* V0.8.23 */\n#__vwb_history_popup button.vwb-range-preview{background:#294868!important;border-color:#649cd3!important;box-shadow:inset 3px 0 0 #85bcff!important}\n#__vwb_copy_flash{position:fixed!important;z-index:2147483647!important;pointer-events:none!important;display:flex!important;flex-direction:column!important;gap:3px!important;max-width:280px!important;padding:9px 12px!important;border-radius:10px!important;border:1px solid #5b9ac5!important;background:rgba(20,35,50,.97)!important;color:#f4f9ff!important;box-shadow:0 10px 30px #0008!important;font:11px/1.4 -apple-system,BlinkMacSystemFont,sans-serif!important;opacity:0!important;transform:translateY(5px)!important;transition:opacity .18s ease,transform .18s ease!important}\n#__vwb_copy_flash.show{opacity:1!important;transform:translateY(0)!important}\n#__vwb_copy_flash small{display:block!important;max-width:256px!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;color:#b4cce5!important}\n#__vwb_root.collapsed #__vwb_resize_handle{display:flex!important;position:absolute!important;top:0!important;left:0!important;right:0!important;height:7px!important;opacity:0!important;z-index:5!important;cursor:ns-resize!important;pointer-events:auto!important}\n#__vwb_root.collapsed #__vwb_resize_handle span{opacity:0!important}\n#__vwb_root #__vwb_dom_search{min-width:32px!important;padding:5px 7px!important}\n#__vwb_dom_search_panel{position:fixed!important;z-index:2147483647!important;display:none!important;flex-direction:column!important;gap:7px!important;width:min(420px,calc(100vw - 22px))!important;max-height:min(410px,60vh)!important;border:1px solid #536d8c!important;border-radius:12px!important;padding:11px!important;background:rgba(17,24,34,.99)!important;color:#e9f1fb!important;box-shadow:0 18px 50px #0009!important;pointer-events:auto!important;font:12px -apple-system,BlinkMacSystemFont,sans-serif!important}\n#__vwb_dom_search_panel{display:flex!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateY(10px) scale(.98)!important;transform-origin:top left!important;transition:opacity .17s ease, transform .19s cubic-bezier(.16,.82,.28,1)!important}\n#__vwb_dom_search_panel.open{opacity:1!important;visibility:visible!important;pointer-events:auto!important;transform:translateY(0) scale(1)!important}\n#__vwb_dom_search_panel input{height:34px!important;padding:8px!important;border:1px solid #536d8c!important;border-radius:7px!important;background:#101720!important;color:white!important;outline:none!important}\n#__vwb_dom_search_results{overflow-y:auto!important;display:flex!important;flex-direction:column!important;gap:3px!important;min-height:30px!important}\n#__vwb_dom_search_results button{border:1px solid transparent!important;padding:9px!important;text-align:left!important;background:transparent!important;border-radius:7px!important;color:#dce8f9!important;cursor:pointer!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important}\n#__vwb_dom_search_results button:hover{border-color:#4c85bd!important;background:#263d57!important}\n\n\n/* V0.8.28 REV : huit poignées, mais aussi les quatre segments entiers\n   sont saisissables. Jamais de surface interactive sur le contenu. */\n#__vwb_box .h.t{left:50%;top:-5px;transform:translateX(-50%)}\n#__vwb_box .h.b{left:50%;bottom:-5px;transform:translateX(-50%)}\n#__vwb_box .h.l{left:-5px;top:50%;transform:translateY(-50%)}\n#__vwb_box .h.r{right:-5px;top:50%;transform:translateY(-50%)}\n#__vwb_box .edge{position:absolute!important;display:block!important;z-index:2!important;pointer-events:none!important;background:transparent!important}\n#__vwb_box .edge.top,#__vwb_box .edge.bottom{left:12px;right:12px;height:9px;cursor:ns-resize!important}\n#__vwb_box .edge.left,#__vwb_box .edge.right{top:12px;bottom:12px;width:9px;cursor:ew-resize!important}\n#__vwb_box .edge.top{top:-5px}#__vwb_box .edge.bottom{bottom:-5px}\n#__vwb_box .edge.left{left:-5px}#__vwb_box .edge.right{right:-5px}\n#__vwb_box.__vwb_resize_interactive .edge,#__vwb_box.__vwb_resize_interactive .h{pointer-events:auto!important}\n#__vwb_box .h{z-index:4!important;width:10px;height:10px;pointer-events:none!important}\n#__vwb_box.__vwb_resize_interactive .h{width:12px;height:12px;cursor:pointer!important}\n#__vwb_box.__vwb_resize_interactive .tl,#__vwb_box.__vwb_resize_interactive .br{cursor:nwse-resize!important}\n#__vwb_box.__vwb_resize_interactive .tr,#__vwb_box.__vwb_resize_interactive .bl{cursor:nesw-resize!important}\n#__vwb_box.__vwb_resize_interactive .t,#__vwb_box.__vwb_resize_interactive .b{cursor:ns-resize!important}\n#__vwb_box.__vwb_resize_interactive .l,#__vwb_box.__vwb_resize_interactive .r{cursor:ew-resize!important}\n#__vwb_box.__vwb_resize_interactive .h:hover,#__vwb_box.__vwb_resize_interactive .h.__vwb_handle_hot{background:#fff1d4!important;box-shadow:0 0 0 4px rgba(255,184,77,.32),0 0 18px rgba(255,184,77,.7)!important}\n#__vwb_box.__vwb_resize_interactive .h.t:hover,#__vwb_box.__vwb_resize_interactive .h.b:hover,\n#__vwb_box.__vwb_resize_interactive .h.t.__vwb_handle_hot,#__vwb_box.__vwb_resize_interactive .h.b.__vwb_handle_hot{transform:translateX(-50%) scale(1.4)!important}\n#__vwb_box.__vwb_resize_interactive .h.l:hover,#__vwb_box.__vwb_resize_interactive .h.r:hover,\n#__vwb_box.__vwb_resize_interactive .h.l.__vwb_handle_hot,#__vwb_box.__vwb_resize_interactive .h.r.__vwb_handle_hot{transform:translateY(-50%) scale(1.4)!important}\n/* Redonner un espace respirable entre la poignée haute et les breadcrumbs. */\n#__vwb_root.collapsed #__vwb_top{margin-top:0!important;height:60px!important;min-height:60px!important;max-height:60px!important;padding:15px 8px 7px!important;box-sizing:border-box!important;align-items:center!important}\n@media(max-width:900px){#__vwb_root.collapsed #__vwb_top{height:auto!important;max-height:none!important;min-height:60px!important}}\n\n/* V0.8.24 : poignée visible et accessible même en mode réduit. */\n#__vwb_root.collapsed #__vwb_resize_handle{opacity:1!important;top:0!important;height:12px!important;background:transparent!important}\n#__vwb_root.collapsed #__vwb_resize_handle span{opacity:.9!important;background:#8495ad!important;height:3px!important;width:46px!important}\n#__vwb_root.collapsed #__vwb_resize_handle:hover span,#__vwb_root.collapsed #__vwb_resize_handle.dragging span{width:72px!important;background:var(--vwb-accent)!important;opacity:1!important;box-shadow:0 0 8px rgba(90,162,255,.32)!important}\n#__vwb_root #__vwb_resize_handle.gesture-armed span,#__vwb_root.collapsed #__vwb_resize_handle.gesture-armed span{background:#4fd18b!important;opacity:1!important;box-shadow:0 0 9px rgba(79,209,139,.6)!important;width:76px!important}\n/* 0.8.34 — Bande de prise distincte, sans changement de taille ni de flux. */\n#__vwb_root #__vwb_resize_handle,#__vwb_root.collapsed #__vwb_resize_handle{height:12px!important;min-height:12px!important;background:rgba(142,157,178,.10)!important;border-bottom:1px solid rgba(142,157,178,.14)!important;border-radius:12px 12px 0 0!important;box-sizing:border-box!important}\n/* Même bande sombre, même prise et même mouvement dans les deux états. */\n#__vwb_root #__vwb_resize_handle span,#__vwb_root.collapsed #__vwb_resize_handle span{height:3px!important;width:46px!important;opacity:.9!important}\n#__vwb_root #__vwb_resize_handle:hover span,#__vwb_root #__vwb_resize_handle.dragging span,#__vwb_root.collapsed #__vwb_resize_handle:hover span,#__vwb_root.collapsed #__vwb_resize_handle.dragging span{width:72px!important;opacity:1!important;background:var(--vwb-accent)!important}\n#__vwb_root #__vwb_dom_search{display:inline-flex!important;flex:0 0 32px!important;width:32px!important;height:31px!important;min-width:32px!important;align-items:center!important;justify-content:center!important;margin-right:0!important;color:#a9cfff!important}\n#__vwb_root #__vwb_dom_search svg{width:21px!important;height:21px!important;fill:none!important;stroke:currentColor!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important}\n#__vwb_dom_search_panel{width:min(460px,calc(100vw - 16px))!important;max-height:min(460px,65vh)!important;min-height:180px!important;gap:9px!important}\n#__vwb_dom_search_panel .__vwb_dom_search_header{display:flex!important;justify-content:space-between!important;gap:8px!important;align-items:center!important}\n#__vwb_dom_search_panel #__vwb_dom_search_count{color:#8ea7c8!important;font-size:10px!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results{flex:1 1 auto!important;max-height:335px!important;min-height:100px!important;overscroll-behavior:contain!important;scrollbar-width:thin!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button{min-height:39px!important;white-space:normal!important;line-height:1.3!important;display:block!important;flex:0 0 auto!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button.active,\n#__vwb_dom_search_panel #__vwb_dom_search_results button[aria-selected=\"true\"]{background:#294767!important;border-color:#75aeef!important;box-shadow:inset 3px 0 0 #89bcff!important;color:#fff!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button.active .path{color:#fff!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button .path{font-size:11px!important;color:#eaf3ff!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;display:block!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button .detail{font-size:10px!important;color:#98b0c9!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;display:block!important;margin-top:2px!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results .empty{padding:12px!important;color:#a5b7ce!important}\n/* V0.8.25 — Recherche DOM alignée sur le menu de recherche des options. */\n#__vwb_dom_search_panel{border-color:#46505d!important;border-radius:13px!important;background:rgba(18,21,26,.98)!important;box-shadow:0 20px 70px rgba(0,0,0,.52)!important;backdrop-filter:blur(18px)!important;-webkit-backdrop-filter:blur(18px)!important;transform-origin:bottom left!important;transition:opacity .16s ease,transform .2s cubic-bezier(.16,.82,.28,1),visibility .2s!important}\n#__vwb_dom_search_panel .__vwb_dom_search_header{background:rgba(16,19,24,.8)!important;border-bottom:1px solid #303741!important;padding:2px 1px 9px!important;color:#fff!important}\n#__vwb_dom_search_panel input{border-color:#46505d!important;background:#151a22!important;border-radius:8px!important;color:#f5f7fa!important}\n#__vwb_dom_search_panel input:focus{border-color:#5aa2ff!important;box-shadow:0 0 0 2px rgba(90,162,255,.16)!important}\n#__vwb_dom_search_panel #__vwb_dom_search_results button.active,#__vwb_dom_search_panel #__vwb_dom_search_results button[aria-selected=\"true\"]{background:#294969!important;border-color:#72aaff!important;box-shadow:inset 3px 0 0 #8dbbff!important}\n#__vwb_page_menu button.vwb-menu-key-active{background:#2c4d6d!important;outline:1px solid #75aaff!important;outline-offset:-1px!important}\n\n/* V0.8.0: the preview frame is a real responsive viewport when DevTools dock.\n   Keep VWB controls reachable and prevent the action bar from overflowing. */\n@media(max-width:900px){#__vwb_top{flex-wrap:wrap;height:auto;max-height:none;flex-basis:auto}#__vwb_actions{flex:1 1 100%;width:100%;min-width:0;max-width:100%;overflow-x:auto;scrollbar-width:thin}#__vwb_breadcrumbs{flex:1;min-width:0;max-width:calc(100% - 150px)}#__vwb_shell{max-height:calc(100vh - 18px)}#__vwb_drawer{max-height:min(54vh,540px);overflow-y:auto}#__vwb_footer{max-height:26vh;overflow-y:auto}#__vwb_fields{grid-template-columns:repeat(2,minmax(130px,1fr))}#__vwb_fields .wide{grid-column:span 2}#__vwb_source{display:none}}\n@media(max-width:560px){#__vwb_fields{grid-template-columns:1fr}#__vwb_fields .wide{grid-column:span 1}#__vwb_top{flex-wrap:wrap}#__vwb_actions{width:100%;overflow-x:auto}#__vwb_search_control.open #__vwb_search_shell{width:min(290px,58vw);max-width:min(290px,58vw)}#__vwb_search_control.has-query:not(.open) #__vwb_search_shell{width:min(170px,42vw);max-width:min(170px,42vw)}}\n\n/* VWB 0.8.8 — modes, menus, contrôle uniforme et lisibilité. */\n#__vwb_root.__vwb_edit_off #__vwb_tabs{display:none!important}\n/* Édition OFF : les onglets et le footer sont masqués, mais leur hauteur est\n   réaffectée à la zone centrale pour conserver la hauteur TOTALE du panneau. */\n#__vwb_root.__vwb_edit_off #__vwb_drawer{max-height:calc(72vh + var(--vwb-hidden-chrome-height,0px))}\n@media(max-width:900px){#__vwb_root.__vwb_edit_off #__vwb_drawer{max-height:calc(min(54vh,540px) + var(--vwb-hidden-chrome-height,0px))}}\n#__vwb_fields .__vwb_read_hero{min-height:160px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:7px;text-align:center;background:linear-gradient(145deg,#181f29,#13171d);border:1px solid #344256;border-radius:12px;padding:19px 12px}\n#__vwb_fields .__vwb_read_icon{width:38px;height:38px;display:grid;place-items:center;border:1px solid #4f7096;border-radius:12px;color:#9ac9ff;background:#1d3045;font-size:22px}\n#__vwb_fields .__vwb_read_hero h3{font-size:14px;color:#f2f7ff;margin:3px 0 0}\n#__vwb_fields .__vwb_read_hero p{color:#a9b7ca;margin:0 auto 5px;line-height:1.5;max-width:540px}\n#__vwb_fields .__vwb_read_hero button{border:1px solid #568dc8;background:#263d58;color:#e9f3ff;padding:7px 14px;border-radius:8px}\n#__vwb_page_menu.__vwb_read_context{width:min(290px,calc(100vw - 14px))!important;padding:7px!important}\n#__vwb_page_menu.__vwb_read_context .vwb-pm-heading{border-radius:8px;padding:10px 12px}\n#__vwb_page_menu .__vwb_read_context_note{font-size:11px;line-height:1.5;color:#a9b8c9;padding:9px 11px}\n#__vwb_root #__vwb_top button{height:31px!important;min-height:31px!important;max-height:31px!important;line-height:18px!important;box-sizing:border-box!important;border-radius:8px!important}\n#__vwb_root #__vwb_toggle{width:93px!important;min-width:93px!important;max-width:93px!important;flex:0 0 93px!important;padding-inline:7px!important}\n#__vwb_root #__vwb_hide{min-width:63px!important}\n/* V0.8.24 : pas de marge négative entre contrôles ; réduire LEUR largeur interne. */\n#__vwb_root #__vwb_toggle{width:84px!important;min-width:84px!important;max-width:84px!important;flex:0 0 84px!important;margin-right:0!important;padding-inline:5px!important}\n#__vwb_root #__vwb_collapse{width:70px!important;min-width:70px!important;max-width:70px!important;flex:0 0 70px!important;padding-inline:4px!important}\n#__vwb_root #__vwb_tabs button{min-height:29px!important;max-height:29px!important}\n#__vwb_root .__vwb_raw_group{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr) auto;gap:8px;align-items:end}\n#__vwb_root .__vwb_raw_group label{display:flex;flex-direction:column;gap:5px;color:#b7c5d7;font-size:11px}\n#__vwb_root .__vwb_raw_group button{height:34px}\n#__vwb_fields .__vwb_label_text{cursor:default!important;user-select:none!important}\nhtml.__vwb_edit_on body,html.__vwb_edit_on body *{-webkit-user-select:none!important;user-select:none!important;}\nhtml.__vwb_edit_on body [contenteditable=\"true\"],html.__vwb_edit_on body [contenteditable=\"true\"] *{-webkit-user-select:text!important;user-select:text!important}\n@media(max-width:630px){#__vwb_root .__vwb_raw_group{grid-template-columns:1fr}#__vwb_root .__vwb_raw_group button{justify-self:start}}\n\n/* VWB 0.8.9 — correctifs ciblés (mode lecture, hauteur des sélecteurs et HTML avancé) */\n#__vwb_root.__vwb_edit_off #__vwb_footer{display:none!important}\n/* V0.8.11 : Avancé respecte la même hauteur redimensionnable/mémorisée que les autres onglets. */\n#__vwb_root.__vwb_advanced_compact #__vwb_fields{align-content:start!important}\n#__vwb_fields label[data-field-prop] > select,\n#__vwb_fields label[data-field-prop] > input,\n#__vwb_fields label[data-field-prop] .__vwb_control > select,\n#__vwb_fields label[data-field-prop] .__vwb_control > input{height:34px!important;min-height:34px!important;max-height:34px!important;box-sizing:border-box!important}\n#__vwb_fields label[data-field-prop] .__vwb_choice_control > select{flex:1 1 100%!important;width:100%!important;min-width:0!important;padding:6px 25px 6px 9px!important}\n#__vwb_fields label[data-field-prop] .__vwb_smart_select{height:34px!important;min-height:34px!important;max-height:34px!important;box-sizing:border-box!important}\n#__vwb_fields label[data-field-prop] .__vwb_smart_select_btn{height:34px!important;min-height:34px!important;max-height:34px!important;box-sizing:border-box!important;padding:6px 9px!important}\n#__vwb_fields label[data-field-prop] .__vwb_choice_control > .__vwb_smart_select{flex:1 1 100%!important;width:100%!important;min-width:0!important}\n#__vwb_fields label[data-field-prop] .__vwb_choice_control:not(.custom) > input{display:none!important}\n#__vwb_fields label[data-field-prop] .__vwb_numeric_control select[data-role=unit]{flex:0 0 77px!important;width:77px!important}\n#__vwb_root #__vwb_fields label:has(> textarea[data-html=inner]){margin-bottom:0!important;padding-bottom:0!important}\n#__vwb_root #__vwb_fields label:has(> textarea[data-html=inner]) + .full{margin-top:0!important}\n\n\n\n/* 0.8.44 TEST — retour visuel d'un clic SIMPLE sur la poignée.\n   S'éteint à l'expiration du délai existant de double-clic (340ms). */\n#__vwb_root #__vwb_resize_handle,#__vwb_root.collapsed #__vwb_resize_handle{\n  transition:background-color .14s ease-out,box-shadow .14s ease-out!important;\n}\n#__vwb_root #__vwb_resize_handle span,#__vwb_root.collapsed #__vwb_resize_handle span{\n  transition:width .12s ease,background-color .14s ease-out,box-shadow .14s ease-out!important;\n}\n#__vwb_root #__vwb_resize_handle.__vwb_click_glow,\n#__vwb_root.collapsed #__vwb_resize_handle.__vwb_click_glow{\n  background:rgba(70,151,243,.24)!important;\n  box-shadow:inset 0 0 0 1px rgba(116,187,255,.22),0 0 9px rgba(85,164,255,.21)!important;\n}\n#__vwb_root #__vwb_resize_handle.__vwb_click_glow span,\n#__vwb_root.collapsed #__vwb_resize_handle.__vwb_click_glow span{\n  width:72px!important;background:#91d4ff!important;\n  box-shadow:0 0 12px rgba(105,199,255,.82)!important;\n}\n\n#__vwb_root .__vwb_multi_delete_button{display:block;grid-column:1/-1;justify-self:start;border:1px solid rgba(255,104,104,.5)!important;background:rgba(255,104,104,.11)!important;color:#ffb3b3!important;padding:8px 12px!important;border-radius:9px!important;cursor:pointer}\n#__vwb_root .__vwb_multi_delete_button:hover{background:rgba(255,104,104,.19)!important}\n\n/* Address dock DEV — independent of zoom, aligned to VWB panel's left edge. */\n#__vwb_url_dock{position:fixed!important;z-index:2147483646!important;top:12px;left:10px;display:flex!important;align-items:center!important;height:42px!important;width:min(360px,var(--vwb-url-available,360px))!important;max-width:calc(100vw - 16px)!important;min-width:0!important;padding:5px 7px!important;box-sizing:border-box!important;color:#eaf2fc!important;background:rgba(20,25,33,.97)!important;border:1px solid #485a72!important;border-radius:12px!important;box-shadow:0 12px 34px #0008!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font:600 12px/1.25 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif!important;pointer-events:auto!important;overflow:hidden!important;transition:width .25s cubic-bezier(.16,.82,.28,1),opacity .2s ease,transform .25s cubic-bezier(.16,.82,.28,1)!important;transform-origin:left center!important}\n#__vwb_url_dock *,#__vwb_url_dock *::before,#__vwb_url_dock *::after{box-sizing:border-box!important;font:inherit!important;letter-spacing:normal!important;text-transform:none!important;}\n#__vwb_url_dock .vwb-url-full{display:flex!important;align-items:center!important;gap:6px!important;width:100%!important;height:100%!important;min-width:0!important;overflow:hidden!important;white-space:nowrap!important;opacity:1!important;pointer-events:auto!important;transform:translateX(0) scale(1)!important;transform-origin:left center!important;transition:opacity .15s ease,transform .25s ease!important}\n#__vwb_url_dock .vwb-url-symbol{font-size:18px!important;flex-shrink:0!important;color:#89baff!important}\n#__vwb_url_dock .vwb-url-value{display:block!important;flex:1!important;min-width:0!important;width:100%!important;height:29px!important;padding:3px 7px!important;border:1px solid #3d4b60!important;border-radius:7px!important;color:#d7e7fb!important;background:#202936!important;box-shadow:none!important;outline:none!important;font:500 11px/1.25 ui-monospace,SFMono-Regular,Menlo,monospace!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;cursor:text!important;pointer-events:auto!important;-webkit-user-select:text!important;user-select:text!important}\n#__vwb_url_dock .vwb-url-value:focus{border-color:#75aafa!important;outline:1px solid #75aafa!important}\n#__vwb_url_dock button{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 29px!important;width:29px!important;height:29px!important;padding:0!important;border:1px solid #3d4b60!important;border-radius:7px!important;background:#252e3d!important;color:#eaf2fc!important;cursor:pointer!important;white-space:nowrap!important}\n#__vwb_url_dock button:hover{background:#34445c!important;border-color:#77a9f1!important}\n#__vwb_url_dock button:focus-visible{outline:2px solid #6faaff!important;outline-offset:1px!important}\n/* DEV.42 — même profil d'animation que Zoom, symétrique depuis le bord gauche.\n   Garder les deux états dans le layout pour animer opacity + transform :\n   display:none supprimerait instantanément le contenu sans transition. */\n#__vwb_url_dock .vwb-url-compact{display:inline-flex!important;position:absolute!important;left:5px!important;top:5px!important;width:30px!important;height:30px!important;flex:0 0 30px!important;min-width:0!important;opacity:0!important;pointer-events:none!important;transform:translateX(10px) scale(.92)!important;transform-origin:left center!important;transition:opacity .17s ease,transform .25s ease!important}\n#__vwb_url_dock.compact{width:min(43px,var(--vwb-url-available,43px))!important;padding:5px!important}\n#__vwb_url_dock.compact .vwb-url-full{opacity:0!important;pointer-events:none!important;transform:translateX(-20px) scale(.87)!important}\n#__vwb_url_dock.compact .vwb-url-compact{opacity:1!important;pointer-events:auto!important;transform:translateX(0) scale(1)!important}\n#__vwb_url_dock.reattaching,#__vwb_url_dock.detaching{transition:top .34s cubic-bezier(.18,.8,.28,1),left .34s cubic-bezier(.18,.8,.28,1),width .25s ease!important}\n@media(prefers-reduced-motion:reduce){#__vwb_url_dock,#__vwb_url_dock *{transition:none!important}}\n\n/* VWB DEV.4 — gentle brand surprise, no layout or font changes */\n#__vwb_brand_name{display:inline!important;color:#f5f7fa!important;transition:color .15s ease!important;cursor:default!important}\n/* DEV.8 : animation des tooltips de docks identique à la DEV.6. */\n#__vwb_dock_tip{position:fixed!important;z-index:2147483647!important;pointer-events:none!important;max-width:min(460px,calc(100vw - 24px))!important;min-width:0!important;overflow-wrap:anywhere!important;padding:7px 10px!important;border-radius:9px!important;border:1px solid #547ba7!important;background:rgba(17,24,35,.98)!important;color:#ecf3ff!important;box-shadow:0 10px 32px rgba(0,0,0,.52)!important;font:600 11px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",sans-serif!important;white-space:normal!important;opacity:0!important;visibility:hidden!important;transform:translateY(6px) scale(.98)!important;transition:opacity .17s ease,transform .17s cubic-bezier(.16,.82,.28,1),visibility .17s!important}\n#__vwb_dock_tip.show{opacity:1!important;visibility:visible!important;transform:translateY(0) scale(1)!important}\n/* Width is not wasted on a decorative glyph; URL starts directly at the field. */\n#__vwb_url_dock .vwb-url-symbol{display:none!important}\n#__vwb_url_dock .vwb-url-full{gap:6px!important}\n\n/* DEV.6 : élastique appliqué à la hauteur visible du panneau (pas au trait). */\n#__vwb_root.__vwb_panel_elastic:not(.collapsed) #__vwb_drawer{min-height:0!important;overflow:hidden!important}\n#__vwb_root.collapsed.__vwb_panel_elastic #__vwb_shell{padding-top:var(--vwb-panel-elastic,0px)!important}\n#__vwb_root.__vwb_elastic_spring:not(.collapsed) #__vwb_drawer{transition:height .32s cubic-bezier(.17,.78,.27,1)!important}\n#__vwb_root.collapsed.__vwb_elastic_spring #__vwb_shell{transition:padding-top .32s cubic-bezier(.17,.78,.27,1)!important}\n/* DEV.8 : largeur INTERNE constante pour Édition ON, Édition OFF,\n   🔎 Inspecteur et 🌐 Navigateur. Aucun espace supplémentaire après Source. */\n#__vwb_root #__vwb_toggle{width:132px!important;min-width:132px!important;max-width:132px!important;flex:0 0 132px!important;box-sizing:border-box!important;padding-inline:10px!important;margin-left:0!important;margin-right:0!important;white-space:nowrap!important}\n\n/* DEV.11: a second drag must not be swallowed during collapse/expand.\n   Pointer capture still controls active drags; only the grip is interactive. */\n#__vwb_root.__vwb_transitioning #__vwb_resize_handle{pointer-events:auto!important}\n\n/* DEV.12: uninterrupted mouse/touch/pen capture on the resize grip. */\n#__vwb_root #__vwb_resize_handle{touch-action:none!important;user-select:none!important;-webkit-user-select:none!important}\n/* Navigation actions retain hover colors, but never float upwards. */\n#__vwb_root #__vwb_nav_back:hover,#__vwb_root #__vwb_nav_forward:hover,#__vwb_root #__vwb_nav_reload:hover{transform:none!important}\n\n\n/* DEV.14 — protection de l'éditeur si la prévisualisation VS Code est trop étroite OU basse.\n   Aucun contrôle ni état interne n'est démonté : tout revient au redimensionnement. */\n#__vwb_narrow_guard{display:none!important;}\n#__vwb_root.__vwb_narrow #__vwb_shell{\n  height:auto!important;min-height:0!important;max-height:calc(100vh - 18px)!important;\n  padding:0!important;overflow:hidden!important;\n}\n#__vwb_root.__vwb_narrow #__vwb_shell > :not(#__vwb_narrow_guard){display:none!important;pointer-events:none!important;}\n#__vwb_root.__vwb_narrow #__vwb_narrow_guard{\n  display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;\n  gap:10px!important;min-height:min(190px,calc(100dvh - 18px))!important;max-height:calc(100dvh - 18px)!important;overflow:hidden!important;padding:clamp(6px,2vh,20px) 18px!important;\n  text-align:center!important;pointer-events:auto!important;background:linear-gradient(145deg,#202834,#151a22)!important;\n  color:#eaf3ff!important;font:500 12px/1.45 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif!important;\n}\n#__vwb_narrow_guard .vwb-guard-illustration{display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;min-height:23px!important}\n#__vwb_narrow_guard .vwb-guard-illustration span{display:block!important;width:15px!important;height:16px!important;border:1px solid #6684ac!important;border-radius:4px!important;background:#30425b!important}\n#__vwb_narrow_guard .vwb-guard-illustration span:nth-child(2){height:22px!important;border-color:#81b2f4!important;background:#426b9b!important}\n#__vwb_narrow_guard strong{font-weight:750!important;color:#f5f9ff!important;font-size:15px!important;line-height:1.25!important;white-space:normal!important;overflow-wrap:normal!important}\n#__vwb_narrow_guard p{margin:0!important;color:#b9c8da!important;max-width:425px!important;white-space:normal!important}\n#__vwb_narrow_guard p.vwb-guard-direction{font-weight:650!important;color:#8fbfff!important}\n/* DEV.48: les docks restent accessibles dans la prévisualisation étroite. */\n@media(max-width:330px){#__vwb_root.__vwb_narrow #__vwb_narrow_guard{padding:16px 10px!important;gap:8px!important}#__vwb_narrow_guard strong{font-size:13px!important}#__vwb_narrow_guard p{font-size:11px!important}}\n/* Height-based guard remains legible even in a vertically crushed editor. */\n@media(max-height:290px){\n  #__vwb_root.__vwb_narrow #__vwb_narrow_guard{gap:5px!important;padding:8px 12px!important}\n  #__vwb_narrow_guard strong{font-size:13px!important}\n  #__vwb_narrow_guard p{font-size:11px!important;line-height:1.25!important}\n}\n@media(max-height:200px){\n  #__vwb_root.__vwb_narrow #__vwb_narrow_guard{gap:4px!important;padding:6px 9px!important}\n  #__vwb_narrow_guard .vwb-guard-illustration,#__vwb_narrow_guard p:not(.vwb-guard-direction){display:none!important}\n  #__vwb_narrow_guard strong{font-size:12px!important}\n  #__vwb_narrow_guard p.vwb-guard-direction{font-size:10px!important}\n}\n@media(max-height:98px){\n  #__vwb_root.__vwb_narrow #__vwb_narrow_guard{padding:3px 7px!important;gap:1px!important}\n  #__vwb_narrow_guard p.vwb-guard-direction{display:none!important}\n  #__vwb_narrow_guard strong{font-size:11px!important}\n}\n\n\n/* DEV.6 — transition visuelle lors du basculement en mode de sécurité.\n   La protection des actions est immédiate ; seul le rendu s'adoucit. */\n#__vwb_root.__vwb_narrow #__vwb_narrow_guard{animation:__vwb_guard_fade_in .2s cubic-bezier(.2,.8,.2,1) both!important}\n#__vwb_root.__vwb_guard_exiting #__vwb_narrow_guard{\n  display:flex!important;position:absolute!important;bottom:0!important;left:0!important;right:0!important;\n  flex-direction:column!important;align-items:center!important;justify-content:center!important;\n  min-height:min(190px,calc(100dvh - 18px))!important;max-height:calc(100dvh - 18px)!important;\n  padding:12px 18px!important;gap:10px!important;z-index:3!important;\n  pointer-events:none!important;background:linear-gradient(145deg,#202834,#151a22)!important;\n  color:#eaf3ff!important;text-align:center!important;\n  animation:__vwb_guard_fade_out .21s ease-in both!important\n}\n#__vwb_root.__vwb_guard_exiting #__vwb_shell > :not(#__vwb_narrow_guard){animation:__vwb_guard_content_in .19s ease-out both!important}\n@keyframes __vwb_guard_fade_in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}\n@keyframes __vwb_guard_fade_out{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(4px)}}\n@keyframes __vwb_guard_content_in{from{opacity:.55}to{opacity:1}}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_root.__vwb_narrow #__vwb_narrow_guard,\n  #__vwb_root.__vwb_guard_exiting #__vwb_narrow_guard,\n  #__vwb_root.__vwb_guard_exiting #__vwb_shell > :not(#__vwb_narrow_guard){animation:none!important}\n}\n\n/* L'inspecteur DOM peut rester sélectionné, mais ses calques ne doivent pas masquer le message. */\nhtml.__vwb_narrow_view #__vwb_box,html.__vwb_narrow_view #__vwb_hover_box,html.__vwb_narrow_view #__vwb_preview_box,html.__vwb_narrow_view #__vwb_group_before,html.__vwb_narrow_view #__vwb_before_box,html.__vwb_narrow_view #__vwb_hover_info{visibility:hidden!important;pointer-events:none!important}\n\n/* Zoom VWB: les cadres restent en coordonnées viewport. Éviter qu'à 20–75 %\n   les poignées (taille native) avalent les clics sur les petits éléments HTML. */\n#__vwb_box.__vwb_zoom_small_handles .h{width:var(--vwb-handle-size,6px)!important;height:var(--vwb-handle-size,6px)!important;margin:0!important}\n#__vwb_box.__vwb_zoom_small_handles .h.tl{left:calc(var(--vwb-handle-size,6px)/-2)!important;top:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.tr{right:calc(var(--vwb-handle-size,6px)/-2)!important;top:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.bl{left:calc(var(--vwb-handle-size,6px)/-2)!important;bottom:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.br{right:calc(var(--vwb-handle-size,6px)/-2)!important;bottom:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.t{top:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.b{bottom:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.l{left:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.r{right:calc(var(--vwb-handle-size,6px)/-2)!important}\n#__vwb_box.__vwb_zoom_small_handles .h:hover,#__vwb_box.__vwb_zoom_small_handles .h.__vwb_handle_hot{transform:none!important}\n#__vwb_box.__vwb_zoom_small_handles .h.t:hover,#__vwb_box.__vwb_zoom_small_handles .h.b:hover{transform:translateX(-50%)!important}\n#__vwb_box.__vwb_zoom_small_handles .h.l:hover,#__vwb_box.__vwb_zoom_small_handles .h.r:hover{transform:translateY(-50%)!important}\n/* À taille miniature (notamment 20 %), aucune prise ne doit cacher\n   la totalité de l'élément. Les champs CSS restent disponibles. */\n#__vwb_box.__vwb_zoom_tiny_selection .h,#__vwb_box.__vwb_zoom_tiny_selection .edge{display:none!important;pointer-events:none!important}\n\n/* DEV.20 — main de lien au survol ; main ouverte au maintien ; fermée seulement au déplacement. */\n#__vwb_tabs button[data-tab]{position:relative!important;flex-shrink:0!important;user-select:none!important;-webkit-user-select:none!important;cursor:pointer!important}\n#__vwb_tabs button.__vwb_tab_dragging{opacity:.58!important;cursor:grabbing!important;outline:1px dashed var(--vwb-accent)!important;outline-offset:-2px!important}\n#__vwb_tabs.__vwb_tabs_reordering,#__vwb_tabs.__vwb_tabs_reordering button{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}\n#__vwb_tabs button.__vwb_tab_drop_before::before,#__vwb_tabs button.__vwb_tab_drop_after::after{content:''!important;position:absolute!important;top:3px!important;bottom:3px!important;width:3px!important;border-radius:3px!important;background:#72bcff!important;box-shadow:0 0 0 1px #132e45,0 0 8px rgba(100,188,255,.7)!important;pointer-events:none!important;z-index:3!important}\n#__vwb_tabs button.__vwb_tab_drop_before::before{left:-3px!important}\n#__vwb_tabs button.__vwb_tab_drop_after::after{right:-3px!important}\n\n/* DEV.26 — tracé horaire et halo selon le délai choisi (400 ms par défaut).\n   Le curseur main ouverte n’apparaît que durant ce tracé et la phase armée. */\n#__vwb_tabs button.__vwb_tab_arming,#__vwb_tabs button.__vwb_tab_armed{\n  background:rgba(86,155,238,.08)!important;\n  cursor:grab!important;\n  transition:background-color .12s ease,box-shadow .12s ease!important;\n}\n#__vwb_tabs button.__vwb_tab_arming{\n  animation:__vwb_tab_charge_glow var(--vwb-category-arm-duration,400ms) ease-out both!important;\n}\n@keyframes __vwb_tab_charge_glow{\n  0%{box-shadow:0 0 0 0 rgba(92,175,255,0),0 0 0 rgba(92,175,255,0),inset 0 0 0 rgba(92,175,255,0)}\n  55%{box-shadow:0 0 0 1px rgba(92,175,255,.22),0 0 9px 2px rgba(92,175,255,.18),inset 0 0 6px rgba(92,175,255,.09)}\n  100%{box-shadow:0 0 0 1px rgba(92,175,255,.48),0 0 14px 3px rgba(92,175,255,.32),inset 0 0 9px rgba(92,175,255,.13)}\n}\n#__vwb_tabs button.__vwb_tab_armed{\n  box-shadow:0 0 0 1px rgba(92,175,255,.48),0 0 14px 3px rgba(92,175,255,.32),inset 0 0 9px rgba(92,175,255,.13)!important;\n}\n/* Les classes sur html préservent le curseur même hors de l'onglet pendant un geste. */\nhtml.__vwb_category_pressing,html.__vwb_category_pressing *{cursor:grab!important}\nhtml.__vwb_category_grabbing,html.__vwb_category_grabbing *{cursor:grabbing!important}\n/* Donner priorité aux états du geste sur le curseur de lien de l'onglet. */\nhtml.__vwb_category_pressing #__vwb_tabs button[data-tab]{cursor:grab!important}\nhtml.__vwb_category_grabbing #__vwb_tabs button[data-tab]{cursor:grabbing!important}\n#__vwb_tabs button svg.__vwb_tab_arm_outline{\n  position:absolute!important;inset:0!important;width:100%!important;height:100%!important;\n  overflow:visible!important;pointer-events:none!important;z-index:5!important;\n  filter:drop-shadow(0 0 3px rgba(92,175,255,.45))!important;\n}\n#__vwb_tabs button svg.__vwb_tab_arm_outline rect{\n  fill:none!important;stroke:#74bbff!important;stroke-width:2.5!important;\n  stroke-linecap:round!important;stroke-linejoin:round!important;\n  stroke-dasharray:100!important;stroke-dashoffset:0;\n}\n#__vwb_tabs button.__vwb_tab_arming svg.__vwb_tab_arm_outline rect{\n  animation:__vwb_tab_arm_trace var(--vwb-category-arm-duration,400ms) linear both!important;\n}\n@keyframes __vwb_tab_arm_trace{\n  from{stroke-dashoffset:100}\n  to{stroke-dashoffset:0}\n}\n#__vwb_tabs button.__vwb_tab_armed svg.__vwb_tab_arm_outline{\n  filter:drop-shadow(0 0 5px rgba(92,175,255,.65))!important;\n}\n#__vwb_tabs button.__vwb_tab_dragging{\n  transform:translateY(-1px) scale(1.025)!important;\n  cursor:grabbing!important;\n  box-shadow:0 0 0 1px rgba(92,175,255,.45),0 0 15px 3px rgba(92,175,255,.28),0 2px 8px rgba(78,151,246,.17)!important;\n}\n#__vwb_tabs button.__vwb_tab_drop_done{\n  animation:__vwb_tab_drop_pop .23s ease-out!important;\n}\n@keyframes __vwb_tab_drop_pop{\n  0%{box-shadow:0 0 0 0 rgba(101,184,255,.46)}\n  100%{box-shadow:0 0 0 5px rgba(101,184,255,0)}\n}\n\n/* DEV.27 — icônes CSS : placées dans chaque bouton, sans perturber son DnD. */\n#__vwb_root #__vwb_tabs button[data-tab]{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important}\n#__vwb_root #__vwb_tabs button[data-tab] .__vwb_tab_icon{width:15px!important;height:15px!important;min-width:15px!important;flex:0 0 15px!important;color:var(--vwb-muted)!important;opacity:.86!important;pointer-events:none!important}\n#__vwb_root #__vwb_tabs button[data-tab] .__vwb_tab_label{white-space:nowrap!important;pointer-events:none!important}\n#__vwb_root #__vwb_tabs button[data-tab]:hover .__vwb_tab_icon,#__vwb_root #__vwb_tabs button[data-tab].active .__vwb_tab_icon{color:var(--vwb-accent)!important;opacity:1!important}\n/* La poignée reste la couche ciblable sur toute sa largeur (modes ON/OFF). */\n#__vwb_root #__vwb_resize_handle,#__vwb_root.collapsed #__vwb_resize_handle{pointer-events:auto!important;isolation:isolate!important}\n#__vwb_root #__vwb_resize_handle span{pointer-events:none!important}\n\n/* DEV.28 — favoris CSS : étoile indépendante de !important, compatible avec les\n   propriétés inactives et le rendu des contrôles CSS existants. */\n#__vwb_fields label[data-field-prop] > .__vwb_label_text{padding-right:58px!important}\n#__vwb_fields label[data-field-prop] > .__vwb_favorite_btn{\n  position:absolute!important;top:0!important;right:29px!important;\n  display:inline-flex!important;align-items:center!important;justify-content:center!important;\n  min-width:24px!important;width:24px!important;max-width:24px!important;\n  min-height:19px!important;height:19px!important;max-height:19px!important;\n  padding:1px 3px!important;margin:0!important;border:1px solid #3f495c!important;\n  border-radius:5px!important;background:#171e29!important;color:#7c8798!important;\n  opacity:1!important;cursor:pointer!important;pointer-events:auto!important;z-index:2!important;\n}\n#__vwb_fields label[data-field-prop] > .__vwb_favorite_btn svg{width:14px!important;height:14px!important;pointer-events:none!important}\n#__vwb_fields label[data-field-prop] > .__vwb_favorite_btn:hover{color:#f8db9c!important;border-color:#b08c52!important}\n#__vwb_fields label[data-field-prop] > .__vwb_favorite_btn.active{color:#ffd37a!important;background:rgba(207,149,50,.16)!important;border-color:#ae8648!important}\n#__vwb_fields label[data-field-prop] > .__vwb_favorite_btn.active svg{fill:rgba(252,193,83,.46)!important}\n#__vwb_fields label.__vwb_field_inactive > .__vwb_favorite_btn{opacity:1!important;filter:none!important;cursor:pointer!important}\n#__vwb_fields .__vwb_favorites_empty{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;\n  gap:7px!important;padding:24px 15px!important;margin:4px 0!important;min-height:132px!important;\n  text-align:center;border:1px dashed #465367!important;border-radius:10px!important;\n  background:rgba(92,162,255,.035)!important;color:#ced8e6!important}\n#__vwb_fields .__vwb_favorites_empty strong{font-size:13px!important;color:#f4f7fa!important}\n#__vwb_fields .__vwb_favorites_empty span:not(.__vwb_favorites_empty_star){font-size:11px!important;color:var(--vwb-muted)!important;max-width:420px!important}\n#__vwb_fields .__vwb_favorites_empty_star{font-size:29px!important;color:#f0bc69!important;line-height:1!important}\n#__vwb_fields label.__vwb_favorite_item{padding-bottom:27px!important}\n#__vwb_fields label.__vwb_favorite_item .__vwb_favorite_sort{\n  display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:4px!important;\n  position:absolute!important;bottom:3px!important;right:3px!important;z-index:3!important;\n}\n#__vwb_fields label.__vwb_favorite_item .__vwb_favorite_sort button{\n  min-height:20px!important;height:20px!important;min-width:24px!important;\n  width:24px!important;max-width:24px!important;line-height:1!important;\n  padding:0!important;margin:0!important;border-radius:5px!important;\n  border:1px solid #3f495c!important;background:#1d2734!important;color:#a9c2df!important;\n  cursor:pointer!important;opacity:1!important;\n}\n#__vwb_fields label.__vwb_favorite_item .__vwb_favorite_sort button:disabled{opacity:.25!important;cursor:default!important}\n#__vwb_fields label.__vwb_favorite_item .__vwb_favorite_sort .__vwb_favorite_grip{cursor:grab!important;color:#94bbeb!important}\n#__vwb_fields label.__vwb_favorite_item.__vwb_favorite_dragging{outline:1px solid #67b3ff!important;opacity:.75!important}\n#__vwb_fields label.__vwb_favorite_item.__vwb_favorite_drop_target{outline:2px solid #71b9ff!important;outline-offset:1px!important;background:rgba(91,157,251,.10)!important}\n#__vwb_fields label.__vwb_favorite_item.__vwb_favorite_dragging .__vwb_favorite_grip{cursor:grabbing!important}\n\n/* DEV.29 — keep disabled zoom actions hoverable, reveal their explanations. */\n#__vwb_zoom_dock button[aria-disabled=\"true\"]{opacity:.43!important;cursor:not-allowed!important;}\n#__vwb_zoom_dock button[aria-disabled=\"true\"]:hover{background:#252e3d!important;border-color:#3d4b60!important;}\n/* Le bouton de reset reste toujours visuellement actif, y compris à 100 %. */\n/* VWB DEV.31 — logo de titre SVG vectoriel, même couleur/hovers que le nom. */\n#__vwb_root #__vwb_brand_name{\n  display:inline-flex!important;align-items:center!important;gap:5px!important;\n  white-space:nowrap!important;\n}\n#__vwb_root #__vwb_brand_logo{\n  display:block!important;width:19px!important;height:19px!important;\n  min-width:19px!important;flex:0 0 19px!important;\n  stroke:currentColor!important;pointer-events:none!important;\n  color:inherit!important;transition:color .15s ease!important;\n}\n#__vwb_root #__vwb_brand_name .__vwb_brand_label{white-space:nowrap!important;pointer-events:none!important}\n/* VWB DEV.32 — étoile Favoris : fondu 400 ms, maintien 200 ms, fondu 400 ms. */\n#__vwb_root #__vwb_tabs button[data-tab=\"Favoris\"] svg.__vwb_tab_icon .__vwb_favorite_flash_path{\n  opacity:0;stroke:#ffdc55!important;fill:rgba(255,205,56,.48)!important;\n  stroke-width:1.8!important;filter:drop-shadow(0 0 2px rgba(255,204,55,.9));\n  pointer-events:none!important;\n}\n@keyframes __vwb_favorite_icon_flash{\n  0%{opacity:0}\n  40%,60%{opacity:1}\n  100%{opacity:0}\n}\n#__vwb_root #__vwb_tabs button[data-tab=\"Favoris\"].__vwb_favorite_pulse svg.__vwb_tab_icon .__vwb_favorite_flash_path{\n  animation:__vwb_favorite_icon_flash 1000ms linear both!important;\n}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_root #__vwb_tabs button[data-tab=\"Favoris\"].__vwb_favorite_pulse svg.__vwb_tab_icon .__vwb_favorite_flash_path{animation:none!important}\n}\n\n/* DEV.33 : recherche consultative autorisée même édition OFF. */\n#__vwb_root.__vwb_edit_off #__vwb_search_toggle{opacity:1!important;cursor:pointer!important}\n#__vwb_search_panel.__vwb_search_readonly .__vwb_search_result{cursor:help!important}\n#__vwb_fields .__vwb_label_text{cursor:help!important}\n#__vwb_fields label[data-field-prop] > .__vwb_label_text:hover{color:#b9d9ff!important}\n\n/* DEV.41 — mirrored document mode, scoped inside the isolated VWB tree. */\n/* DEV.48: la protection étroite du panneau ne cache jamais les docks. */\n:host(.__vwb_narrow_view) #__vwb_box,:host(.__vwb_narrow_view) #__vwb_hover_box,:host(.__vwb_narrow_view) #__vwb_preview_box,:host(.__vwb_narrow_view) #__vwb_group_before,:host(.__vwb_narrow_view) #__vwb_before_box,:host(.__vwb_narrow_view) #__vwb_hover_info{visibility:hidden!important;pointer-events:none!important}\n:host(.__vwb_alt_move) #__vwb_box .h,:host(.__vwb_alt_move) #__vwb_box .edge{pointer-events:none!important}\n:host(.__vwb_category_pressing) #__vwb_tabs button[data-tab]{cursor:grab!important}\n:host(.__vwb_category_grabbing) #__vwb_tabs button[data-tab]{cursor:grabbing!important}\n:host(.__vwb_console_window_dragging) *, :host(.__vwb_category_grabbing) #__vwb_tabs *{cursor:grabbing!important}\n\n/* DEV.43 — sauvegardes / rechargements : la barre d'actions ne dépasse\n   pas le bord droit pendant la reconstitution des largeurs/onglets. */\n#__vwb_top{min-width:0!important;}\n#__vwb_actions{min-width:0!important;max-width:100%!important;flex:0 1 auto!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none!important;overscroll-behavior-x:contain!important;}\n#__vwb_actions::-webkit-scrollbar{display:none!important;}\n\n/* DEV.44 : zéro flash au premier affichage, même sur reload DevTools.\n   Le layout est mesurable alors que les éléments restent invisibles. */\n:host(.__vwb_booting) #__vwb_zoom_dock,:host(.__vwb_booting) #__vwb_url_dock{visibility:hidden!important;pointer-events:none!important;transition:none!important}\n:host(.__vwb_booting) #__vwb_zoom_dock *,:host(.__vwb_booting) #__vwb_url_dock *{transition:none!important}\n/* Largeur stable sur toutes les valeurs 20..400 %, aucun recalcul à l'insertion. */\n#__vwb_zoom_dock.compact{width:70px!important}\n/* Le libellé de départ a exactement la typographie du fil d'Ariane normal. */\n#__vwb_breadcrumbs > .__vwb_canvas_label{font-size:11px!important;line-height:1.2!important;font-weight:400!important;white-space:nowrap!important}\n\n/* Pendant le changement de mode du dock, ne jamais relancer le petit\n   translateY/scale de l'apparition. Les survols normaux le conservent. */\n#__vwb_action_tip.__vwb_dock_pinned{transition:none!important;transform:translateY(0) scale(1)!important}\n\n/* DEV.45 : mêmes dimensions de la progression à 35 % et du badge Prêt 100 %.\n   Le nom complet de la phase est consultable dans l'infobulle de diagnostic. */\n#__vwb_loading{box-sizing:border-box!important;position:relative!important;width:88px!important;min-width:88px!important;max-width:88px!important;height:22px!important;min-height:22px!important;max-height:22px!important;gap:4px!important;padding:2px 5px!important;font-size:10px!important;line-height:1!important;overflow:hidden!important}\n#__vwb_loading .spin{flex:0 0 9px!important}\n#__vwb_loading .label{flex:1 1 auto!important;max-width:none!important;min-width:0!important;white-space:nowrap!important}\n#__vwb_loading .percent{flex:0 0 34px!important;min-width:34px!important;font-size:10px!important}\n/* Le bouton Annuler occupe la place du spinner uniquement au survol :\n   l'état en cours reste aussi compact que « Prêt 100 % ». */\n#__vwb_loading .cancel{display:inline-flex!important;position:absolute!important;left:2px!important;top:1px!important;z-index:2!important;align-items:center!important;justify-content:center!important;flex:none!important;width:18px!important;min-width:18px!important;height:18px!important;font-size:14px!important;opacity:0!important;pointer-events:none!important}\n#__vwb_loading.cancelable:is(:hover,:focus-within) .cancel{opacity:1!important;pointer-events:auto!important}\n#__vwb_loading.cancelable:is(:hover,:focus-within) .spin{opacity:0!important}\n#__vwb_loading:not(.cancelable) .cancel{display:none!important}\n\n/* DEV.46 — Bouton de réaffichage : gabarit fixe au survol, tooltip hors du bouton. */\n#__vwb_fab{box-sizing:border-box!important;transform:none;transition:background-color .14s ease,border-color .14s ease!important;}\n#__vwb_fab:hover,#__vwb_fab:active{transform:none!important;scale:1!important;}\n#__vwb_fab_tooltip{position:fixed!important;z-index:2147483647!important;display:block!important;box-sizing:border-box!important;pointer-events:none!important;max-width:min(280px,calc(100vw - 16px))!important;white-space:nowrap!important;padding:7px 10px!important;border:1px solid #547ba7!important;border-radius:9px!important;background:rgba(17,24,35,.98)!important;color:#ecf3ff!important;box-shadow:0 10px 32px rgba(0,0,0,.52)!important;font:600 11px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",sans-serif!important;opacity:0!important;visibility:hidden!important;transition:opacity .16s ease,visibility .16s ease!important;transform:none!important;}\n#__vwb_fab_tooltip.show{opacity:1!important;visibility:visible!important;}\n\n/* DEV.48 — Dock responsive : sécurité de largeur et feedback non intrusif. */\n#__vwb_zoom_dock.__vwb_auto_compact,#__vwb_url_dock.__vwb_auto_compact{\n  --vwb-dock-safety:1;\n}\n/* La réduction automatique ne remplace jamais l'état choisi par l'utilisateur. */\n#__vwb_zoom_dock.__vwb_auto_compact.compact{width:70px!important}\n#__vwb_url_dock.__vwb_auto_compact.compact{width:43px!important}\n#__vwb_zoom_dock.__vwb_safety_enter,#__vwb_url_dock.__vwb_safety_enter{\n  animation:vwb-dock-safety-fade-in .33s ease-out 1 both!important;\n}\n#__vwb_zoom_dock.__vwb_safety_exit,#__vwb_url_dock.__vwb_safety_exit{\n  animation:vwb-dock-safety-fade-out .33s ease-out 1 both!important;\n}\n@keyframes vwb-dock-safety-fade-in{0%{opacity:.42}100%{opacity:1}}\n@keyframes vwb-dock-safety-fade-out{0%{opacity:.6}100%{opacity:1}}\n/* DEV.54 — le signal « espace insuffisant » doit dessiner le contour\n   COMPLET du bouton compact. Le pseudo-élément ::after de DEV.48 était\n   rétréci par Chromium à une sous-zone (souvent le seul « 100 % »).\n   Animer l'ombre du bouton lui-même respecte exactement sa boîte et\n   son border-radius, sans pseudo-élément, reflow ni décalage du dock. */\n#__vwb_zoom_dock button.vwb-dock-expand-denied,\n#__vwb_url_dock button.vwb-dock-expand-denied{\n  animation:vwb-dock-compact-denied-pulse 600ms linear 1 both!important;\n}\n@keyframes vwb-dock-compact-denied-pulse{\n  0%,100%{box-shadow:0 0 0 0 rgba(247,66,84,0),inset 0 0 0 0 rgba(246,64,83,0)}\n  50%{box-shadow:0 0 0 2px rgba(247,66,84,.78),inset 0 0 0 60px rgba(246,64,83,.18)}\n}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_zoom_dock.__vwb_safety_enter,#__vwb_zoom_dock.__vwb_safety_exit,\n  #__vwb_url_dock.__vwb_safety_enter,#__vwb_url_dock.__vwb_safety_exit{animation:none!important}\n}\n\n/* DEV.52 — catégories centrées uniquement quand les boutons tiennent. */\n#__vwb_tabs{justify-content:flex-start!important}\n#__vwb_tabs.__vwb_tabs_centered{justify-content:center!important}\n/* Lors d'un resize, ne PAS animer une largeur responsive intermédiaire.\n   La réduction manuelle conserve ses transitions et les fade de sécurité restent. */\n#__vwb_zoom_dock.__vwb_layout_snap,#__vwb_url_dock.__vwb_layout_snap{\n  transition:opacity .2s ease!important;\n}\n\n/* DEV.2 — L'éclairage et l'agrandissement concernent les huit points,\n   y compris les angles, les segments entiers et les sélections à faible zoom.\n   Conserver la translation des points médians pour ne pas les décentrer. */\n#__vwb_box.__vwb_resize_interactive .h:is(.tl,.tr,.bl,.br):is(:hover,.__vwb_handle_hot){transform:scale(1.45)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.t,.b):is(:hover,.__vwb_handle_hot){transform:translateX(-50%) scale(1.45)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.l,.r):is(:hover,.__vwb_handle_hot){transform:translateY(-50%) scale(1.45)!important}\n#__vwb_box.__vwb_zoom_small_handles.__vwb_resize_interactive .h:is(.tl,.tr,.bl,.br):is(:hover,.__vwb_handle_hot){transform:scale(1.2)!important}\n#__vwb_box.__vwb_zoom_small_handles.__vwb_resize_interactive .h:is(.t,.b):is(:hover,.__vwb_handle_hot){transform:translateX(-50%) scale(1.2)!important}\n#__vwb_box.__vwb_zoom_small_handles.__vwb_resize_interactive .h:is(.l,.r):is(:hover,.__vwb_handle_hot){transform:translateY(-50%) scale(1.2)!important}\n/* Une infobulle de dock ne doit pas hériter de la largeur shrink-to-fit\n   près du bord droit en fenêtre étroite (Windows / Webview Chromium). */\n#__vwb_action_tip{width:max-content!important;max-width:min(330px,calc(100vw - 16px))!important;overflow-wrap:break-word!important;word-break:normal!important}\n\n\n/* V1.1.1-dev.3 — points de redimensionnement réellement centrés sur le trait.\n   Le cadre fait 3px de bordure (border-box). Les absolute children ont pour\n   origine le bord INTERNE : décaler de 1.5px + demi-taille recentre les points\n   sur l'axe médian du trait. Ne jamais déplacer les ronds entre repos et drag. */\n#__vwb_box.__vwb_resize_interactive .h{\n  width:var(--vwb-handle-size,12px)!important;\n  height:var(--vwb-handle-size,12px)!important;\n  margin:0!important;\n  box-sizing:border-box!important;\n}\n#__vwb_box.__vwb_resize_interactive .h:is(.tl,.bl,.l){left:calc(-1.5px - var(--vwb-handle-size,12px) / 2)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.tr,.br,.r){right:calc(-1.5px - var(--vwb-handle-size,12px) / 2)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.tl,.tr,.t){top:calc(-1.5px - var(--vwb-handle-size,12px) / 2)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.bl,.br,.b){bottom:calc(-1.5px - var(--vwb-handle-size,12px) / 2)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.t,.b){left:50%!important;transform:translateX(-50%)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.l,.r){top:50%!important;transform:translateY(-50%)!important}\n/* Le bord ENTIER est une zone de survol : survoler n'importe quelle portion\n   du trait illumine / grossit le rond médian correspondant, sans cliquer. */\n#__vwb_box.__vwb_resize_interactive:has(.edge.top:hover) .h.t,\n#__vwb_box.__vwb_resize_interactive:has(.edge.bottom:hover) .h.b,\n#__vwb_box.__vwb_resize_interactive:has(.edge.left:hover) .h.l,\n#__vwb_box.__vwb_resize_interactive:has(.edge.right:hover) .h.r{\n  background:#fff1d4!important;\n  box-shadow:0 0 0 4px rgba(255,184,77,.32),0 0 18px rgba(255,184,77,.72)!important;\n}\n#__vwb_box.__vwb_resize_interactive .h:is(.tl,.tr,.bl,.br):is(:hover,.__vwb_handle_hot){transform:scale(1.45)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.t,.b):is(:hover,.__vwb_handle_hot),\n#__vwb_box.__vwb_resize_interactive:has(.edge.top:hover) .h.t,\n#__vwb_box.__vwb_resize_interactive:has(.edge.bottom:hover) .h.b{transform:translateX(-50%) scale(1.45)!important}\n#__vwb_box.__vwb_resize_interactive .h:is(.l,.r):is(:hover,.__vwb_handle_hot),\n#__vwb_box.__vwb_resize_interactive:has(.edge.left:hover) .h.l,\n#__vwb_box.__vwb_resize_interactive:has(.edge.right:hover) .h.r{transform:translateY(-50%) scale(1.45)!important}\n/* Pas de saut quand __vwb_resize_ready est ajouté à pointerdown. */\n#__vwb_box.__vwb_resize_ready .h{margin:0!important}\n/* Infobulles Zoom et URL : max-width inclut padding et border. */\n#__vwb_action_tip{box-sizing:border-box!important;width:max-content!important;max-width:calc(100vw - 16px)!important;min-width:0!important}\n/* Poignée de hauteur VWB : main ouverte au survol, fermée pendant la prise. */\n#__vwb_root #__vwb_resize_handle,#__vwb_root.collapsed #__vwb_resize_handle,\n#__vwb_root #__vwb_resize_handle span{cursor:grab!important}\n#__vwb_root #__vwb_resize_handle.dragging,#__vwb_root.collapsed #__vwb_resize_handle.dragging,\n#__vwb_root #__vwb_resize_handle.dragging span{cursor:grabbing!important}\nhtml.__vwb_menu_grabbing,html.__vwb_menu_grabbing body,\nhtml.__vwb_menu_grabbing body *{cursor:grabbing!important}\n:host(.__vwb_menu_grabbing),:host(.__vwb_menu_grabbing) *{cursor:grabbing!important}\n\n/* L'état enfoncé est distinct du seuil de mouvement : le curseur ferme\n   la main dès pointerdown, sans modifier l'animation du drag. */\n#__vwb_root #__vwb_resize_handle.__vwb_grip_pressed,\n#__vwb_root.collapsed #__vwb_resize_handle.__vwb_grip_pressed,\n#__vwb_root #__vwb_resize_handle.__vwb_grip_pressed span{cursor:grabbing!important}\n\n/* 1.1.1-dev.4 : grip maintenu enfoncé même après un mouvement horizontal. */\n#__vwb_root #__vwb_resize_handle.__vwb_grip_pressed span,\n#__vwb_root.collapsed #__vwb_resize_handle.__vwb_grip_pressed span{\n  width:72px!important;opacity:1!important;background:var(--vwb-accent)!important;\n  cursor:grabbing!important\n}\n:host(.__vwb_menu_grabbing) #__vwb_root,\n:host(.__vwb_menu_grabbing) #__vwb_root *,\n:host(.__vwb_menu_grabbing) #__vwb_action_tip{\n  cursor:grabbing!important\n}\n/* L'animation ne touche qu'au tracé, pas au rectangle de capture de la poignée. */\n#__vwb_root #__vwb_resize_handle span{pointer-events:none!important}\n#__vwb_root #__vwb_resize_handle.gesture-armed span,\n#__vwb_root.collapsed #__vwb_resize_handle.gesture-armed span{\n  outline:2px solid #4fd18b!important;outline-offset:2px!important;\n  box-shadow:0 0 0 5px rgba(79,209,139,.15),0 0 14px rgba(79,209,139,.65)!important;\n  animation:__vwb_ready_shake .42s ease-in-out infinite!important\n}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_root #__vwb_resize_handle.gesture-armed span,\n  #__vwb_root.collapsed #__vwb_resize_handle.gesture-armed span{animation:none!important}\n}\n\n/* DEV.5 — Poignée : couleur verte sans bordure/halo au seuil de bascule. */\n#__vwb_root #__vwb_resize_handle.gesture-armed span,\n#__vwb_root.collapsed #__vwb_resize_handle.gesture-armed span{\n  background:#4fd18b!important;outline:none!important;box-shadow:none!important;\n  animation:__vwb_ready_shake .42s ease-in-out infinite!important\n}\n@media(prefers-reduced-motion:reduce){\n  #__vwb_root #__vwb_resize_handle.gesture-armed span,\n  #__vwb_root.collapsed #__vwb_resize_handle.gesture-armed span{animation:none!important}\n}\n/* DEV.5 — main fermée dès que la catégorie devient déplaçable. */\n#__vwb_tabs button.__vwb_tab_ready_to_drag,\n#__vwb_tabs button.__vwb_tab_ready_to_drag *{cursor:grabbing!important}\n/* DEV.6 — Survol et menus des catégories, cohérents avec les actions VWB. */\n#__vwb_category_tip,#__vwb_category_menu{\n  box-sizing:border-box!important;position:fixed!important;z-index:2147483647!important;\n  max-width:calc(100vw - 16px)!important;min-width:0!important;\n  color:#eaf2ff!important;background:linear-gradient(155deg,rgba(31,43,60,.985),rgba(15,22,33,.985))!important;\n  border:1px solid #526d90!important;border-radius:10px!important;\n  box-shadow:0 13px 38px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.07)!important;\n  font:500 11px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif!important;\n  -webkit-user-select:none!important;user-select:none!important;\n  backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important\n}\n#__vwb_category_tip{\n  display:block!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;\n  width:250px!important;padding:10px 12px!important;text-align:center!important;\n  transform:translateY(5px) scale(.98)!important;\n  transition:opacity .17s ease,transform .17s ease,visibility .17s!important\n}\n#__vwb_category_tip.show{visibility:visible!important;opacity:1!important;transform:translateY(0) scale(1)!important}\n#__vwb_category_tip strong{display:block!important;font-size:12px!important;margin-bottom:4px!important;color:#f4f8ff!important;text-align:center!important}\n#__vwb_category_tip div{color:#b5c4d8!important;overflow-wrap:anywhere!important;text-align:center!important}\n#__vwb_category_menu{display:none!important;width:278px!important;max-height:calc(100dvh - 16px)!important;overflow-y:auto!important;padding:6px!important;pointer-events:auto!important;scrollbar-width:thin;scrollbar-color:#485b72 transparent}\n#__vwb_category_menu.open{display:block!important;animation:__vwb_category_menu_in .17s cubic-bezier(.16,1,.3,1) both!important}\n#__vwb_category_menu.closing{display:block!important;pointer-events:none!important;animation:__vwb_category_menu_out .17s ease-in both!important}\n@keyframes __vwb_category_menu_in{from{opacity:0;transform:translateY(6px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}\n@keyframes __vwb_category_menu_out{from{opacity:1;transform:translateY(0) scale(1)}to{opacity:0;transform:translateY(6px) scale(.985)}}\n#__vwb_category_menu .__vwb_category_menu_header{display:flex!important;align-items:center!important;gap:9px!important;min-height:55px!important;padding:7px 8px 8px!important;background:rgba(97,133,182,.08)!important;border-radius:7px!important;border-bottom:1px solid #344152!important;margin-bottom:4px!important}\n#__vwb_category_menu .__vwb_category_menu_mark{box-sizing:border-box!important;display:grid!important;place-items:center!important;flex:0 0 29px!important;height:29px!important;border:1px solid #3e5a7f!important;background:#24344a!important;border-radius:8px!important;color:#a8ceff!important;font-size:16px!important}\n#__vwb_category_menu .__vwb_category_menu_mark svg{width:16px!important;height:16px!important;display:block!important;fill:none!important;stroke:currentColor!important}\n#__vwb_category_menu .__vwb_category_menu_header_text{min-width:0!important;flex:1 1 auto!important;text-align:center!important}\n#__vwb_category_menu .__vwb_category_menu_title{font-size:10px!important;font-weight:550!important;letter-spacing:normal!important;color:#97aac1!important;margin:0 0 3px!important}\n#__vwb_category_menu .__vwb_category_menu_name{display:block!important;font-size:12px!important;font-weight:750!important;color:#f0f7ff!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}\n#__vwb_category_menu .__vwb_category_menu_position{box-sizing:border-box!important;flex:0 0 auto!important;padding:3px 6px!important;border-radius:6px!important;border:1px solid #344b68!important;background:#202e41!important;color:#a9c8eb!important;font-size:10px!important;font-variant-numeric:tabular-nums!important}\n#__vwb_category_menu .__vwb_category_menu_group{font-size:9px!important;color:#94a9c1!important;font-weight:760!important;letter-spacing:.07em!important;padding:8px 8px 4px!important;text-align:center!important}\n#__vwb_category_menu button{display:flex!important;align-items:center!important;gap:9px!important;\n  box-sizing:border-box!important;width:100%!important;min-height:32px!important;padding:6px 9px!important;\n  border:1px solid transparent!important;border-radius:7px!important;text-align:left!important;background:transparent!important;\n  color:#e2eaf5!important;font:550 11px/1.3 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",\"Segoe UI\",sans-serif!important;cursor:pointer!important;\n  transition:background .12s ease,border-color .12s ease,color .12s ease!important}\n#__vwb_category_menu button:hover:not(:disabled),#__vwb_category_menu button:focus-visible{background:#29374b!important;border-color:#45618a!important;color:#fff!important;outline:none!important}\n#__vwb_category_menu button:disabled{opacity:.34!important;cursor:default!important}\n#__vwb_category_menu .__vwb_category_menu_icon{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:19px!important;flex:0 0 19px!important;color:#95c4ff!important;font-size:15px!important}\n#__vwb_category_menu .__vwb_category_menu_action{min-width:0!important;flex:1!important;text-align:center!important;padding-right:28px!important}\n#__vwb_category_menu .__vwb_category_menu_separator{height:1px!important;margin:6px 6px 2px!important;background:#344156!important}\n@media(prefers-reduced-motion:reduce){#__vwb_category_tip{transition:none!important;transform:none!important}#__vwb_category_menu.open,#__vwb_category_menu.closing{animation:none!important}}\n\n/* 1.1.1-dev.6 hotfix : la barre de texte flottante doit capter la souris,\n   même si l'hôte Shadow DOM est globalement pointer-transparent. */\n#__vwb_textbar{pointer-events:auto!important}\n#__vwb_textbar #__vwb_text_drag{pointer-events:auto!important;cursor:grab!important}\n#__vwb_textbar.dragging,#__vwb_textbar.dragging *,\n#__vwb_textbar.dragging #__vwb_text_drag{cursor:grabbing!important}\n#__vwb_textbar #__vwb_text_drag:hover{background:#303741!important;color:#fff!important}\n/* Uniformiser les titres HTML et HTML interne avec les titres des propriétés CSS. */\n#__vwb_fields .__vwb_html_label_text{cursor:help!important;user-select:none!important;transition:color .14s ease!important}\n#__vwb_fields .__vwb_html_label_text:hover{color:#b9d9ff!important}\n\n/* V1.1.1 STABLE — opacite globale des trois surfaces, reglage accessible. */\n#__vwb_root,#__vwb_zoom_dock,#__vwb_url_dock{transition:opacity .18s ease!important}\n#__vwb_root.__vwb_ui_fully_transparent #__vwb_shell,#__vwb_zoom_dock.__vwb_ui_fully_transparent,#__vwb_url_dock.__vwb_ui_fully_transparent{pointer-events:none!important}\n#__vwb_root #__vwb_opacity_toggle{min-width:31px!important;width:31px!important;height:30px!important;padding:4px!important;font-size:19px!important;line-height:1!important;flex:none!important}\n#__vwb_root #__vwb_opacity_toggle:hover,#__vwb_root #__vwb_opacity_toggle[aria-expanded=\"true\"]{border-color:var(--vwb-accent)!important;color:#b6d8ff!important}\n#__vwb_opacity_panel{position:fixed!important;z-index:2147483647!important;width:244px!important;max-width:calc(100vw - 16px)!important;padding:13px 13px 12px!important;border:1px solid #55749c!important;border-radius:12px!important;background:#19212e!important;color:#eef4ff!important;font:12px/1.4 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",sans-serif!important;box-shadow:0 16px 42px rgba(0,0,0,.55)!important;pointer-events:none!important;visibility:hidden!important;opacity:0!important;transform:translateY(6px) scale(.98)!important;transition:opacity .18s ease,transform .18s cubic-bezier(.16,.82,.28,1),visibility .18s!important}\n#__vwb_opacity_panel.open{pointer-events:auto!important;visibility:visible!important;opacity:1!important;transform:translateY(0) scale(1)!important}\n#__vwb_opacity_panel .vwb-opacity-head{display:flex!important;justify-content:space-between!important;align-items:center!important;gap:8px!important}\n#__vwb_opacity_panel strong{font-weight:700!important;color:#eaf3ff!important}\n#__vwb_opacity_panel .vwb-opacity-close{width:25px!important;height:25px!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;border:1px solid #465a76!important;border-radius:7px!important;color:#d8e7fc!important;background:#263247!important;cursor:pointer!important;font-size:17px!important}\n#__vwb_opacity_panel p{margin:4px 0 12px!important;color:#aebfd5!important;font-size:11px!important}\n#__vwb_opacity_panel .vwb-opacity-current{display:flex!important;justify-content:space-between!important;align-items:center!important;margin-bottom:8px!important;color:#bac8d9!important}\n#__vwb_opacity_panel #__vwb_opacity_range{display:block!important;width:100%!important;height:6px!important;margin:10px 0 13px!important;accent-color:#6aaaff!important;cursor:pointer!important}\n#__vwb_opacity_panel #__vwb_opacity_range:focus-visible{outline:2px solid #87bbff!important;outline-offset:6px!important}\n#__vwb_opacity_panel .vwb-opacity-marks{display:flex!important;justify-content:space-between!important;gap:1px!important;font-size:10px!important;color:#c6d5ec!important;white-space:nowrap!important}\n#__vwb_opacity_recovery{position:fixed!important;z-index:2147483647!important;display:none!important;align-items:center!important;justify-content:center!important;min-width:188px!important;padding:8px 12px!important;border:1px solid #76b8ff!important;border-radius:10px!important;background:#1c2b40!important;color:#f3f8ff!important;font:600 11px/1.2 -apple-system,BlinkMacSystemFont,\"SF Pro Text\",sans-serif!important;box-shadow:0 9px 23px rgba(0,0,0,.46)!important;cursor:pointer!important;pointer-events:auto!important}\n#__vwb_opacity_recovery.show{display:inline-flex!important}\n#__vwb_opacity_recovery:hover{background:#294365!important}\n@media(prefers-reduced-motion:reduce){#__vwb_root,#__vwb_zoom_dock,#__vwb_url_dock,#__vwb_opacity_panel{transition:none!important}}\n\n#__vwb_root.__vwb_ui_fully_transparent #__vwb_shell *,#__vwb_zoom_dock.__vwb_ui_fully_transparent *,#__vwb_url_dock.__vwb_ui_fully_transparent *{pointer-events:none!important}\n";
  const EXTERNAL_BROWSER = !!CONFIG.externalBrowser;
  const INSPECT_ONLY = !!CONFIG.externalReadOnly && !EXTERNAL_BROWSER;
  const EXTERNAL_READONLY = !!CONFIG.externalReadOnly || EXTERNAL_BROWSER;
  const SAVED_EDIT_MODE = sessionStorage.getItem('__vwb_edit_mode');
  const SAVED_TAB = sessionStorage.getItem('__vwb_tab') || 'Essentiel';
  const SAVED_PSEUDO = sessionStorage.getItem('__vwb_pseudo') || '';
  const SAVED_MEDIA = sessionStorage.getItem('__vwb_media') || '';
  const SAVED_SEARCH_QUERY = sessionStorage.getItem('__vwb_search_query') || '';
  function loadStringArray(key){try{const v=JSON.parse(sessionStorage.getItem(key)||'[]');return Array.isArray(v)?v.map(String):[];}catch(_){return[];}}
  const SAVED_SEARCH_INCLUDED = loadStringArray('__vwb_search_included');
  const SAVED_SEARCH_EXCLUDED = loadStringArray('__vwb_search_excluded');
  const SAVED_COLLAPSED = sessionStorage.getItem('__vwb_collapsed') === '1';
  // La visibilité du panneau est une décision explicite de l'utilisateur, pas un état transitoire du DOM.
  let SAVED_PANEL_HIDDEN=false;
  try{SAVED_PANEL_HIDDEN=(localStorage.getItem('__vwb_panel_hidden_v1')||sessionStorage.getItem('__vwb_panel_hidden_v1'))==='1';}catch(_){try{SAVED_PANEL_HIDDEN=sessionStorage.getItem('__vwb_panel_hidden_v1')==='1';}catch(__){}}
  const STATE = {
    selected:null, selection:[], selector:'', nodeId:'', edit:EXTERNAL_READONLY?false:SAVED_EDIT_MODE!=='0', lastVersion:null, dragging:false, resizing:false,
    sx:0, sy:0, startLeft:0, startTop:0, startWidth:0, startHeight:0, startPosition:'static', beforeRect:null,
    altHeld:false, shiftHeld:false, hoveredSelected:false, resizeCorner:'', suppressNextClick:false, gestureX:0, gestureY:0, liveHoverTarget:null,
    emptyReason:'', tab:SAVED_TAB, pseudo:SAVED_PSEUDO, media:SAVED_MEDIA, hidden:SAVED_PANEL_HIDDEN,
    preview:{}, textEditing:false, textOriginal:'', savedTextRange:null, linkEditingAnchor:null, commitTimers:new Map(), lastSource:null, menuResizing:false, crumbTarget:null, childExplorerTarget:null,
    authoredCache:new Map(), ruleSourceCache:new Map(), invalidValues:new Map(),
    searchOpen:false, searchCategories:new Set(SAVED_SEARCH_INCLUDED), searchExcludedCategories:new Set(SAVED_SEARCH_EXCLUDED), searchMatches:[], searchActiveIndex:0, searchFrame:0,
    textbarManual:false, textbarDragging:false, lassoPending:false, lassoActive:false, lassoAdditive:false, lassoAllLevels:false, lassoStartX:0, lassoStartY:0, lassoPointerId:null, lassoPreview:[], lassoPreviewFrame:0, lassoX:0, lassoY:0, clickCycle:null,
    hoverInfoTarget:null,hoverInfoTimer:null,hoverInfoX:0,hoverInfoY:0,previewOverlayTarget:null,collapseAnimation:null,hideAnimation:null,fabDragging:false
  };
  const IS_MAC = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
  // Routage clavier partagé : préserver le presse-papiers, la sélection et
  // l'historique natifs lorsqu'un utilisateur écrit dans un champ (site ou VWB).
  function vwbKeyboardTarget(e){
    const path=typeof e?.composedPath==='function'?e.composedPath():[];
    return path.find(node=>node&&node.nodeType===1) || (e&&e.target&&e.target.nodeType===1?e.target:null) || (document.activeElement?.nodeType===1?document.activeElement:null);
  }
  function vwbKeyboardTextTarget(e){
    let el=vwbKeyboardTarget(e);
    while(el&&el.nodeType===1){
      if(el.isContentEditable)return true;
      const tag=el.tagName?.toLowerCase();
      if(tag==='textarea'||tag==='select')return true;
      if(tag==='input'){
        const type=String(el.getAttribute('type')||'text').toLowerCase();
        if(!['button','submit','reset','checkbox','radio','file','image','range','color','hidden'].includes(type))return true;
      }
      if(el.getAttribute('role')==='textbox'||el.getAttribute('role')==='searchbox')return true;
      el=el.parentElement;
    }
    return false;
  }
  function vwbKeyboardInUi(e){const target=vwbKeyboardTarget(e);return !!(target&&typeof isBuilder==='function'&&isBuilder(target));}
  function vwbKeyboardModalOpen(){
    return !!(typeof confirmDialog!=='undefined'&&confirmDialog.classList.contains('open')
      ||typeof externalNavDialog!=='undefined'&&externalNavDialog.classList.contains('open')
      ||typeof linkPanel!=='undefined'&&linkPanel.classList.contains('open'));
  }
  function vwbKeyboardPageSurface(e){
    return !e.defaultPrevented&&!e.isComposing&&!vwbKeyboardTextTarget(e)&&!vwbKeyboardInUi(e)&&!vwbKeyboardModalOpen();
  }
  // macOS / VS Code : le menu système peut exécuter Copier/Coller sur la
  // Webview parente plutôt que sur l'iframe qui possède le vrai focus.
  // https://github.com/microsoft/vscode/issues/129178
  // Uniquement dans la prévisualisation locale VWB, jamais sur une page
  // externe ni dans un navigateur autonome.
  const VWB_MAC_NESTED_CLIPBOARD=IS_MAC&&!EXTERNAL_READONLY&&window.parent!==window;
  let vwbPasteSerial=0;
  const vwbPendingPastes=new Map();
  function vwbClipboardTextControl(target){
    for(let el=target;el&&el.nodeType===1;el=el.parentElement){
      const tag=el.tagName.toLowerCase();
      if(tag==='textarea')return el;
      if(tag==='input'&&/^(text|search|url|tel|email|password|number)$/i.test(el.type||'text'))return el;
      if(el.isContentEditable)return el;
      if(el.getAttribute('role')==='textbox'||el.getAttribute('role')==='searchbox')return el;
    }
    return null;
  }
  function vwbClipboardSelectionText(target){
    if(target&&(target.tagName==='INPUT'||target.tagName==='TEXTAREA')){
      try {return target.value.substring(target.selectionStart,target.selectionEnd);}catch(_) {return '';}
    }
    return String(window.getSelection()?.toString()||'');
  }
  function vwbClipboardRangeSnapshot(target){
    const field=target&&(target.tagName==='INPUT'||target.tagName==='TEXTAREA');
    if(field){
      try{return {target:target,start:target.selectionStart,end:target.selectionEnd};}catch(_){}
    }
    const sel=window.getSelection();
    return {target:target,range:sel&&sel.rangeCount?sel.getRangeAt(0).cloneRange():null};
  }
  function vwbClipboardRestoreSnapshot(snapshot){
    if(!snapshot?.target?.isConnected)return false;
    const t=snapshot.target;
    try{t.focus({preventScroll:true});}catch(_){try{t.focus();}catch(__){}}
    if(Number.isInteger(snapshot.start)&&Number.isInteger(snapshot.end)){
      try{t.setSelectionRange(snapshot.start,snapshot.end);}catch(_){}
    }else if(snapshot.range){
      const sel=window.getSelection();
      try{sel.removeAllRanges();sel.addRange(snapshot.range);}catch(_){}
    }
    return true;
  }
  function vwbClipboardInsertText(snapshot,value){
    const str=String(value==null?'':value);
    if(!vwbClipboardRestoreSnapshot(snapshot)||snapshot.target.readOnly||snapshot.target.disabled)return false;
    if(!str)return true;
    // insertText préserve autant que possible les événements input et l'Undo natif.
    try{if(document.execCommand('insertText',false,str))return true;}catch(_){}
    const el=snapshot.target;
    if((el.tagName==='INPUT'||el.tagName==='TEXTAREA')&&typeof el.setRangeText==='function'){
      try{el.setRangeText(str,el.selectionStart,el.selectionEnd,'end');
        el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste',data:str}));return true;
      }catch(_){}
    }
    return false;
  }
  function vwbClipboardRequestHostPaste(snapshot){
    // Seul un véritable geste clavier déclenche ce chemin. L'hôte demande
    // ensuite confirmation à l'utilisateur AVANT de lire le presse-papiers :
    // un script du site ne peut pas demander une lecture silencieuse.
    const id=++vwbPasteSerial;
    const timer=setTimeout(function(){vwbPendingPastes.delete(id);},30000);
    vwbPendingPastes.set(id,{snapshot:snapshot,timer:timer});
    try{window.parent.postMessage({__vwbHost:'clipboard-paste',id:id},'*');}
    catch(_){clearTimeout(timer);vwbPendingPastes.delete(id);}
  }
  window.addEventListener('message',function(event){
    if(event.source!==window.parent||event.data?.__vwbHostCommand!=='clipboard-paste-result')return;
    const result=event.data;
    const pending=vwbPendingPastes.get(result.id);
    if(!pending)return;
    clearTimeout(pending.timer);vwbPendingPastes.delete(result.id);
    if(result.ok){vwbClipboardInsertText(pending.snapshot,result.value);}
    else if(result.error&&typeof notice!=='undefined')notice.textContent='Collage annulé ou indisponible : '+String(result.error).slice(0,120);
  });
  function vwbClipboardSelectAll(target){
    if(target&&(target.tagName==='INPUT'||target.tagName==='TEXTAREA')){
      try{target.select();return true;}catch(_){}
    }
    if(target?.isContentEditable){
      try{const r=document.createRange();r.selectNodeContents(target);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);return true;}catch(_){}
    }
    // En édition OFF, sélectionner le contenu réel de la page, pas les
    // contrôles VWB montés comme frères du body.
    if(!STATE.edit&&!target&&document.body){
      try{const r=document.createRange();r.selectNodeContents(document.body);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);return true;}catch(_){}
    }
    return false;
  }
  function vwbClipboardCutFallback(snapshot,selected){
    if(!selected||!snapshot?.target)return;
    // Ne retirer les caractères qu'après confirmation de la copie système.
    const t=snapshot.target;
    const remove=function(){
      if(!vwbClipboardRestoreSnapshot(snapshot))return;
      if((t.tagName==='INPUT'||t.tagName==='TEXTAREA')&&t.value.substring(t.selectionStart,t.selectionEnd)!==selected)return;
      try{if(document.execCommand('delete',false,null))return;}catch(_){}
      if((t.tagName==='INPUT'||t.tagName==='TEXTAREA')&&typeof t.setRangeText==='function'){
        try{t.setRangeText('',t.selectionStart,t.selectionEnd,'start');t.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'deleteByCut'}));}catch(_){}
      }
    };
    if(typeof copyPageValue==='function')copyPageValue(selected,'Texte',remove);
  }
  document.addEventListener('keydown',function(event){
    if(!VWB_MAC_NESTED_CLIPBOARD||!event.isTrusted||event.defaultPrevented||event.isComposing||
       !event.metaKey||event.ctrlKey||event.altKey||event.repeat)return;
    const key=String(event.key||'').toLowerCase();
    if(!['a','c','v','x'].includes(key)||vwbKeyboardModalOpen())return;
    const target=vwbClipboardTextControl(vwbKeyboardTarget(event));
    const inUi=vwbKeyboardInUi(event);
    if(key==='a'){
      if(!target&&(STATE.edit||inUi))return;
      if(vwbClipboardSelectAll(target)){event.preventDefault();event.stopImmediatePropagation();}
      return;
    }
    if(key==='v'&&(!target||target.readOnly||target.disabled))return;
    const selected=vwbClipboardSelectionText(target);
    if((key==='c'||key==='x')&&!selected)return;
    if(key==='x'&&(!target||target.readOnly||target.disabled))return;
    if(!target&&(STATE.edit||inUi))return; // pas de copier/coller de noeuds HTML implicite
    event.preventDefault();event.stopImmediatePropagation();
    if(key==='c'){
      let ok=false;try{ok=document.execCommand('copy');}catch(_){}
      if(!ok&&typeof copyPageValue==='function')copyPageValue(selected,'Texte');
      return;
    }
    if(key==='x'){
      let ok=false;try{ok=document.execCommand('cut');}catch(_){}
      if(!ok)vwbClipboardCutFallback(vwbClipboardRangeSnapshot(target),selected);
      return;
    }
    // Command+V dans une iframe Webview macOS : le paste natif n'est pas
    // forcément redistribué au bon document par VS Code.
    const snapshot=vwbClipboardRangeSnapshot(target);
    let pasted=false;try{pasted=document.execCommand('paste');}catch(_){}
    if(pasted)return;
    // Essayer en priorité la permission navigateur, liée au geste utilisateur.
    const read=(navigator.clipboard&&typeof navigator.clipboard.readText==='function')
      ?navigator.clipboard.readText.bind(navigator.clipboard):null;
    if(read){Promise.resolve().then(read).then(function(value){vwbClipboardInsertText(snapshot,value);})
      .catch(function(){vwbClipboardRequestHostPaste(snapshot);});}
    else vwbClipboardRequestHostPaste(snapshot);
  },true);
  const NAV_KEY='__vwb_nav_history_v1',NAV_PENDING_KEY='__vwb_nav_pending_v1';
  function navUrl(){return location.pathname+location.search+location.hash;}
  function navLabel(){return (document.title||'').trim()||decodeURIComponent(location.pathname.split('/').pop()||location.pathname)||'Page';}
  function currentNavEntry(){return EXTERNAL_READONLY?{url:navUrl(),label:navLabel(),at:Date.now(),kind:'external',mode:EXTERNAL_BROWSER?'browser':'inspect',sourceUrl:String(CONFIG.externalSourceUrl||''),sourceHost:String(CONFIG.externalSourceHost||'')}:{url:navUrl(),label:navLabel(),at:Date.now(),kind:'local'};}
  function normalizedNavEntry(entry){entry=entry&&typeof entry==='object'?entry:{};const raw=String(entry.url||'');if(entry.kind==='external'&&entry.sourceUrl)return entry;try{const u=new URL(raw,location.origin);if(u.pathname==='/__vwb/external'||u.pathname==='/__vwb/external-browser'){return Object.assign({},entry,{kind:'external',mode:u.pathname.endsWith('browser')?'browser':'inspect',sourceUrl:u.searchParams.get('url')||'',sourceHost:(function(){try{return new URL(u.searchParams.get('url')||'').host;}catch(_){return '';}})()});}}catch(_){}return Object.assign({},entry,{kind:'local'});}
  function readNav(){try{const d=JSON.parse(sessionStorage.getItem(NAV_KEY)||'null');if(d&&Array.isArray(d.items)&&Number.isInteger(d.index)){d.items=d.items.map(normalizedNavEntry);return d;}}catch(_){}return{items:[],index:-1};}
  let NAV=readNav();
  function saveNav(){try{sessionStorage.setItem(NAV_KEY,JSON.stringify(NAV));}catch(_){}}
  function pendingNav(){try{return JSON.parse(sessionStorage.getItem(NAV_PENDING_KEY)||'null');}catch(_){return null;}}
  function clearPendingNav(){try{sessionStorage.removeItem(NAV_PENDING_KEY);}catch(_){}}
  function setPendingNav(index,url){try{sessionStorage.setItem(NAV_PENDING_KEY,JSON.stringify({index:index,url:url}));}catch(_){}}
  function syncNavLocation(){
    const current=navUrl(),pending=pendingNav();
    if(pending&&pending.url===current&&Number.isInteger(pending.index)&&NAV.items[pending.index]){NAV.index=pending.index;clearPendingNav();}
    else if(!(NAV.index>=0&&NAV.items[NAV.index]&&NAV.items[NAV.index].url===current)){
      NAV.items=NAV.items.slice(0,Math.max(0,NAV.index+1));
      try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}
      NAV.items.push(currentNavEntry());
      if(NAV.items.length>80){NAV.items.shift();}
      NAV.index=NAV.items.length-1;
      clearPendingNav();
    }else if(NAV.items[NAV.index]){NAV.items[NAV.index].label=navLabel();}
    saveNav();
  }
  function updateNavUi(){
    const back=vwbGetById('__vwb_nav_back'),fwd=vwbGetById('__vwb_nav_forward');
    if(back){back.disabled=!(NAV.index>0);back.title=back.disabled?'Aucune page précédente':'Page précédente · '+(NAV.items[NAV.index-1]?.label||NAV.items[NAV.index-1]?.url||'');}
    if(fwd){fwd.disabled=!(NAV.index>=0&&NAV.index<NAV.items.length-1);fwd.title=fwd.disabled?'Aucune page suivante':'Page suivante · '+(NAV.items[NAV.index+1]?.label||NAV.items[NAV.index+1]?.url||'');}
  }
  function localNavHref(url){try{return new URL(String(url||''),location.origin).href;}catch(_){return String(url||'');}}
  function externalModeUrl(mode,url){const base=mode==='browser'?'/__vwb/external-browser':'/__vwb/external';return base+'?url='+encodeURIComponent(String(url||''));}
  function navEntryTarget(entry){entry=normalizedNavEntry(entry);if(entry.kind==='external'&&entry.sourceUrl)return externalModeUrl(entry.mode==='browser'?'browser':'inspect',entry.sourceUrl);return String(entry.url||'/');}
  function goNavTo(targetIndex){if(targetIndex<0||targetIndex>=NAV.items.length)return;const target=normalizedNavEntry(NAV.items[targetIndex]);if(!target)return;const targetUrl=navEntryTarget(target);try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}NAV.index=targetIndex;saveNav();updateNavUi();if(EXTERNAL_BROWSER&&target.kind==='external'&&target.mode==='browser'&&target.sourceUrl){setExternalFrameUrl(target.sourceUrl,{safe:false});return;}setPendingNav(targetIndex,targetUrl);setVwbLoading(true,target.kind==='external'?'Chargement web':'Chargement',10);const href=localNavHref(targetUrl);location.href=href;}
  function goNav(delta){goNavTo(NAV.index+delta);}
  function replaceExternalMode(mode){const source=String((typeof externalCurrentUrl!=='undefined'&&externalCurrentUrl)||CONFIG.externalSourceUrl||'');if(!source)return;const host=externalHost(source);const target=externalModeUrl(mode,source);if(NAV.index>=0&&NAV.items[NAV.index]){NAV.items[NAV.index]={url:target,label:(mode==='browser'?'Navigateur · ':'Inspecteur · ')+host,at:Date.now(),kind:'external',mode:mode==='browser'?'browser':'inspect',sourceUrl:source,sourceHost:host};saveNav();setPendingNav(NAV.index,target);}setVwbLoading(true,'Changement de mode');location.href=localNavHref(target);}
  function recordNavChange(){const current=navUrl(),pending=pendingNav();if(pending&&pending.url===current){NAV.index=pending.index;clearPendingNav();}else if(!(NAV.index>=0&&NAV.items[NAV.index]?.url===current)){try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}NAV.items=NAV.items.slice(0,NAV.index+1);NAV.items.push(currentNavEntry());NAV.index=NAV.items.length-1;}else if(NAV.items[NAV.index]){NAV.items[NAV.index]=Object.assign({},NAV.items[NAV.index],currentNavEntry(),{url:current});}saveNav();updateNavUi();}
  syncNavLocation();
  const GLOBAL_VALUES = ['inherit','initial','unset','revert','revert-layer'];
  // V0.5.3 : on distingue les grammaires de valeurs au lieu d'utiliser une
  // liste d'unités universelle. La validation finale reste assurée par CSS.supports().
  const LENGTH_UNITS = ['px','em','rem','lh','rlh','ch','ex','cap','ic','vw','vh','vmin','vmax','vi','vb','svw','svh','svi','svb','lvw','lvh','lvi','lvb','dvw','dvh','dvi','dvb','cqw','cqh','cqi','cqb','cqmin','cqmax','cm','mm','Q','in','pt','pc'];
  const LENGTH_PERCENT_UNITS = ['px','%','em','rem','lh','rlh','ch','ex','cap','ic','vw','vh','vmin','vmax','vi','vb','svw','svh','svi','svb','lvw','lvh','lvi','lvb','dvw','dvh','dvi','dvb','cqw','cqh','cqi','cqb','cqmin','cqmax','cm','mm','Q','in','pt','pc'];
  const ANGLE_UNITS = ['deg','rad','grad','turn'];
  const TIME_UNITS = ['ms','s'];

  // Propriétés dont la grammaire utile est un choix fermé de mots-clés.
  // Elles sont rendues en <select>, jamais en pseudo-liste de suggestions.
  const STRICT_ENUMS = {
    'display':['block','inline','inline-block','flow-root','flex','inline-flex','grid','inline-grid','ruby','table','inline-table','table-row-group','table-header-group','table-footer-group','table-row','table-cell','table-column-group','table-column','table-caption','list-item','contents','none'],
    'visibility':['visible','hidden','collapse'],
    'overflow':['visible','hidden','clip','scroll','auto'],
    'overflow-x':['visible','hidden','clip','scroll','auto'],
    'overflow-y':['visible','hidden','clip','scroll','auto'],
    'box-sizing':['content-box','border-box'],
    'position':['static','relative','absolute','fixed','sticky'],
    'float':['none','left','right','inline-start','inline-end'],
    'clear':['none','left','right','both','inline-start','inline-end'],
    'object-fit':['fill','contain','cover','none','scale-down'],
    'flex-direction':['row','row-reverse','column','column-reverse'],
    'flex-wrap':['nowrap','wrap','wrap-reverse'],
    'justify-content':['normal','start','end','flex-start','flex-end','center','left','right','space-between','space-around','space-evenly','stretch'],
    'align-items':['normal','stretch','start','end','flex-start','flex-end','center','baseline','first baseline','last baseline','self-start','self-end'],
    'align-content':['normal','start','end','flex-start','flex-end','center','space-between','space-around','space-evenly','stretch','baseline','first baseline','last baseline'],
    'align-self':['auto','normal','stretch','start','end','flex-start','flex-end','center','baseline','first baseline','last baseline','self-start','self-end'],
    'justify-items':['normal','stretch','start','end','center','left','right','legacy'],
    'justify-self':['auto','normal','stretch','start','end','center','left','right'],
    'grid-auto-flow':['row','column','dense','row dense','column dense'],
    'font-style':['normal','italic','oblique'],
    'text-align':['start','end','left','right','center','justify','match-parent'],
    'text-align-last':['auto','start','end','left','right','center','justify'],
    'text-transform':['none','capitalize','uppercase','lowercase','full-width','full-size-kana'],
    'white-space':['normal','nowrap','pre','pre-wrap','pre-line','break-spaces'],
    'word-break':['normal','break-all','keep-all','break-word'],
    'overflow-wrap':['normal','break-word','anywhere'],
    'text-overflow':['clip','ellipsis'],
    'direction':['ltr','rtl'],
    'writing-mode':['horizontal-tb','vertical-rl','vertical-lr','sideways-rl','sideways-lr'],
    'background-repeat':['repeat','repeat-x','repeat-y','no-repeat','space','round'],
    'background-attachment':['scroll','fixed','local'],
    'background-origin':['border-box','padding-box','content-box'],
    'background-clip':['border-box','padding-box','content-box','text'],
    'border-style':['none','hidden','dotted','dashed','solid','double','groove','ridge','inset','outset'],
    'mix-blend-mode':['normal','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','exclusion','hue','saturation','color','luminosity','plus-darker','plus-lighter'],
    'isolation':['auto','isolate'],
    'transform-style':['flat','preserve-3d'],
    'animation-direction':['normal','reverse','alternate','alternate-reverse'],
    'animation-fill-mode':['none','forwards','backwards','both'],
    'animation-play-state':['running','paused'],
    'list-style-position':['inside','outside'],
    'border-collapse':['collapse','separate'],
    'table-layout':['auto','fixed'],
    'caption-side':['top','bottom','block-start','block-end','inline-start','inline-end'],
    'empty-cells':['show','hide'],
    'pointer-events':['auto','none','visiblePainted','visibleFill','visibleStroke','visible','painted','fill','stroke','bounding-box','all'],
    'user-select':['auto','text','none','contain','all'],
    'resize':['none','both','horizontal','vertical','block','inline'],
    'scroll-behavior':['auto','smooth'],
    'content-visibility':['visible','auto','hidden']
  };
  Object.assign(STRICT_ENUMS,{
    'scrollbar-width':["auto", "thin", "none"],
    'scrollbar-gutter':["auto", "stable", "stable both-edges"],
    'field-sizing':["fixed", "content"],
    'appearance':["none", "auto", "base-select", "textfield", "menulist-button"],
    'text-wrap-mode':["wrap", "nowrap"],
    'text-wrap-style':["auto", "balance", "pretty", "stable"],
    'hyphens':["none", "manual", "auto"],
    'box-decoration-break':["slice", "clone"],
    'font-optical-sizing':["auto", "none"],
    'font-kerning':["auto", "normal", "none"],
    'font-synthesis':["none", "weight", "style", "small-caps", "weight style"],
    'isolation':["auto", "isolate"],
    'backface-visibility':["visible", "hidden"],
    'text-decoration-style':["solid", "double", "dotted", "dashed", "wavy"],
    'scroll-snap-stop':["normal", "always"],
    'text-orientation':["mixed", "upright", "sideways"],
    'container-type':["normal", "size", "inline-size", "scroll-state"],
    'overscroll-behavior-x':["auto", "contain", "none"],
    'overscroll-behavior-y':["auto", "contain", "none"],
    'break-before':["auto", "avoid", "page", "column"],
    'break-after':["auto", "avoid", "page", "column"],
    'break-inside':["auto", "avoid", "avoid-page", "avoid-column"]
  });
  // Propriétés à choix guidé : un menu propose les valeurs usuelles, mais une
  // option « Personnalisé… » garde toute la grammaire CSS accessible.
  const CHOICE_CUSTOM = new Set([
    'display','cursor','object-position','aspect-ratio','justify-content','align-items','align-content','align-self','justify-items','justify-self','white-space',
    'font-family','font-style','font-stretch','text-decoration','text-shadow','text-overflow','vertical-align',
    'background','background-image','background-size','background-position','background-repeat','background-attachment','background-origin','background-clip','background-blend-mode',
    'border','border-top','border-right','border-bottom','border-left','outline','box-shadow','filter','backdrop-filter','clip-path','mask','mask-image',
    'transform','transform-origin','translate','rotate','scale','transition','transition-property','transition-timing-function','animation','animation-name','animation-timing-function','animation-iteration-count',
    'grid-template-columns','grid-template-rows','grid-template-areas','grid-auto-columns','grid-auto-rows','grid-column','grid-row','grid-area','place-items','place-content',
    'list-style','list-style-type','list-style-image','touch-action','scroll-snap-type','scroll-snap-align','overscroll-behavior','contain'
  ]);

  // Suggestions non bloquantes : la propriété accepte aussi des syntaxes libres,
  // plusieurs valeurs, fonctions CSS, var(), calc(), etc.
  const SUGGESTIONS = {
    'font-family':['system-ui','-apple-system','BlinkMacSystemFont','Arial','Helvetica','Verdana','Tahoma','Trebuchet MS','Georgia','Times New Roman','Courier New','monospace','serif','sans-serif','cursive','fantasy'],
    'font-stretch':['normal','ultra-condensed','extra-condensed','condensed','semi-condensed','semi-expanded','expanded','extra-expanded','ultra-expanded'],
    'vertical-align':['baseline','sub','super','text-top','text-bottom','middle','top','bottom'],
    'background-size':['auto','cover','contain'],
    'background-position':['center','top','right','bottom','left','top left','top right','bottom left','bottom right'],
    'background-image':['none','linear-gradient(90deg, #000, #fff)','radial-gradient(circle, #000, #fff)','conic-gradient(from 0deg, #000, #fff)','url("")'],
    'background-blend-mode':['normal','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','exclusion','hue','saturation','color','luminosity'],
    'object-position':['center','top','right','bottom','left','50% 50%'],
    'text-decoration':['none','underline','overline','line-through','underline dotted','underline dashed','underline wavy'],
    'text-decoration-thickness':['auto','from-font'],
    'text-shadow':['none'],
    'box-shadow':['none'],
    'filter':['none','blur(4px)','brightness(1)','contrast(1)','drop-shadow(0 2px 4px rgb(0 0 0 / .25))','grayscale(1)','hue-rotate(90deg)','invert(1)','opacity(.5)','saturate(1)','sepia(1)'],
    'backdrop-filter':['none','blur(8px)','brightness(1)','contrast(1)','grayscale(1)','hue-rotate(90deg)','invert(1)','opacity(.5)','saturate(1)','sepia(1)'],
    'clip-path':['none','inset(0)','circle(50%)','ellipse(50% 40%)','polygon(0 0, 100% 0, 100% 100%, 0 100%)'],
    'mask':['none'],
    'mask-image':['none','url("")','linear-gradient(#000, transparent)','radial-gradient(circle, #000, transparent)'],
    'transform':['none','translate(0, 0)','translateX(0)','translateY(0)','translate3d(0, 0, 0)','scale(1)','scaleX(1)','scaleY(1)','scale3d(1, 1, 1)','rotate(0deg)','rotateX(0deg)','rotateY(0deg)','rotateZ(0deg)','skew(0deg)','matrix(1, 0, 0, 1, 0, 0)'],
    'transform-origin':['center','top','right','bottom','left','top left','top right','bottom left','bottom right','50% 50%'],
    'transition-property':['all','none','opacity','transform','color','background-color','width','height'],
    'transition-timing-function':['ease','linear','ease-in','ease-out','ease-in-out','step-start','step-end','cubic-bezier(.4, 0, .2, 1)','steps(2, end)'],
    'animation-timing-function':['ease','linear','ease-in','ease-out','ease-in-out','step-start','step-end','cubic-bezier(.4, 0, .2, 1)','steps(2, end)'],
    'animation-iteration-count':['1','infinite'],
    'list-style-type':['disc','circle','square','decimal','decimal-leading-zero','lower-roman','upper-roman','lower-alpha','upper-alpha','none'],
    'list-style-image':['none','url("")'],
    'touch-action':['auto','none','pan-x','pan-left','pan-right','pan-y','pan-up','pan-down','pinch-zoom','manipulation','pan-x pan-y'],
    'scroll-snap-type':['none','x mandatory','x proximity','y mandatory','y proximity','block mandatory','inline mandatory','both mandatory'],
    'scroll-snap-align':['none','start','end','center','start end','center center'],
    'overscroll-behavior':['auto','contain','none'],
    'contain':['none','strict','content','size','inline-size','layout','style','paint'],
    'cursor':['auto','default','none','context-menu','help','pointer','progress','wait','cell','crosshair','text','vertical-text','alias','copy','move','no-drop','not-allowed','grab','grabbing','all-scroll','col-resize','row-resize','n-resize','e-resize','s-resize','w-resize','ne-resize','nw-resize','se-resize','sw-resize','ew-resize','ns-resize','nesw-resize','nwse-resize','zoom-in','zoom-out'],
    'flex':['none','auto','initial','1','1 1 auto','0 1 auto'],
    'grid-template-columns':['none','subgrid','1fr','repeat(2, 1fr)','repeat(3, 1fr)','repeat(auto-fit, minmax(0, 1fr))'],
    'grid-template-rows':['none','subgrid','1fr','repeat(2, 1fr)','repeat(3, 1fr)'],
    'grid-template-areas':['none'],
    'grid-auto-columns':['auto','min-content','max-content','1fr'],
    'grid-auto-rows':['auto','min-content','max-content','1fr'],
    'grid-column':['auto','1 / 2','1 / -1','span 1','span 2'],
    'grid-row':['auto','1 / 2','1 / -1','span 1','span 2'],
    'grid-area':['auto'],
    'place-content':['normal','center','start','end','stretch','space-between','space-around','space-evenly'],
    'place-items':['normal','center','start','end','stretch'],
    'background':['none'],
    'border':['none'],
    'border-top':['none'],
    'border-right':['none'],
    'border-bottom':['none'],
    'border-left':['none'],
    'outline':['none'],
    'list-style':['none'],
    'transition':['none','all 200ms ease'],
    'animation':['none','fade 300ms ease','slide 250ms ease-out'],
    'animation-name':['none'],
    'aspect-ratio':['auto','1 / 1','4 / 3','16 / 9'],
    'translate':['none','0 0','50% 0'],
    'scale':['none','1','1 1'],
    'rotate':['none','0deg','45deg','90deg'],
    'caret-color':['auto','currentColor'],
    'accent-color':['auto']
  };

  // Contrôles numériques réels. Les propriétés dimensionnelles sont séparées
  // en nombre + unité ; les valeurs complexes restent accessibles via le bouton CSS.
  const NUMERIC = {
    'opacity':{step:.01,min:0,max:1,precision:2,unit:'',units:[''],keywords:[]},
    'z-index':{step:1,precision:0,unit:'',units:[''],keywords:['auto']},
    'order':{step:1,precision:0,unit:'',units:[''],keywords:[]},
    'flex-grow':{step:.1,min:0,precision:2,unit:'',units:[''],keywords:[]},
    'flex-shrink':{step:.1,min:0,precision:2,unit:'',units:[''],keywords:[]},
    'font-weight':{step:100,min:1,max:1000,precision:0,unit:'',units:[''],keywords:['normal','bold','lighter','bolder']},
    'animation-iteration-count':{step:1,min:0,precision:2,unit:'',units:[''],keywords:['infinite']},

    'width':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto','min-content','max-content','fit-content','stretch']},
    'height':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto','min-content','max-content','fit-content','stretch']},
    'min-width':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto','min-content','max-content','fit-content','stretch']},
    'max-width':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['none','min-content','max-content','fit-content','stretch']},
    'min-height':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto','min-content','max-content','fit-content','stretch']},
    'max-height':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['none','min-content','max-content','fit-content','stretch']},
    'top':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'right':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'bottom':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'left':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'margin-top':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'margin-right':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'margin-bottom':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'margin-left':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'padding-top':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'padding-right':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'padding-bottom':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'padding-left':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'row-gap':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['normal']},
    'column-gap':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['normal']},
    'flex-basis':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto','content','min-content','max-content','fit-content']},
    'font-size':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['xx-small','x-small','small','medium','large','x-large','xx-large','xxx-large','smaller','larger']},
    'line-height':{step:.1,min:0,precision:2,unit:'',units:['','px','%','em','rem'],keywords:['normal']},
    'letter-spacing':{step:.1,precision:2,unit:'px',units:LENGTH_UNITS,keywords:['normal']},
    'word-spacing':{step:.1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['normal']},
    'text-decoration-thickness':{step:.5,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto','from-font']},
    'text-indent':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'outline-offset':{step:1,precision:2,unit:'px',units:LENGTH_UNITS,keywords:[]},
    'perspective':{step:1,min:0,precision:2,unit:'px',units:LENGTH_UNITS,keywords:['none']},
    'translate':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['none']},
    'rotate':{step:1,precision:2,unit:'deg',units:ANGLE_UNITS,keywords:['none']},
    'scale':{step:.1,precision:3,unit:'',units:['','%'],keywords:['none']},
    'inset':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'margin':{step:1,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'padding':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'gap':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['normal']},
    'border-width':{step:1,min:0,precision:2,unit:'px',units:LENGTH_UNITS,keywords:['thin','medium','thick']},
    'border-radius':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:[]},
    'scroll-margin':{step:1,precision:2,unit:'px',units:LENGTH_UNITS,keywords:[]},
    'scroll-padding':{step:1,min:0,precision:2,unit:'px',units:LENGTH_PERCENT_UNITS,keywords:['auto']},
    'border-spacing':{step:1,min:0,precision:2,unit:'px',units:LENGTH_UNITS,keywords:[]},
    'transition-duration':{step:50,min:0,precision:2,unit:'ms',units:TIME_UNITS,keywords:[]},
    'transition-delay':{step:50,precision:2,unit:'ms',units:TIME_UNITS,keywords:[]},
    'animation-duration':{step:50,min:0,precision:2,unit:'ms',units:TIME_UNITS,keywords:[]},
    'animation-delay':{step:50,precision:2,unit:'ms',units:TIME_UNITS,keywords:[]}
  };

  const COLOR_PROPS = new Set(['color','background-color','text-decoration-color','border-color','caret-color','accent-color']);
  const HTML_TAGS = ['a','abbr','address','article','aside','audio','b','blockquote','body','br','button','canvas','caption','code','col','colgroup','data','datalist','dd','del','details','dialog','div','dl','dt','em','fieldset','figcaption','figure','footer','form','h1','h2','h3','h4','h5','h6','head','header','hgroup','hr','html','i','iframe','img','input','ins','kbd','label','legend','li','link','main','map','mark','menu','meta','meter','nav','noscript','object','ol','optgroup','option','output','p','picture','pre','progress','q','s','samp','script','search','section','select','slot','small','source','span','strong','style','sub','summary','sup','table','tbody','td','template','textarea','tfoot','th','thead','time','title','tr','track','u','ul','var','video','wbr'];
  const HTML_INPUT_TYPES = ['button','checkbox','color','date','datetime-local','email','file','hidden','image','month','number','password','radio','range','reset','search','submit','tel','text','time','url','week'];
  const HTML_ROLES = ['alert','alertdialog','application','article','banner','button','cell','checkbox','columnheader','combobox','complementary','contentinfo','definition','dialog','directory','document','feed','figure','form','grid','gridcell','group','heading','img','link','list','listbox','listitem','log','main','marquee','math','menu','menubar','menuitem','menuitemcheckbox','menuitemradio','navigation','none','note','option','presentation','progressbar','radio','radiogroup','region','row','rowgroup','rowheader','scrollbar','search','searchbox','separator','slider','spinbutton','status','switch','tab','table','tablist','tabpanel','term','textbox','timer','toolbar','tooltip','tree','treegrid','treeitem'];

  const GROUPS = {
    'Favoris': [],
    'Essentiel': [
      ['display','Display'],['visibility','Visibility'],['opacity','Opacity'],['color','Couleur'],['background-color','Fond'],
      ['width','Largeur'],['height','Hauteur'],['min-width','Min largeur'],['max-width','Max largeur'],['min-height','Min hauteur'],['max-height','Max hauteur'],
      ['overflow','Overflow'],['overflow-x','Overflow X'],['overflow-y','Overflow Y'],['box-sizing','Box sizing'],['cursor','Curseur'],
      ['all','All'],['contain-intrinsic-size','Contain intrinsic size'],['contain-intrinsic-width','Contain intrinsic width'],['contain-intrinsic-height','Contain intrinsic height'],['contain-intrinsic-block-size','Contain intrinsic block size'],['contain-intrinsic-inline-size','Contain intrinsic inline size'],['content-visibility','Content visibility'],['interpolate-size','Interpolate size'],['field-sizing','Field sizing'],['appearance','Appearance'],['color-scheme','Color scheme'],['forced-color-adjust','Forced color adjust'],['print-color-adjust','Print color adjust'],['zoom','Zoom']
    ],
    'Position': [
      ['position','Position'],['top','Top'],['right','Right'],['bottom','Bottom'],['left','Left'],['inset','Inset'],['z-index','Z-index'],
      ['float','Float'],['clear','Clear'],['object-fit','Object fit'],['object-position','Object position'],['aspect-ratio','Aspect ratio'],
      ['inset-block','Inset block'],['inset-inline','Inset inline'],['inset-block-start','Inset block start'],['inset-block-end','Inset block end'],['inset-inline-start','Inset inline start'],['inset-inline-end','Inset inline end'],['anchor-name','Anchor name'],['anchor-scope','Anchor scope'],['position-anchor','Position anchor'],['position-area','Position area'],['position-try','Position try'],['position-try-fallbacks','Position try fallbacks'],['position-try-order','Position try order'],['position-visibility','Position visibility'],['justify-self','Justify self'],['align-self','Align self'],['place-self','Place self']
    ],
    'Espacement': [
      ['margin','Margin'],['margin-top','Margin top'],['margin-right','Margin right'],['margin-bottom','Margin bottom'],['margin-left','Margin left'],
      ['padding','Padding'],['padding-top','Padding top'],['padding-right','Padding right'],['padding-bottom','Padding bottom'],['padding-left','Padding left'],
      ['margin-block','Margin block'],['margin-block-start','Margin block start'],['margin-block-end','Margin block end'],['margin-inline','Margin inline'],['margin-inline-start','Margin inline start'],['margin-inline-end','Margin inline end'],['padding-block','Padding block'],['padding-block-start','Padding block start'],['padding-block-end','Padding block end'],['padding-inline','Padding inline'],['padding-inline-start','Padding inline start'],['padding-inline-end','Padding inline end'],['scroll-margin-top','Scroll margin top'],['scroll-margin-right','Scroll margin right'],['scroll-margin-bottom','Scroll margin bottom'],['scroll-margin-left','Scroll margin left'],['scroll-padding-top','Scroll padding top'],['scroll-padding-right','Scroll padding right'],['scroll-padding-bottom','Scroll padding bottom'],['scroll-padding-left','Scroll padding left'],['scroll-margin-inline','Scroll margin inline'],['scroll-margin-block','Scroll margin block'],['scroll-padding-inline','Scroll padding inline'],['scroll-padding-block','Scroll padding block']
    ],
    'Flex': [
      ['display','Display'],['flex-direction','Direction'],['flex-wrap','Wrap'],['gap','Gap'],['row-gap','Row gap'],['column-gap','Column gap'],
      ['justify-content','Justify content'],['align-items','Align items'],['align-content','Align content'],['place-content','Place content'],
      ['flex','Flex'],['flex-grow','Grow'],['flex-shrink','Shrink'],['flex-basis','Basis'],['order','Order'],['align-self','Align self'],
      ['flex-flow','Flex flow'],['place-items','Place items'],['place-self','Place self'],['justify-items','Justify items'],['justify-self','Justify self']
    ],
    'Grid': [
      ['display','Display'],['grid-template-columns','Template columns'],['grid-template-rows','Template rows'],['grid-template-areas','Template areas'],
      ['grid-auto-flow','Auto flow'],['grid-auto-columns','Auto columns'],['grid-auto-rows','Auto rows'],['gap','Gap'],['column-gap','Column gap'],['row-gap','Row gap'],
      ['justify-items','Justify items'],['align-items','Align items'],['place-items','Place items'],['justify-content','Justify content'],['align-content','Align content'],
      ['grid-column','Grid column'],['grid-row','Grid row'],['grid-area','Grid area'],['justify-self','Justify self'],['align-self','Align self'],
      ['grid','Grid'],['grid-template','Grid template'],['grid-column-start','Grid column start'],['grid-column-end','Grid column end'],['grid-row-start','Grid row start'],['grid-row-end','Grid row end'],['place-content','Place content']
    ],
    'Texte': [
      ['font-family','Police'],['font-size','Taille'],['font-weight','Graisse'],['font-style','Style'],['font-stretch','Stretch'],['line-height','Interligne'],
      ['letter-spacing','Espacement lettres'],['word-spacing','Espacement mots'],['text-align','Alignement'],['text-align-last','Dernière ligne'],
      ['text-decoration','Décoration'],['text-decoration-color','Couleur décoration'],['text-decoration-thickness','Épaisseur décoration'],['text-transform','Transformation'],
      ['text-indent','Indentation'],['text-shadow','Ombre texte'],['white-space','White space'],['word-break','Word break'],['overflow-wrap','Overflow wrap'],['text-overflow','Text overflow'],
      ['vertical-align','Vertical align'],['direction','Direction texte'],['writing-mode','Writing mode'],
      ['font','Font'],['font-kerning','Font kerning'],['font-feature-settings','Font feature settings'],['font-variation-settings','Font variation settings'],['font-optical-sizing','Font optical sizing'],['font-size-adjust','Font size adjust'],['font-synthesis','Font synthesis'],['font-synthesis-weight','Font synthesis weight'],['font-synthesis-style','Font synthesis style'],['font-synthesis-small-caps','Font synthesis small caps'],['font-variant','Font variant'],['font-variant-caps','Font variant caps'],['font-variant-numeric','Font variant numeric'],['font-variant-ligatures','Font variant ligatures'],['font-variant-east-asian','Font variant east asian'],['font-variant-alternates','Font variant alternates'],['font-palette','Font palette'],['font-language-override','Font language override'],['text-decoration-line','Text decoration line'],['text-decoration-style','Text decoration style'],['text-underline-offset','Text underline offset'],['text-underline-position','Text underline position'],['text-decoration-skip-ink','Text decoration skip ink'],['text-emphasis','Text emphasis'],['text-emphasis-color','Text emphasis color'],['text-emphasis-style','Text emphasis style'],['text-emphasis-position','Text emphasis position'],['text-wrap','Text wrap'],['text-wrap-mode','Text wrap mode'],['text-wrap-style','Text wrap style'],['text-box','Text box'],['text-box-trim','Text box trim'],['text-box-edge','Text box edge'],['text-spacing','Text spacing'],['text-spacing-trim','Text spacing trim'],['text-autospace','Text autospace'],['text-rendering','Text rendering'],['hyphens','Hyphens'],['hyphenate-character','Hyphenate character'],['hyphenate-limit-chars','Hyphenate limit chars'],['line-break','Line break'],['line-clamp','Line clamp'],['-webkit-line-clamp','Webkit line clamp'],['hanging-punctuation','Hanging punctuation'],['tab-size','Tab size'],['quotes','Quotes'],['unicode-bidi','Unicode bidi'],['overflow-clip-margin','Overflow clip margin'],['text-orientation','Text orientation'],['text-combine-upright','Text combine upright'],['word-wrap','Word wrap'],['initial-letter','Initial letter'],['baseline-shift','Baseline shift'],['ruby-align','Ruby align'],['ruby-position','Ruby position'],['math-depth','Math depth'],['math-style','Math style']
    ],
    'Fond': [
      ['background','Background'],['background-color','Couleur'],['background-image','Image / gradient'],['background-size','Taille'],['background-position','Position'],
      ['background-repeat','Répétition'],['background-attachment','Attachment'],['background-origin','Origin'],['background-clip','Clip'],['background-blend-mode','Blend mode'],
      ['background-position-x','Background position X'],['background-position-y','Background position Y'],['border-image-source','Border image source'],['border-image-slice','Border image slice'],['image-rendering','Image rendering'],['image-orientation','Image orientation']
    ],
    'Bordure': [
      ['border','Border'],['border-width','Épaisseur'],['border-style','Style'],['border-color','Couleur'],
      ['border-top','Top'],['border-right','Right'],['border-bottom','Bottom'],['border-left','Left'],
      ['border-radius','Radius'],['border-top-left-radius','Top-left radius'],['border-top-right-radius','Top-right radius'],['border-bottom-right-radius','Bottom-right radius'],['border-bottom-left-radius','Bottom-left radius'],
      ['outline','Outline'],['outline-offset','Outline offset'],
      ['border-top-width','Border top width'],['border-right-width','Border right width'],['border-bottom-width','Border bottom width'],['border-left-width','Border left width'],['border-top-style','Border top style'],['border-right-style','Border right style'],['border-bottom-style','Border bottom style'],['border-left-style','Border left style'],['border-top-color','Border top color'],['border-right-color','Border right color'],['border-bottom-color','Border bottom color'],['border-left-color','Border left color'],['border-block','Border block'],['border-block-width','Border block width'],['border-block-style','Border block style'],['border-block-color','Border block color'],['border-block-start','Border block start'],['border-block-end','Border block end'],['border-inline','Border inline'],['border-inline-width','Border inline width'],['border-inline-style','Border inline style'],['border-inline-color','Border inline color'],['border-inline-start','Border inline start'],['border-inline-end','Border inline end'],['border-start-start-radius','Border start start radius'],['border-start-end-radius','Border start end radius'],['border-end-start-radius','Border end start radius'],['border-end-end-radius','Border end end radius'],['border-image','Border image'],['border-image-source','Border image source'],['border-image-slice','Border image slice'],['border-image-width','Border image width'],['border-image-outset','Border image outset'],['border-image-repeat','Border image repeat'],['outline-style','Outline style'],['outline-width','Outline width'],['outline-color','Outline color'],['border-spacing','Border spacing'],['corner-shape','Corner shape']
    ],
    'Effets': [
      ['opacity','Opacity'],['box-shadow','Box shadow'],['filter','Filter'],['backdrop-filter','Backdrop filter'],['mix-blend-mode','Blend mode'],['isolation','Isolation'],
      ['clip-path','Clip path'],['mask','Mask'],['mask-image','Mask image'],['aspect-ratio','Aspect ratio'],
      ['mask-mode','Mask mode'],['mask-repeat','Mask repeat'],['mask-size','Mask size'],['mask-position','Mask position'],['mask-origin','Mask origin'],['mask-clip','Mask clip'],['mask-composite','Mask composite'],['mask-type','Mask type'],['mask-border','Mask border'],['mask-border-source','Mask border source'],['mask-border-slice','Mask border slice'],['mask-border-width','Mask border width'],['mask-border-outset','Mask border outset'],['mask-border-repeat','Mask border repeat'],['clip','Clip'],['clip-rule','Clip rule'],['color-interpolation','Color interpolation'],['color-interpolation-filters','Color interpolation filters'],['flood-color','Flood color'],['flood-opacity','Flood opacity'],['lighting-color','Lighting color'],['shape-outside','Shape outside'],['shape-margin','Shape margin'],['shape-image-threshold','Shape image threshold'],['paint-order','Paint order'],['will-change','Will change'],['view-transition-name','View transition name'],['view-transition-class','View transition class'],['backface-visibility','Backface visibility']
    ],
    'Transform': [
      ['transform','Transform'],['transform-origin','Origin'],['transform-style','Transform style'],['translate','Translate'],['rotate','Rotate'],['scale','Scale'],['perspective','Perspective'],
      ['transition','Transition'],['transition-property','Transition property'],['transition-duration','Duration'],['transition-timing-function','Timing'],['transition-delay','Delay'],
      ['animation','Animation'],['animation-name','Animation name'],['animation-duration','Animation duration'],['animation-timing-function','Animation timing'],['animation-delay','Animation delay'],['animation-iteration-count','Iterations'],['animation-direction','Direction'],['animation-fill-mode','Fill mode'],['animation-play-state','Play state'],
      ['perspective-origin','Perspective origin'],['backface-visibility','Backface visibility'],['transform-box','Transform box'],['offset','Offset'],['offset-path','Offset path'],['offset-distance','Offset distance'],['offset-rotate','Offset rotate'],['offset-anchor','Offset anchor'],['offset-position','Offset position'],['transition-behavior','Transition behavior'],['animation-composition','Animation composition'],['animation-timeline','Animation timeline'],['animation-range','Animation range'],['animation-range-start','Animation range start'],['animation-range-end','Animation range end'],['scroll-timeline','Scroll timeline'],['scroll-timeline-name','Scroll timeline name'],['scroll-timeline-axis','Scroll timeline axis'],['view-timeline','View timeline'],['view-timeline-name','View timeline name'],['view-timeline-axis','View timeline axis'],['view-timeline-inset','View timeline inset'],['timeline-scope','Timeline scope'],['interpolate-size','Interpolate size']
    ],
    'Listes/Table': [
      ['list-style','List style'],['list-style-type','List type'],['list-style-position','List position'],['list-style-image','List image'],
      ['border-collapse','Border collapse'],['border-spacing','Border spacing'],['table-layout','Table layout'],['caption-side','Caption side'],['empty-cells','Empty cells'],
      ['counter-reset','Counter reset'],['counter-increment','Counter increment'],['counter-set','Counter set'],['text-align-last','Text align last'],['break-before','Break before'],['break-after','Break after'],['break-inside','Break inside'],['page-break-before','Page break before'],['page-break-after','Page break after'],['page-break-inside','Page break inside'],['orphans','Orphans'],['widows','Widows'],['column-count','Column count'],['column-width','Column width'],['columns','Columns'],['column-gap','Column gap'],['column-fill','Column fill'],['column-rule','Column rule'],['column-rule-width','Column rule width'],['column-rule-style','Column rule style'],['column-rule-color','Column rule color'],['column-span','Column span']
    ],
    'Interaction': [
      ['pointer-events','Pointer events'],['user-select','User select'],['resize','Resize'],['touch-action','Touch action'],['caret-color','Caret color'],['accent-color','Accent color'],
      ['scroll-behavior','Scroll behavior'],['scroll-margin','Scroll margin'],['scroll-padding','Scroll padding'],['scroll-snap-type','Scroll snap type'],['scroll-snap-align','Scroll snap align'],
      ['overscroll-behavior','Overscroll behavior'],['content-visibility','Content visibility'],['contain','Contain'],
      ['scrollbar-width','Scrollbar width'],['scrollbar-color','Scrollbar color'],['scrollbar-gutter','Scrollbar gutter'],['overscroll-behavior-x','Overscroll behavior X'],['overscroll-behavior-y','Overscroll behavior Y'],['overscroll-behavior-inline','Overscroll behavior inline'],['overscroll-behavior-block','Overscroll behavior block'],['scroll-snap-stop','Scroll snap stop'],['scroll-margin-inline-start','Scroll margin inline start'],['scroll-margin-inline-end','Scroll margin inline end'],['scroll-margin-block-start','Scroll margin block start'],['scroll-margin-block-end','Scroll margin block end'],['scroll-padding-inline-start','Scroll padding inline start'],['scroll-padding-inline-end','Scroll padding inline end'],['scroll-padding-block-start','Scroll padding block start'],['scroll-padding-block-end','Scroll padding block end'],['scroll-timeline-name','Scroll timeline name'],['scroll-timeline-axis','Scroll timeline axis'],['cursor','Cursor'],['appearance','Appearance'],['field-sizing','Field sizing'],['caret-shape','Caret shape'],['print-color-adjust','Print color adjust'],['container','Container'],['container-type','Container type'],['container-name','Container name'],['contain-intrinsic-size','Contain intrinsic size'],['reading-flow','Reading flow'],['reading-order','Reading order']
    ],
    'HTML': [], 'Avancé': [], 'Modifs': []
  };

  const FLEX_CONTAINER_ONLY = new Set(['flex-direction','flex-wrap']);
  const FLEX_ITEM_ONLY = new Set(['flex','flex-grow','flex-shrink','flex-basis','order']);
  const GRID_CONTAINER_ONLY = new Set(['grid-template-columns','grid-template-rows','grid-template-areas','grid-auto-flow','grid-auto-columns','grid-auto-rows','justify-items','place-items']);
  const GRID_ITEM_ONLY = new Set(['grid-column','grid-row','grid-area','justify-self']);
  const FLEX_OR_GRID_CONTAINER = new Set(['gap','row-gap','column-gap','justify-content','align-items','align-content','place-content']);
  const FLEX_OR_GRID_ITEM = new Set(['align-self']);
  const REPLACED_ELEMENT_PROPS = new Set(['object-fit','object-position']);
  const LIST_PROPS = new Set(['list-style','list-style-type','list-style-position','list-style-image']);
  const TABLE_PROPS = new Set(['border-collapse','border-spacing','table-layout','caption-side','empty-cells']);
  const POSITION_OFFSET_PROPS = new Set(['top','right','bottom','left','inset']);
  const REPLACED_TAGS = new Set(['img','video','iframe','object','embed','canvas']);
  const LIST_TAGS = new Set(['ul','ol','li','menu']);
  const TABLE_TAGS = new Set(['table','caption','thead','tbody','tfoot','tr','td','th','col','colgroup']);

  const FIELD_DESCRIPTIONS = {
    'display':'Type de boîte et moteur de mise en page utilisé par l’élément.', 'cursor':'Curseur affiché au survol de l’élément.',
    'inset':'Raccourci de top / right / bottom / left.', 'object-position':'Position du contenu remplacé dans sa boîte.', 'aspect-ratio':'Rapport largeur / hauteur préféré.',
    'margin':'Marge extérieure. Une valeur simple est numérique ; ƒx permet 2 à 4 valeurs.', 'padding':'Marge intérieure. Une valeur simple est numérique ; ƒx permet 2 à 4 valeurs.',
    'gap':'Espacement entre pistes ou éléments Flex/Grid. ƒx permet row-gap + column-gap.',
    'align-items':'Alignement des enfants sur l’axe transversal.', 'justify-content':'Répartition des éléments sur l’axe principal.', 'align-content':'Répartition des lignes/pistes sur l’axe transversal.', 'align-self':'Alignement individuel de l’élément.',
    'grid-template-columns':'Définition des colonnes Grid : fr, repeat(), minmax(), subgrid…', 'grid-template-rows':'Définition des lignes Grid.', 'grid-template-areas':'Noms et disposition des zones Grid.', 'grid-auto-columns':'Taille des colonnes Grid implicites.', 'grid-auto-rows':'Taille des lignes Grid implicites.', 'grid-column':'Position/étendue de l’élément dans les colonnes.', 'grid-row':'Position/étendue de l’élément dans les lignes.', 'grid-area':'Zone ou raccourci row/column.', 'place-items':'Raccourci align-items + justify-items.', 'justify-self':'Alignement individuel horizontal/logique.',
    'font-family':'Pile de polices. Choisis un preset ou saisis librement une pile CSS.', 'font-style':'Style normal, italique ou oblique ; le mode personnalisé accepte un angle.', 'font-stretch':'Largeur de la fonte en mot-clé ou pourcentage.', 'text-decoration':'Soulignement, surlignement, barré et variantes.', 'text-transform':'Transformation visuelle de la casse.', 'text-shadow':'Une ou plusieurs ombres de texte.', 'white-space':'Gestion des espaces et retours à la ligne.', 'text-overflow':'Rendu du texte qui déborde : clip, ellipsis ou valeur personnalisée.', 'vertical-align':'Alignement vertical inline/table ; accepte aussi longueurs et pourcentages.',
    'background':'Raccourci complet de fond CSS.', 'background-image':'Image, URL ou gradient CSS.', 'background-size':'Dimensionnement de l’image de fond.', 'background-origin':'Boîte de référence du fond.', 'background-attachment':'Comportement du fond au défilement.', 'background-repeat':'Répétition du fond.', 'background-position':'Position de l’image de fond.', 'background-clip':'Zone de découpe du fond.', 'background-blend-mode':'Mode de fusion entre couches de fond.',
    'border':'Raccourci largeur + style + couleur.', 'border-style':'Style de trait de la bordure.', 'border-left':'Bordure gauche complète.', 'border-right':'Bordure droite complète.', 'border-top':'Bordure haute complète.', 'border-bottom':'Bordure basse complète.', 'outline':'Contour extérieur, sans influencer la mise en page.',
    'box-shadow':'Une ou plusieurs ombres de boîte.', 'filter':'Chaîne de filtres graphiques CSS.', 'backdrop-filter':'Filtres appliqués à ce qui se trouve derrière l’élément.', 'clip-path':'Découpe géométrique de l’élément.', 'mask':'Raccourci de masque CSS.', 'mask-image':'Image ou gradient servant de masque.',
    'transform':'Chaîne de transformations 2D/3D.', 'transition':'Raccourci complet des transitions.', 'transition-property':'Propriétés animées lors des transitions.', 'transition-timing-function':'Courbe d’accélération de la transition.', 'animation':'Raccourci complet d’animation.', 'animation-timing-function':'Courbe d’accélération de l’animation.', 'animation-direction':'Sens de lecture des cycles.', 'animation-fill-mode':'Styles conservés avant/après animation.', 'animation-play-state':'Animation en lecture ou en pause.',
    'list-style':'Raccourci complet du marqueur de liste.', 'list-style-type':'Type de puce/numérotation ou counter-style personnalisé.', 'list-style-image':'Image utilisée comme marqueur.',
    'touch-action':'Gestes tactiles autorisés au navigateur.', 'scroll-snap-type':'Axe et rigidité du scroll snapping.', 'scroll-snap-align':'Point d’alignement lors du snapping.', 'overscroll-behavior':'Propagation du dépassement de défilement.', 'contain':'Isolation des calculs layout/style/paint.',
    'visibility':'Affichage visuel sans nécessairement retirer la place occupée.', 'opacity':'Opacité de 0 à 1.', 'width':'Largeur calculée de l’élément.', 'height':'Hauteur calculée de l’élément.'
  };

  // DEV.41: the visual chrome lives behind a real style boundary. The inspected
  // document itself remains untouched for CSS computation and DOM mutations.
  // Use a distinct custom tag rather than a DIV: rules such as html > div
  // must not collapse the chrome before Shadow DOM even gets a chance to help.
  const vwbUiHost=document.createElement('vwb-isolated-root');
  vwbUiHost.id='__vwb_isolation_host';
  vwbUiHost.classList.add('__vwb_booting');
  // DEV.55: Shadow DOM alone protects selector matching, but not the rendering
  // effects applied by html (* opacity/filter/transform/perspective). The native
  // popover top layer renders the chrome above that ancestor compositing layer.
  // It is non-modal and pointer-transparent: only VWB controls take clicks.
  vwbUiHost.setAttribute('popover','manual');
  vwbUiHost.style.cssText='all:initial!important;display:block!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;box-sizing:border-box!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;transform:none!important;perspective:none!important;filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;mix-blend-mode:normal!important;direction:ltr!important;writing-mode:horizontal-tb!important;visibility:visible!important;opacity:1!important;pointer-events:none!important;overflow:visible!important;z-index:2147483647!important;';
  const vwbUiMount=vwbUiHost.attachShadow({mode:'open'});
  const vwbShadowSheet=document.createElement('style');
  vwbShadowSheet.id='__vwb_isolated_styles';
  // Only the rules that target actual VWB controls are useful inside Shadow DOM.
  // The original sheet intentionally remains in the document for editing marks.
  vwbShadowSheet.textContent=VWB_SHADOW_STYLE;
  vwbUiMount.appendChild(vwbShadowSheet);
  document.documentElement.appendChild(vwbUiHost);
  let vwbLastRootZoom=NaN;
  // CSS zoom on <html> is a page-scale factor even for top-layer elements.
  // Counter it ONLY on the VWB host, never on the inspected page itself.
  function vwbSyncPageRootZoom(){
    try{
      const current=Number.parseFloat(getComputedStyle(document.documentElement).zoom);
      const rootZoom=Number.isFinite(current)&&current>0?current:1;
      if(Math.abs(rootZoom-vwbLastRootZoom)<0.00001)return;
      vwbLastRootZoom=rootZoom;
      vwbUiHost.style.setProperty('zoom',String(1/rootZoom),'important');
    }catch(_){}
  }
  function vwbEnsureTopLayer(){
    if(!vwbUiHost.isConnected)return;
    try{
      if(typeof vwbUiHost.showPopover==='function'&&!vwbUiHost.matches(':popover-open'))
        vwbUiHost.showPopover();
    }catch(_){} // A detached or not-yet-active document can retry on recovery.
  }
  vwbSyncPageRootZoom();
  vwbEnsureTopLayer();
  // DEV.56: the previous requestAnimationFrame hop could render one stale
  // frame after an HTML/CSS edit: the page zoom had changed but the host still
  // carried the inverse of the previous value (T064 flashing on Mac).
  // MutationObservers run at the microtask checkpoint before the next paint;
  // update the compensation *there*, not in a later animation frame.
  function vwbSyncZoomBeforePaint(){vwbSyncPageRootZoom();}
  const vwbZoomMutationObserver=new MutationObserver(vwbSyncZoomBeforePaint);
  vwbZoomMutationObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style','class']});
  if(document.head)vwbZoomMutationObserver.observe(document.head,{subtree:true,childList:true,attributes:true,characterData:true});
  // CSSOM insertRule/deleteRule, media-query changes and external stylesheet
  // loads do not always cause a DOM mutation. ResizeObserver runs after style
  // and layout have been recalculated, but still before rendering the frame.
  // A change of zoom on <html> changes its content-box dimensions, so this
  // can correct the host without patching the inspected site's native APIs.
  if(typeof ResizeObserver==='function'){
    const vwbRootZoomResizeObserver=new ResizeObserver(vwbSyncZoomBeforePaint);
    vwbRootZoomResizeObserver.observe(document.documentElement);
  }
  document.addEventListener('load',function(e){
    const t=e&&e.target;
    if(t&&t.tagName==='LINK'&&String(t.rel||'').toLowerCase().split(/s+/).includes('stylesheet'))vwbSyncPageRootZoom();
  },true);
  window.addEventListener('resize',vwbSyncZoomBeforePaint,{passive:true});
  // Keep a low-frequency fallback for unusual CSSOM changes that affect the
  // computed zoom but neither resize the root nor touch DOM style nodes.
  setInterval(vwbSyncPageRootZoom,800);
  const VWB_HOST_STATE_CLASSES=['__vwb_narrow_view','__vwb_alt_move','__vwb_alt_dragging','__vwb_category_pressing','__vwb_category_grabbing','__vwb_console_window_dragging','__vwb_lasso_dragging','__vwb_menu_grabbing'];
  function syncVwbHostState(){for(const cls of VWB_HOST_STATE_CLASSES)vwbUiHost.classList.toggle(cls,document.documentElement.classList.contains(cls));}
  const vwbHostClassObserver=new MutationObserver(syncVwbHostState);
  let vwbObservedDocumentRoot=document.documentElement;
  vwbHostClassObserver.observe(vwbObservedDocumentRoot,{attributes:true,attributeFilter:['class']});
  syncVwbHostState();
  // document.getElementById cannot cross a shadow boundary.
  function vwbGetById(id){return vwbUiMount.getElementById(id)||document.getElementById(id);}
  function vwbEventTarget(e){const path=typeof e?.composedPath==='function'?e.composedPath():[];return path.find(n=>n&&n.nodeType===1)||e?.target||null;}
  function vwbEventInside(e,el){return !!(el&&((typeof e?.composedPath==='function'&&e.composedPath().includes(el))||el.contains(e?.target)));}

  const root = document.createElement('div');
  root.id='__vwb_root';
  // Empêcher toute frame montrant le panneau avant restauration de son état masqué.
  if(SAVED_PANEL_HIDDEN)root.style.display='none';
  root.innerHTML = '<div id="__vwb_shell">'+
    '<div id="__vwb_resize_handle" title="Glisser pour redimensionner le menu"><span></span></div>'+
    '<div id="__vwb_top"><div id="__vwb_brand"><span id="__vwb_brand_name"><svg id="__vwb_brand_logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.4" y="4.1" width="17.2" height="15.8" rx="2.6"/><path d="M3.5 8.5h16.9" opacity=".5"/><path d="m9 11-2.4 2.1L9 15.2m6-4.2 2.4 2.1-2.4 2.1m-1.6-4.7-2.8 5.4"/><path d="M2.8 5.8V3.5h2.4M18.8 3.5h2.4v2.3M2.8 18.2v2.3h2.4m13.6 0h2.4v-2.3" stroke-width="1.4" opacity=".65"/></svg><span class="__vwb_brand_label">Visual Web Builder</span></span> <span id="__vwb_brand_version">V'+String(CONFIG.extensionVersion||'0.7.8')+'</span></div><button id="__vwb_dom_search" class="icon" title="Rechercher un élément HTML (DOM)" aria-label="Rechercher un élément HTML"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5 21 21M10.5 7v7M7 10.5h7"></path></svg></button><div id="__vwb_breadcrumbs" aria-label="Fil d’Ariane DOM"><span class="__vwb_canvas_label">Clique un élément</span></div><div id="__vwb_source"></div><div id="__vwb_loading" aria-live="polite"><span class="spin">/</span><span class="label">Chargement</span><span class="percent" aria-label="Progression par étapes">~ 0%</span><button class="cancel" type="button" aria-label="Annuler le chargement">×</button></div><div id="__vwb_actions">'+
    '<button id="__vwb_nav_back" class="icon __vwb_nav_btn" type="button" title="Page précédente" aria-label="Page précédente">←</button><button id="__vwb_nav_forward" class="icon __vwb_nav_btn" type="button" title="Page suivante" aria-label="Page suivante">→</button><button id="__vwb_nav_reload" class="icon __vwb_nav_btn" type="button" title="Recharger la page (Ctrl+R / Cmd+R)" aria-label="Recharger">↻</button><span class="__vwb_action_sep" aria-hidden="true"></span><div id="__vwb_search_control"><div id="__vwb_search_shell"><input id="__vwb_search_input" type="text" autocomplete="off" spellcheck="false" placeholder="Rechercher une option…" aria-label="Recherche VWB"><span id="__vwb_search_ghost" aria-hidden="true"></span><button id="__vwb_search_clear" type="button" title="Effacer la recherche">×</button></div><button id="__vwb_search_toggle" class="icon" title="Rechercher une option dans VWB" aria-label="Rechercher"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.25"></circle><path d="M12.5 12.5L17 17"></path></svg></button></div><button id="__vwb_undo" class="icon" title="Annuler">↶</button><button id="__vwb_redo" class="icon" title="Rétablir">↷</button><button id="__vwb_reveal" title="Voir le code HTML de l’élément sélectionné, sinon la dernière modification.">Source</button><button id="__vwb_toggle" class="active">Édition ON</button><button id="__vwb_collapse">Réduire</button><button id="__vwb_opacity_toggle" class="icon" type="button" title="Opacité de VWB et des barres URL/Zoom" aria-label="Régler l’opacité de VWB" aria-expanded="false" aria-controls="__vwb_opacity_panel">◐</button><button id="__vwb_hide" title="Masquer le panneau VWB" aria-label="Masquer le panneau VWB">Masquer</button></div></div>'+
    '<div id="__vwb_tabs"></div><div id="__vwb_drawer"><div id="__vwb_fields"></div></div>'+
    '<div id="__vwb_statusbar" role="status" aria-live="polite"><button id="__vwb_notice_drag" type="button" title="Déplacer la notification · double-clic : position automatique" aria-label="Déplacer la notification">⠿</button><span id="__vwb_notice"></span><span id="__vwb_notice_timer" aria-hidden="true"></span><button id="__vwb_notice_close" type="button" title="Fermer la notification" aria-label="Fermer la notification">×</button><i id="__vwb_notice_progress" aria-hidden="true"></i></div>'+
    '<div id="__vwb_footer"><div class="__vwb_footer_controls"><label><span>État</span><select id="__vwb_pseudo"><option value="">Normal</option><option>:hover</option><option>:focus</option><option>:focus-visible</option><option>:active</option><option>:disabled</option><option>::before</option><option>::after</option></select></label><label><span>Breakpoint</span><select id="__vwb_media"><option value="">Tous</option><option value="(max-width: 480px)">≤480</option><option value="(max-width: 768px)">≤768</option><option value="(max-width: 1024px)">≤1024</option><option value="(min-width: 1025px)">≥1025</option></select></label></div></div></div>';
  vwbUiMount.appendChild(root);
  // Mode de sécurité : l'interface existante reste montée et conserve son état.
  // L'écran explicatif est le seul élément interactif du shell en aperçu étroit.
  const narrowGuard=document.createElement('section');
  narrowGuard.id='__vwb_narrow_guard';
  narrowGuard.setAttribute('role','status');
  narrowGuard.setAttribute('aria-live','polite');
  narrowGuard.innerHTML='<div class="vwb-guard-illustration" aria-hidden="true"><span></span><span></span><span></span></div><strong>Fenêtre de prévisualisation trop petite</strong><p>Visual Web Builder ne peut pas être utilisé confortablement dans cet espace.</p><p class="vwb-guard-direction">↔ Agrandissez la fenêtre de prévisualisation dans VS Code.</p>';
  root.querySelector('#__vwb_shell').appendChild(narrowGuard);
    // Easter egg du badge : 8 clics, nuances aléatoires contrastées et ordre renouvelé.
  // Aucun des 8 fonds n'est répété dans la tentative, ni repris dans la suivante.
  (function installVersionEasterEgg(){
    const badge=root.querySelector('#__vwb_brand_version');
    if(!badge)return;
    const REQUIRED_CLICKS=8;
    const CLICK_WINDOW_MS=3000;
    let clicks=0,idleTimer=0,finishTimer=0,rainbowTimer=0,cooldownTimer=0,locked=false;
    let activeRound=[],previousRound=[];
    badge.tabIndex=0;
    badge.setAttribute('role','button');
    badge.setAttribute('aria-label','Version de Visual Web Builder');
    // Le clin d’œil partage désormais EXACTEMENT la bulle animée des boutons
    // de la barre VWB. Le minuteur de 8 secondes reste propre au badge.
    badge.setAttribute('data-vwb-action-tip','👋😀');
    badge.addEventListener('click',function(){if(actionTipTarget===badge)hideActionTooltip();});


    // Le générateur du navigateur est préféré : les couleurs ne suivent plus de cycle fixe.
    function randomInt(max){
      if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function'){
        const values=new Uint32Array(1);
        crypto.getRandomValues(values);
        return values[0]%max;
      }
      return Math.floor(Math.random()*max);
    }
    function hueDistance(a,b){const d=Math.abs(a-b);return Math.min(d,360-d);}
    function newRound(){
      // Un secteur de 45° par couleur, mélangé au hasard : 8 teintes bien distinctes.
      // La variation de 0..10° laisse au moins 35° entre deux teintes voisines.
      for(let trial=0;trial<200;trial++){
        const offset=randomInt(45);
        const candidate=Array.from({length:REQUIRED_CLICKS},function(_,index){
          const hue=(offset+index*45+randomInt(11))%360;
          return {hue:hue,saturation:46+randomInt(25),lightness:23+randomInt(8)};
        });
        for(let i=candidate.length-1;i>0;i--){
          const j=randomInt(i+1);
          const tmp=candidate[i];candidate[i]=candidate[j];candidate[j]=tmp;
        }
        if(previousRound.length && candidate.some(function(color,index){
          return previousRound.some(function(prior){return hueDistance(prior.hue,color.hue)<8;}) ||
            hueDistance(color.hue,previousRound[index].hue)<26;
        }))continue;
        previousRound=candidate.map(function(color){return {...color};});
        return candidate;
      }
      // Repli extrêmement improbable : décalage déterministe, jamais même couleur
      // ni même position que la tentative précédente si l'aléa est indisponible.
      const fallback=Array.from({length:REQUIRED_CLICKS},function(_,index){
        const old=previousRound[(index+5)%REQUIRED_CLICKS];
        return {hue:old?(old.hue+19)%360:(index*45+19)%360,saturation:55,lightness:27};
      });
      previousRound=fallback.map(function(color){return {...color};});
      return fallback;
    }
    function restore(){
      badge.style.removeProperty('background');
      badge.style.removeProperty('color');
      badge.style.removeProperty('border-color');
    }
    function tint(bg,fg){
      badge.style.setProperty('background',bg,'important');
      badge.style.setProperty('color',fg,'important');
      badge.style.setProperty('border-color',fg,'important');
    }
    function clearIdle(){if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}}
    function reset(){clearIdle();clicks=0;activeRound=[];restore();}
    function confetti(){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const layer=document.createElement('div');layer.id='__vwb_confetti';layer.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden;contain:layout style paint;';
      vwbUiMount.appendChild(layer);
      const colors=['#ffba58','#65b7ff','#e78cff','#50debb','#ff7999','#fff08a'];
      for(let i=0;i<75;i++){
        const particle=document.createElement('i');const x=(i*47.33)%100;const size=5+(i*7)%7;
        particle.style.cssText='position:absolute;top:-12px;left:'+x+'%;height:'+size+'px;width:'+(size*.7)+'px;border-radius:2px;background:'+colors[i%colors.length]+';pointer-events:none;';
        layer.appendChild(particle);
        particle.animate([{transform:'translate3d(0,0,0) rotate(0deg)',opacity:0},{opacity:1,offset:.12},{transform:'translate3d('+(((i*37)%240)-120)+'px,110vh,0) rotate('+((i%2?1:-1)*(360+i*33))+'deg)',opacity:0}],{duration:1800+(i*67)%2000,delay:(i*47)%430,easing:'cubic-bezier(.15,.55,.5,1)',fill:'forwards'});
      }
      setTimeout(function(){layer.remove();},4000);
    }
    function celebrate(){
      locked=true;clicks=0;activeRound=[];clearIdle();confetti();const start=performance.now();
      rainbowTimer=setInterval(function(){const hue=((performance.now()-start)/11)%360;tint('hsl('+hue+' 65% 26%)','hsl('+((hue+165)%360)+' 100% 87%)');},65);
      finishTimer=setTimeout(function(){clearInterval(rainbowTimer);rainbowTimer=0;restore();cooldownTimer=setTimeout(function(){locked=false;cooldownTimer=0;},2000);},4000);
    }
    function tap(){
      if(locked)return;
      clearIdle();
      if(clicks===0)activeRound=newRound();
      const color=activeRound[clicks];
      clicks++;
      tint('hsl('+color.hue+' '+color.saturation+'% '+color.lightness+'%)',
           'hsl('+color.hue+' 95% 94%)');
      if(clicks>=REQUIRED_CLICKS){celebrate();return;}
      idleTimer=setTimeout(reset,CLICK_WINDOW_MS);
    }
    badge.addEventListener('click',function(e){
      if(e.button!==0)return;
      e.preventDefault();e.stopPropagation();tap();
    });
    badge.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();tap();}
    });
  })();

  if(SAVED_COLLAPSED)root.classList.add('collapsed');
  const domSearchPanel=document.createElement('section');domSearchPanel.id='__vwb_dom_search_panel';domSearchPanel.innerHTML='<div class="__vwb_dom_search_header"><strong>Explorer les éléments HTML</strong><span id="__vwb_dom_search_count"></span></div><input type="search" placeholder="Filtrer par balise, classe, ID ou texte…" aria-label="Filtrer les éléments HTML"><div id="__vwb_dom_search_results" role="listbox"></div>';
  vwbUiMount.appendChild(domSearchPanel);
  const domSearchInput=domSearchPanel.querySelector('input'),domSearchResults=domSearchPanel.querySelector('#__vwb_dom_search_results');
  const smartTooltip=document.createElement('div');smartTooltip.id='__vwb_tooltip';vwbUiMount.appendChild(smartTooltip);
  const actionTooltip=document.createElement('div');actionTooltip.id='__vwb_action_tip';actionTooltip.setAttribute('role','tooltip');vwbUiMount.appendChild(actionTooltip);
  const loadingTooltip=document.createElement('div');loadingTooltip.id='__vwb_loading_tooltip';loadingTooltip.setAttribute('role','tooltip');vwbUiMount.appendChild(loadingTooltip);
  const historyPopup=document.createElement('section');historyPopup.id='__vwb_history_popup';historyPopup.setAttribute('role','menu');historyPopup.setAttribute('aria-label','Historique des modifications');vwbUiMount.appendChild(historyPopup);
  const hoverInfo=document.createElement('div');hoverInfo.id='__vwb_hover_info';hoverInfo.setAttribute('aria-hidden','true');vwbUiMount.appendChild(hoverInfo);
  const vwbFab=document.createElement('button');vwbFab.id='__vwb_fab';vwbFab.type='button';vwbFab.setAttribute('aria-label','Afficher Visual Web Builder');vwbFab.setAttribute('aria-describedby','__vwb_fab_tooltip');vwbFab.innerHTML='<span class="dot"></span><span>VWB</span>';vwbUiMount.appendChild(vwbFab);
  const vwbFabTooltip=document.createElement('div');vwbFabTooltip.id='__vwb_fab_tooltip';vwbFabTooltip.setAttribute('role','tooltip');vwbFabTooltip.textContent='Afficher Visual Web Builder';vwbUiMount.appendChild(vwbFabTooltip);
  if(SAVED_PANEL_HIDDEN)vwbFab.style.display='flex';

  // Smart Page Zoom V1 : CSS zoom sur BODY uniquement. Toutes les surfaces VWB
  // sont ajoutées à documentElement, elles conservent donc leur taille native.
  const ZOOM_KEY='__vwb_page_zoom_v1',ZOOM_COMPACT_KEY='__vwb_page_zoom_compact_v1';
  function zoomStored(key,fallback){try{const value=localStorage.getItem(key);return value===null?fallback:value;}catch(_){return fallback;}}
  const zoomStyle=document.createElement('style');zoomStyle.id='__vwb_page_zoom_style';document.documentElement.appendChild(zoomStyle);
  // DEV.43 : état compact appliqué AVANT montage ; aucune image développée
  // intermédiaire pendant un rechargement HTML/JS/CSS ou une restauration.
  const initialZoomCompact=zoomStored(ZOOM_COMPACT_KEY,'0')==='1';
  let zoomCompact=initialZoomCompact;
  const zoomDock=document.createElement('div');zoomDock.id='__vwb_zoom_dock';zoomDock.setAttribute('role','group');zoomDock.setAttribute('aria-label','Zoom de la page web');
  zoomDock.classList.toggle('compact',initialZoomCompact);
  zoomDock.innerHTML='<div class="vwb-zoom-full"><button type="button" data-zoom="minus" title="Dézoomer (Ctrl/Cmd + -)" aria-label="Dézoomer">−</button><input type="range" min="20" max="400" step="5" value="100" aria-label="Niveau de zoom de la page"><button type="button" data-zoom="plus" title="Zoomer (Ctrl/Cmd + +)" aria-label="Zoomer">+</button><button type="button" data-zoom="reset" class="vwb-zoom-value" aria-label="Cliquer deux fois pour réinitialiser le zoom à 100 %" aria-pressed="false">100 %</button><button type="button" data-zoom="compact" title="Réduire la barre de zoom" aria-label="Réduire la barre de zoom">›</button></div><button type="button" class="vwb-zoom-compact" data-zoom="expand" title="Afficher la barre de zoom"><span>⌕</span><span class="pct">100 %</span></button><div class="vwb-zoom-reset-tip" role="status" aria-live="polite">Reclique pour réinitialiser à 100 %</div>';
  vwbUiMount.appendChild(zoomDock);
  // Read-only address bar. Local previews show the actual localhost URL;
  // external preview modes show the external destination rather than the proxy URL.
  const urlDock=document.createElement('div');
  urlDock.id='__vwb_url_dock';
  urlDock.setAttribute('role','group');
  urlDock.setAttribute('aria-label','Adresse de la page affichée');
  urlDock.innerHTML='<div class="vwb-url-full"><button type="button" data-url="compact" title="Réduire la barre d’adresse" aria-label="Réduire la barre d’adresse">‹</button><input class="vwb-url-value" type="text" readonly aria-label="URL de la page" spellcheck="false"><button type="button" data-url="copy" title="Copier l’URL" aria-label="Copier l’URL">⧉</button></div><button type="button" class="vwb-url-compact" data-url="expand" title="Afficher l’URL de la page" aria-label="Afficher la barre d’adresse">↗</button>';
  let urlCompact=zoomStored('__vwb_url_dock_compact_v1','0')==='1';
  // DEV.48 : l'état demandé par l'utilisateur reste distinct de l'état imposé
  // par manque de place ; ne jamais écraser ses préférences enregistrées.
  const DOCK_ZOOM_FULL_WIDTH=290,DOCK_ZOOM_COMPACT_WIDTH=70;
  const DOCK_URL_FULL_WIDTH=360,DOCK_URL_MIN_WIDTH=245,DOCK_URL_COMPACT_WIDTH=43;
  const DOCK_LAYOUT_GAP=10,DOCK_STACK_GAP=8;
  let dockSafetyCompact=false,dockSafetyInitialized=false,dockStacked=false,dockLayoutInitialized=false;
  // DEV.52 : les reflows de viewport n'animent jamais les LARGEURS des docks.
  // Le clic manuel reste animé ; la sécurité responsive conserve son fondu.
  let dockMeasuredViewport=-1,dockMeasuredUsable=-1,dockSnapTimer=0;
  function snapResponsiveDockGeometry(){
    zoomDock.classList.add('__vwb_layout_snap');
    urlDock.classList.add('__vwb_layout_snap');
    clearTimeout(dockSnapTimer);
    dockSnapTimer=setTimeout(function(){
      zoomDock.classList.remove('__vwb_layout_snap');
      urlDock.classList.remove('__vwb_layout_snap');
    },110);
  }
  const dockSafetyTimers=new WeakMap();
  function effectiveZoomCompact(){return zoomCompact||dockSafetyCompact;}
  function effectiveUrlCompact(){return urlCompact||dockSafetyCompact;}
  function flashDockSafetyDenied(button){
    if(!button)return;
    button.classList.remove('vwb-dock-expand-denied');
    void button.offsetWidth; // nouvelle animation même après plusieurs clics rapprochés
    button.classList.add('vwb-dock-expand-denied');
    clearTimeout(button.__vwbDeniedTimer);
    button.__vwbDeniedTimer=setTimeout(function(){button.classList.remove('vwb-dock-expand-denied');},620);
  }
  function animateDockSafety(dock,entering){
    clearTimeout(dockSafetyTimers.get(dock));
    dock.classList.remove('__vwb_safety_enter','__vwb_safety_exit');
    if(vwbUiHost.classList.contains('__vwb_booting'))return;
    void dock.offsetWidth;
    dock.classList.add(entering?'__vwb_safety_enter':'__vwb_safety_exit');
    dockSafetyTimers.set(dock,setTimeout(function(){dock.classList.remove('__vwb_safety_enter','__vwb_safety_exit');},340));
  }
  urlDock.classList.toggle('compact',effectiveUrlCompact());
  vwbUiMount.appendChild(urlDock);
  const urlInput=urlDock.querySelector('.vwb-url-value');
  let urlHoverNeedsMovement=false,urlExpansionX=0,urlExpansionY=0;
  function currentPreviewAddress(){
    const href=location.href;
    try{
      const u=new URL(href);
      if((u.pathname==='/__vwb/external'||u.pathname==='/__vwb/external-browser')){
        return u.searchParams.get('url')||String(CONFIG.externalSourceUrl||'')||href;
      }
    }catch(_){}
    // Afficher le fichier réel seulement dans l'aperçu local VWB.
    if(CONFIG.localFileUrl){try{const address=new URL(href);if(address.hostname==='127.0.0.1'||address.hostname==='localhost')return CONFIG.localFileUrl;}catch(_){}}
    return href;
  }
  function syncAddressBar(){
    const address=currentPreviewAddress();
    if(urlInput.value!==address)urlInput.value=address;
    urlInput.removeAttribute('title');
    urlDock.removeAttribute('title');
    urlDock.classList.toggle('compact',effectiveUrlCompact());
  }
  urlDock.addEventListener('click',async function(e){
    const btn=e.target.closest('button[data-url]');if(!btn)return;
    e.preventDefault();e.stopPropagation();
    if(btn.dataset.url==='compact'||btn.dataset.url==='expand'){
      if(btn.dataset.url==='expand'&&dockSafetyCompact){flashDockSafetyDenied(btn);return;}
      urlCompact=btn.dataset.url==='compact';
      hideVwbDockTip();
      // Préserver la position du tooltip de l'ANCIEN bouton avant que
      // display:none et la largeur animée ne changent sa géométrie.
      const retainedTip=prepareDockToggleTooltip(btn);
      // Ne jamais interpréter un élément qui glisse SOUS un curseur immobile comme un survol réel.
      urlHoverNeedsMovement=true;urlExpansionX=e.clientX;urlExpansionY=e.clientY;
      try{localStorage.setItem('__vwb_url_dock_compact_v1',urlCompact?'1':'0');}catch(_){}
      syncAddressBar();followZoomDock(330);
      pinDockToggleTooltip(urlDock,urlDock.querySelector('[data-url="'+(effectiveUrlCompact()?'expand':'compact')+'"]'),retainedTip);
    }else if(btn.dataset.url==='copy'){
      const value=currentPreviewAddress();
      let copied=false;
      try{await navigator.clipboard.writeText(value);copied=true;}
      catch(_){try{urlInput.focus();urlInput.select();copied=document.execCommand('copy')===true;}catch(__){}}
      if(!urlCompact){hideActionTooltip();showVwbDockTip(urlDock,copied?'URL copiée dans le presse-papiers':'Impossible de copier l’URL',1500);}
    }
  });
  // Trois états de layout : sur une ligne -> URL au-dessus du Zoom ->
  // les deux boutons compacts obligatoires, même si l'utilisateur demande
  // l'expansion. Hystérésis sur les seuils pour éviter les va-et-vient.
  function updateDockResponsiveState(left,right){
    const viewport=Math.max(1,Math.min(innerWidth,document.documentElement.clientWidth||innerWidth));
    const usable=Math.max(0,viewport-left-right);
    // Les deux barres pleines doivent tenir individuellement avec des marges.
    const compactEnter=DOCK_ZOOM_FULL_WIDTH+16; // 306px nets
    const compactExit=DOCK_ZOOM_FULL_WIDTH+32;  // 322px nets
    const nextSafety=dockSafetyCompact?usable<compactExit:usable<compactEnter;
    const layoutResized=dockMeasuredViewport>=0&&(
      Math.abs(dockMeasuredViewport-viewport)>.5||Math.abs(dockMeasuredUsable-usable)>.5);
    dockMeasuredViewport=viewport;dockMeasuredUsable=usable;
    if(!dockSafetyInitialized||nextSafety!==dockSafetyCompact){
      const animate=dockSafetyInitialized&&nextSafety!==dockSafetyCompact;
      dockSafetyCompact=nextSafety;
      dockSafetyInitialized=true;
      zoomDock.classList.toggle('compact',effectiveZoomCompact());
      urlDock.classList.toggle('compact',effectiveUrlCompact());
      zoomDock.classList.toggle('__vwb_auto_compact',dockSafetyCompact);
      urlDock.classList.toggle('__vwb_auto_compact',dockSafetyCompact);
      if(animate){animateDockSafety(zoomDock,nextSafety);animateDockSafety(urlDock,nextSafety);}
    }
    // Le seuil côte à côte tient compte de l'état réellement désiré : une
    // barre compactée MANUELLEMENT libère de la place pour l'autre.
    const zoomWidth=effectiveZoomCompact()?DOCK_ZOOM_COMPACT_WIDTH:DOCK_ZOOM_FULL_WIDTH;
    const urlWidth=effectiveUrlCompact()?DOCK_URL_COMPACT_WIDTH:DOCK_URL_MIN_WIDTH;
    const inlineRequired=zoomWidth+urlWidth+DOCK_LAYOUT_GAP;
    const nextStacked=dockSafetyCompact||(
      dockLayoutInitialized&&dockStacked
        ?usable<inlineRequired+12
        :usable<inlineRequired
    );
    const changedStacking=dockLayoutInitialized&&dockStacked!==nextStacked;
    dockStacked=nextStacked;
    dockLayoutInitialized=true;
    if(layoutResized||changedStacking)snapResponsiveDockGeometry();
    zoomDock.classList.toggle('__vwb_stacked',dockStacked);
    urlDock.classList.toggle('__vwb_stacked',dockStacked);
    return {viewport,usable,zoomWidth,left,right};
  }
  function positionAddressDock(layout){
    if(!layout)return;
    const topZoom=parseFloat(zoomDock.style.top);
    const zoomTop=Number.isFinite(topZoom)?topZoom:12;
    const nextTop=dockStacked?Math.max(6,Math.round(zoomTop-42-DOCK_STACK_GAP)):zoomTop;
    // En disposition empilée, aligner les DEUX barres sur le même bord droit.
    // Les versions compactes doivent également être réellement l'une AU-DESSUS
    // de l'autre, pas URL tout à gauche et Zoom tout à droite.
    const urlAvailable=dockStacked
      ?(effectiveUrlCompact()?DOCK_URL_COMPACT_WIDTH:Math.min(DOCK_URL_FULL_WIDTH,Math.max(DOCK_URL_MIN_WIDTH,layout.usable)))
      :Math.max(DOCK_URL_COMPACT_WIDTH,layout.usable-layout.zoomWidth-DOCK_LAYOUT_GAP);
    // En pile, ancrage PHYSIQUE du bord droit : la largeur peut changer
    // sans déplacer le bouton situé à droite. En ligne, conserver le bord gauche.
    const nextLeft=dockStacked?'auto':Math.max(6,layout.left)+'px';
    const nextRight=dockStacked?layout.right+'px':'auto';
    const nextTopCss=nextTop+'px',nextSpace=Math.floor(urlAvailable)+'px';
    if(urlDock.style.getPropertyValue('left')!==nextLeft)
      urlDock.style.setProperty('left',nextLeft,'important');
    if(urlDock.style.getPropertyValue('right')!==nextRight)
      urlDock.style.setProperty('right',nextRight,'important');
    if(urlDock.style.top!==nextTopCss)urlDock.style.top=nextTopCss;
    if(urlDock.style.getPropertyValue('--vwb-url-available')!==nextSpace)
      urlDock.style.setProperty('--vwb-url-available',nextSpace);
  }
  // Les deux barres partagent désormais le gestionnaire de survol principal.
  // Ce noeud reste exclusivement réservé à la confirmation temporaire de copie.
  const dockTip=document.createElement('div');dockTip.id='__vwb_dock_tip';dockTip.setAttribute('role','tooltip');vwbUiMount.appendChild(dockTip);
  let dockTipHideTimer=0,dockTipAnchor=null,dockTipSticky=false;
  function hideVwbDockTip(){clearTimeout(dockTipHideTimer);dockTipHideTimer=0;dockTipAnchor=null;dockTipSticky=false;dockTip.classList.remove('show');}
  function showVwbDockTip(el,message,duration){
    if(!el||!el.isConnected)return;
    hideVwbDockTip();dockTipAnchor=el;dockTipSticky=!!duration;dockTip.textContent=String(message||'');
    const r=el.getBoundingClientRect();
    const maxWidth=Math.min(460,innerWidth-24);
    dockTip.style.maxWidth=maxWidth+'px';
    const w=Math.min(maxWidth,dockTip.offsetWidth||260),h=dockTip.offsetHeight||33;
    dockTip.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2)))+'px';
    dockTip.style.top=Math.round(Math.max(7,r.top-h-7))+'px';
    dockTip.classList.add('show');
    if(duration)dockTipHideTimer=setTimeout(hideVwbDockTip,duration);
  }
  function urlIsTruncated(){
    if(urlCompact||!urlInput.isConnected||urlInput.clientWidth<1)return false;
    if(urlInput.scrollWidth>urlInput.clientWidth+2)return true;
    try{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      const cs=getComputedStyle(urlInput);ctx.font=cs.font;
      const horizontalPadding=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
      return ctx.measureText(currentPreviewAddress()).width>urlInput.clientWidth-horizontalPadding-2;
    }catch(_){return false;}
  }
  function dockTipLabel(target){
    // pointermove peut survoler le vide du dock après un reflow.
    if(!target || target.nodeType!==1)return '';
    if(target===urlInput)return urlIsTruncated()?currentPreviewAddress():'';
    if(target===zoomRange)return ''; // Inutile : le bouton pourcentage possède déjà son tooltip.
    if(target===zoomResetButton)return 'Zoom actuel : '+pageZoom+' %';
    if(target.closest('#__vwb_url_dock')){
      const id=target.dataset.url;
      if(id==='expand'&&dockSafetyCompact)return 'Espace insuffisant';
      return ({copy:'Copier l’URL de la page',compact:'Réduire la barre d’adresse',expand:'Afficher la barre d’adresse'})[id]||'';
    }
    const id=target.dataset.zoom;
    if(id==='expand'&&dockSafetyCompact)return 'Espace insuffisant';
    return ({minus:pageZoom<=20?'Zoom minimal atteint · impossible de dézoomer':'Réduire le zoom de 10 %',plus:pageZoom>=400?'Zoom maximal atteint · impossible de zoomer':'Augmenter le zoom de 10 %',compact:'Réduire la barre de zoom',expand:'Afficher la barre de zoom',reset:'Zoom actuel : '+pageZoom+' %'})[id]||'';
  }
  [urlDock,zoomDock].forEach(function(dock){
    dock.addEventListener('pointerover',function(e){
      const target=e.target.closest('button,input');if(!target||!dock.contains(target))return;
      // Le reflow d'un dock sous une souris immobile n'est pas un nouveau hover.
      if(dockToggleTooltipPinned(dock))return;
      if(dock===urlDock&&urlHoverNeedsMovement&&target===urlInput)return;
      const label=dockTipLabel(target);if(!label)return;
      // Même moteur de hover / transition que les boutons VWB ; sans délai
      // artificiel pour les barres URL et zoom.
      activateActionTooltip(target,0);
    });
    dock.addEventListener('pointermove',function(e){
      if(dockToggleTooltipPinned(dock)){
        const target=e.target&&e.target.nodeType===1?e.target.closest('button,input'):null;
        if(!releaseDockToggleTipForMovement(dock,target,e.clientX,e.clientY))return;
        // Ne jamais déclencher de tooltip avec une cible absente ou sortie du dock.
        if(!target||!dock.contains(target)){hideActionTooltip();return;}
        const next=dockTipLabel(target);
        if(next)activateActionTooltip(target,0);
        else hideActionTooltip();
      }
      if(!urlHoverNeedsMovement||dock!==urlDock)return;
      if(Math.hypot(e.clientX-urlExpansionX,e.clientY-urlExpansionY)<2)return;
      urlHoverNeedsMovement=false;
      const target=e.target.closest('button,input');
      // Un nouvel input réellement survolé est valide ; un bouton déjà actif
      // ne doit pas relancer son fade pour chaque pixel parcouru.
      if(target&&urlDock.contains(target)&&actionTipTarget!==target){
        const label=dockTipLabel(target);if(label)activateActionTooltip(target,0);
      }
    });
    dock.addEventListener('pointerout',function(e){
      // pointerout peut être émis simplement car l'ancien bouton est masqué.
      if(dockToggleTooltipPinned(dock))return;
      const target=e.target.closest('button,input');if(!target||!dock.contains(target))return;
      if(e.relatedTarget&&target.contains(e.relatedTarget))return;
      if(actionTipTarget===target)hideActionTooltip();
    });
    // Navigation clavier : le focus reçoit la même bulle animée que le survol.
    dock.addEventListener('focusin',function(e){
      const target=e.target.closest&&e.target.closest('button,input');
      if(!target||!dock.contains(target)||!dockTipLabel(target))return;
      if(dock===urlDock&&urlHoverNeedsMovement&&target===urlInput)return;
      activateActionTooltip(target,0);
    });
    dock.addEventListener('focusout',function(e){
      if(dockToggleTooltipPinned(dock))return;
      const target=e.target.closest&&e.target.closest('button,input');
      if(target===actionTipTarget&&!target.matches(':hover'))hideActionTooltip();
    });
    dock.addEventListener('pointerleave',function(){
      if(dockToggleTooltipPinned(dock)){
        clearDockToggleTooltipPin();
        hideActionTooltip();
      }
    });
    dock.querySelectorAll('button[title],input[title]').forEach(function(btn){btn.removeAttribute('title');});
  });
  syncAddressBar();
  // Handles history.replaceState in external-browser mode without network traffic.
  setInterval(function(){if(!urlInput.isConnected)return;syncAddressBar();},1000);

  const zoomRange=zoomDock.querySelector('input[type=range]');
  let pageZoom=Math.max(20,Math.min(400,Math.round((Number(zoomStored(ZOOM_KEY,'100'))||100)/5)*5));
  // Geometry correction for Chromium/WebView zoom implementations where
  // getBoundingClientRect on elements INSIDE body is reported in pre-zoom
  // coordinates, but fixed VWB overlays OUTSIDE body use viewport pixels.
  // On engines where getBoundingClientRect already includes CSS zoom (normal
  // Chromium behavior), do NOT multiply by zoom again.
  function pageOverlayRect(el){
    const r=el.getBoundingClientRect();
    if(pageZoom===100||!document.body||!(el===document.body||document.body.contains(el)))return r;
    const body=document.body;
    const logical=body.offsetWidth;
    if(!(logical>8))return r;
    const bodyRect=body.getBoundingClientRect();
    const measuredZoom=bodyRect.width/logical;
    const requestedZoom=pageZoom/100;
    const bodyTransform=getComputedStyle(body).transform;
    // Only compensate the demonstrated unscaled-rect variant; transformed
    // author bodies and engines that already report zoomed pixels are left
    // unchanged. Use a tolerance for fractional layout rounding.
    if((bodyTransform&&bodyTransform!=='none')||Math.abs(measuredZoom-1)>0.04||Math.abs(requestedZoom-1)<0.005)return r;
    const k=requestedZoom;
    const left=r.left*k,top=r.top*k,width=r.width*k,height=r.height*k;
    return {left,top,width,height,right:left+width,bottom:top+height,x:left,y:top};
  }

  const zoomResetButton=zoomDock.querySelector('[data-zoom=reset]');
  const ZOOM_RESET_ARM_MS=2000;
  const zoomResetTip=zoomDock.querySelector('.vwb-zoom-reset-tip');
  // Toujours afficher le niveau de zoom dans le tooltip, quelle que soit la valeur.
  // Un double-clic à 100 % anime seulement le bouton : 300 ms de montée,
  // puis 300 ms de disparition, sans notification ou message supplémentaire.
  let zoomResetDeniedTimer=0;
  function clearZoomResetDenied(){
    clearTimeout(zoomResetDeniedTimer);zoomResetDeniedTimer=0;
    zoomResetButton.classList.remove('vwb-zoom-reset-denied');
  }
  function flashZoomResetDenied(){
    clearZoomResetDenied();
    // Réinitialiser l'animation pour que deux doubles-clics successifs
    // déclenchent bien deux flashs complets.
    void zoomResetButton.offsetWidth;
    zoomResetButton.classList.add('vwb-zoom-reset-denied');
    zoomResetDeniedTimer=setTimeout(clearZoomResetDenied,600);
  }
  let zoomResetArmed=false,zoomResetTimer=0,zoomResetTick=0,zoomResetDeadline=0;
  function disarmZoomReset(){
    clearTimeout(zoomResetTimer);clearInterval(zoomResetTick);zoomResetTimer=0;zoomResetTick=0;zoomResetDeadline=0;zoomResetArmed=false;
    zoomResetButton.classList.remove('reset-armed');zoomResetTip.classList.remove('show');
    zoomResetButton.setAttribute('aria-pressed','false');
    zoomResetButton.removeAttribute('title');
  }
  function clickZoomReset(clickCount){
    if(pageZoom===100){
      disarmZoomReset();
      // Un simple clic ne change rien. Double-clic : signal visuel uniquement.
      if(clickCount>=2)flashZoomResetDenied();
      return;
    }
    clearZoomResetDenied();
    if(zoomResetArmed){disarmZoomReset();applyPageZoom(100);return;}
    zoomResetArmed=true;
    zoomResetButton.classList.add('reset-armed');zoomResetTip.classList.add('show');
    zoomResetButton.setAttribute('aria-pressed','true');
    zoomResetButton.removeAttribute('title');
    zoomResetDeadline=performance.now()+ZOOM_RESET_ARM_MS;
    function refreshZoomResetCountdown(){if(!zoomResetArmed)return;const remaining=Math.max(0,Math.ceil((zoomResetDeadline-performance.now())/100)/10);zoomResetTip.textContent='Reclique pour revenir à 100 % · '+remaining.toFixed(1)+' s';}
    refreshZoomResetCountdown();zoomResetTick=setInterval(refreshZoomResetCountdown,90);
    zoomResetTimer=setTimeout(disarmZoomReset,ZOOM_RESET_ARM_MS);
  }
  // Un clic ailleurs annule immédiatement l'armement, sans fermer la barre.
  document.addEventListener('pointerdown',function(e){
    if(zoomResetArmed&&!vwbEventInside(e,zoomResetButton))disarmZoomReset();
  },true);
  document.addEventListener('keydown',function(e){if(zoomResetArmed&&e.key==='Escape')disarmZoomReset();},true);
  function zoomClamp(n){return Math.max(20,Math.min(400,Math.round(n/5)*5));}
  // Buttons/shortcuts always land on a 10% boundary, including after
  // the 5% wheel, slider or a legacy saved 25% zoom value.
  function zoomButtonStep(direction){
    const epsilon=.00001;
    const boundary=direction>0?Math.floor((pageZoom+epsilon)/10)*10+10:Math.ceil((pageZoom-epsilon)/10)*10-10;
    return zoomClamp(boundary);
  }
  function syncZoomUi(){
    zoomRange.value=String(pageZoom);
    zoomDock.querySelector('.vwb-zoom-value').textContent=pageZoom+' %';
    zoomDock.querySelector('.pct').textContent=pageZoom+' %';
    zoomDock.classList.toggle('compact',effectiveZoomCompact());
    // Use the actual rendered compact button width; no empty left gutter.
    zoomDock.style.setProperty('--vwb-zoom-compact-width','70px');
    // aria-disabled keeps the buttons hoverable, unlike native disabled: the
    // explanatory tooltip must remain visible at both zoom limits.
    zoomDock.querySelector('[data-zoom=minus]').setAttribute('aria-disabled',String(pageZoom<=20));
    zoomDock.querySelector('[data-zoom=plus]').setAttribute('aria-disabled',String(pageZoom>=400));
    // Le reset ne devient JAMAIS grisé/inactif à 100 % ; seul son texte varie.
    zoomResetButton.removeAttribute('aria-disabled');
    zoomResetButton.classList.remove('vwb-zoom-reset-inactive');
    zoomResetButton.setAttribute('aria-label',dockTipLabel(zoomResetButton));
    // Live text replacement WITHOUT hideActionTooltip or actionTipAppear.
    queueMicrotask(function(){if(actionTipTarget&&zoomDock.contains(actionTipTarget)&&actionTooltip.classList.contains('show')){const next=dockTipLabel(actionTipTarget);if(next&&actionTooltip.textContent!==next){actionTooltip.textContent=next;positionActionTooltip(actionTipTarget);}}});
  }
  // Le zoom agrandit le document sans agrandir l'espace de défilement à sa
  // fin. Avec le panneau VWB fixe, les derniers éléments peuvent rester
  // inaccessibles sous la barre même lorsque le scroll est au maximum.
  // La réserve temporaire reste HORS du body zoomé, donc en pixels viewport.
  // Elle n'affecte aucun fichier HTML/CSS de l'utilisateur et disparaît à 100 %.
  function syncPageZoomStyles(){
    const active=pageZoom!==100;
    const panelVisible=root.isConnected&&root.style.display!=='none'&&!STATE.hidden&&!document.documentElement.classList.contains('__vwb_narrow_view');
    // Garder le dernier élément HTML sélectionnable AU-DESSUS des barres flottantes
    // et du panneau, même à 100 % lorsqu'il est entièrement déployé.
    const dockHeight=Math.max(zoomDock.offsetHeight||42,urlDock.offsetHeight||42);
    const clearance=panelVisible?Math.max(0,Math.ceil(root.getBoundingClientRect().height)+dockHeight+42):0;
    const css=(active?'body{zoom:'+pageZoom+'% !important;}':'')+
      (clearance?'html::after{content:""!important;display:block!important;height:'+clearance+'px!important;width:0!important;max-width:0!important;margin:0!important;padding:0!important;border:0!important;background:none!important;visibility:hidden!important;pointer-events:none!important;}':'');
    if(zoomStyle.textContent!==css)zoomStyle.textContent=css;
  }
  function applyPageZoom(next,anchor){
    next=zoomClamp(next);
    if(next===pageZoom)return;
    const previous=pageZoom;
    const ax=anchor&&Number.isFinite(anchor.x)?anchor.x:innerWidth/2;
    const ay=anchor&&Number.isFinite(anchor.y)?anchor.y:innerHeight/2;
    const oldX=scrollX,oldY=scrollY;
    // Le zoom recompose la page, tandis que les cadres VWB restent en pixels
    // de viewport. Une ancienne cible de survol et le cycle enfant/parent ne
    // doivent jamais survivre à ce changement de géométrie.
    STATE.clickCycle=null;
    clearHover();hideHoverInfo();
    pageZoom=next;
    clearZoomResetDenied();
    // Rien n'est enregistré dans les fichiers de l'utilisateur : style temporaire.
    syncPageZoomStyles();
    try{localStorage.setItem(ZOOM_KEY,String(next));}catch(_){}
    syncZoomUi();
    const ratio=next/previous;
    requestAnimationFrame(function(){
      window.scrollTo({left:Math.max(0,(oldX+ax)*ratio-ax),top:Math.max(0,(oldY+ay)*ratio-ay),behavior:'instant'});
      updateBox();
      requestAnimationFrame(updateBox);
    });
  }
  function positionZoomDock(){
    const visible=root.isConnected&&root.style.display!=='none'&&!STATE.hidden;
    const rect=visible?root.getBoundingClientRect():null;
    const viewport=Math.max(1,Math.min(innerWidth,document.documentElement.clientWidth||innerWidth));
    const left=rect?Math.max(8,Math.round(rect.left)):12;
    const right=rect?Math.max(8,Math.round(viewport-rect.right)):12;
    const layout=updateDockResponsiveState(left,right);
    const baseTop=rect?Math.round(rect.top-zoomDock.offsetHeight-10):Math.round(innerHeight-zoomDock.offsetHeight-62);
    // Réserver une vraie rangée supérieure pour l'URL dans le mode empilé.
    // Sans cela, à faible hauteur le max(7px) superposerait les deux docks.
    const stackedFloor=dockStacked?7+42+DOCK_STACK_GAP:7;
    const zoomTop=Math.max(stackedFloor,baseTop);
    const nextRight=right+'px',nextTop=zoomTop+'px';
    if(zoomDock.style.right!==nextRight)zoomDock.style.right=nextRight;
    if(zoomDock.style.top!==nextTop)zoomDock.style.top=nextTop;
    positionAddressDock(layout);
    syncPageZoomStyles();
  }
  let zoomFollowUntil=0,zoomFollowFrame=0;
  let zoomReattachTimer=0;
  function smoothZoomDetach(){
    clearTimeout(zoomReattachTimer);zoomDock.classList.remove('reattaching');zoomDock.classList.add('detaching');urlDock.classList.remove('reattaching');urlDock.classList.add('detaching');
    // Toujours démarrer depuis la position visible pour éviter une téléportation.
    positionZoomDock();followZoomDock(450);
    zoomReattachTimer=setTimeout(function(){zoomDock.classList.remove('detaching');urlDock.classList.remove('detaching');positionZoomDock();},470);
  }
  function smoothZoomReattach(){
    clearTimeout(zoomReattachTimer);
    zoomDock.classList.remove('detaching');zoomDock.classList.add('reattaching');urlDock.classList.remove('detaching');urlDock.classList.add('reattaching');
    // The fixed dock follows the real geometry of the animated VWB root.
    followZoomDock(720);
    zoomReattachTimer=setTimeout(function(){zoomDock.classList.remove('reattaching');urlDock.classList.remove('reattaching');positionZoomDock();},730);
  }
  function followZoomDock(ms){
    zoomFollowUntil=Math.max(zoomFollowUntil,performance.now()+(ms||500));
    if(zoomFollowFrame)return;
    const step=function(){zoomFollowFrame=0;positionZoomDock();
      // Suivre les géométries réelles des deux docks pendant leurs 250 ms de
      // transition. Le tooltip épinglé garde le même axe que le survol suivant.
      if(dockToggleTipPin&&dockToggleTipPin.target&&dockToggleTipPin.target.isConnected){
        const dr=dockToggleTipPin.dock.getBoundingClientRect();
        const edgeX=dockToggleTipPin.dock===zoomDock?dr.right:dr.left;
        if(Math.abs(dr.top-dockToggleTipPin.dockTop)>2 || Math.abs(edgeX-dockToggleTipPin.edgeX)>2){
          positionActionTooltip(dockToggleTipPin.target,true);
          dockToggleTipPin.dockTop=dr.top;dockToggleTipPin.edgeX=edgeX;
        }
      }
      if(performance.now()<zoomFollowUntil)zoomFollowFrame=requestAnimationFrame(step);
    };
    zoomFollowFrame=requestAnimationFrame(step);
  }
  if(typeof ResizeObserver==='function'){
    const zoomResizeObserver=new ResizeObserver(function(){positionZoomDock();});
    zoomResizeObserver.observe(root);
  }
  addEventListener('resize',positionZoomDock,{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',positionZoomDock,{passive:true});
  root.querySelector('#__vwb_resize_handle').addEventListener('pointerdown',function(){followZoomDock(1600);},true);
  root.querySelector('#__vwb_resize_handle').addEventListener('pointermove',function(){if(STATE.menuResizing)followZoomDock(300);},true);
  root.querySelector('#__vwb_resize_handle').addEventListener('pointerup',function(){followZoomDock(700);},true);
  root.querySelector('#__vwb_collapse').addEventListener('click',function(){followZoomDock(660);});
  root.querySelector('#__vwb_hide').addEventListener('click',function(){followZoomDock(720);});
  vwbFab.addEventListener('pointerup',function(){followZoomDock(750);});
  zoomDock.addEventListener('click',function(e){
    const btn=e.target.closest('button[data-zoom]');if(!btn)return;
    e.preventDefault();e.stopPropagation();
    const isDockToggle=btn.dataset.zoom==='compact'||btn.dataset.zoom==='expand';
    // Pin the tooltip BEFORE zoom-induced layout/scroll changes. A synthetic
    // pointerout caused by reflow must not make the tooltip fade out.
    if(btn.dataset.zoom==='expand'&&dockSafetyCompact){flashDockSafetyDenied(btn);return;}
    const retainedTip=(isDockToggle||btn.matches(':hover'))?prepareDockToggleTooltip(btn):null;
    if(!isDockToggle&&retainedTip)pinDockToggleTooltip(zoomDock,btn,retainedTip);
    switch(btn.dataset.zoom){
      case 'minus':disarmZoomReset();applyPageZoom(zoomButtonStep(-1));break;
      case 'plus':disarmZoomReset();applyPageZoom(zoomButtonStep(1));break;
      case 'reset':clickZoomReset(e.detail);break;
      case 'compact':disarmZoomReset();zoomCompact=true;break;
      case 'expand':disarmZoomReset();zoomCompact=false;break;
    }
    try{localStorage.setItem(ZOOM_COMPACT_KEY,zoomCompact?'1':'0');}catch(_){}
    syncZoomUi();followZoomDock(310);
    if(!isDockToggle&&retainedTip){
      // Update in place; preserve the same visible bubble and original position.
      const next=dockTipLabel(btn);
      if(actionTooltip.textContent!==next)actionTooltip.textContent=next;
      actionTipTarget=btn;
      actionTooltip.classList.add('show');
    }
    if(isDockToggle)pinDockToggleTooltip(zoomDock,zoomDock.querySelector('[data-zoom="'+(effectiveZoomCompact()?'expand':'compact')+'"]'),retainedTip);
  });
  zoomRange.addEventListener('input',function(e){disarmZoomReset();applyPageZoom(Number(e.target.value));});
  function zoomShortcut(e){
    if(e.defaultPrevented||e.isComposing||!(e.metaKey||e.ctrlKey)||e.altKey||e.shiftKey)return;
    // Un champ en cours de saisie (page ou VWB) garde son clavier natif.
    if(vwbKeyboardTextTarget(e)||vwbKeyboardInUi(e)||vwbKeyboardModalOpen())return;
    const k=String(e.key||'');let next=null;
    if(k==='+'||k==='='||k==='Add'||e.code==='NumpadAdd')next=zoomButtonStep(1);
    else if(k==='-'||k==='_'||k==='Subtract'||e.code==='NumpadSubtract')next=zoomButtonStep(-1);
    else if(k==='0'||e.code==='Numpad0')next=100;
    if(next===null)return;
    e.preventDefault();e.stopImmediatePropagation();disarmZoomReset();applyPageZoom(next);
  }
  document.addEventListener('keydown',zoomShortcut,true);
  // Ctrl/Cmd + molette : palier de 10 %, accumulation des petits mouvements
  // (trackpad compris) et cadence limitée pour éviter les zooms trop brusques.
  const ZOOM_WHEEL_THRESHOLD=95,ZOOM_WHEEL_COOLDOWN=105;
  let zoomWheelAccum=0,zoomWheelLast=0,zoomWheelAppliedAt=-Infinity;
  document.addEventListener('wheel',function(e){
    if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
    if(isBuilder(e.target))return;
    e.preventDefault();e.stopImmediatePropagation();
    const now=performance.now();
    const raw=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    if(!Number.isFinite(raw)||raw===0)return;
    if(now-zoomWheelLast>350 || (zoomWheelAccum!==0&&Math.sign(zoomWheelAccum)!==Math.sign(raw)))zoomWheelAccum=0;
    zoomWheelLast=now;
    zoomWheelAccum+=raw;
    if(Math.abs(zoomWheelAccum)<ZOOM_WHEEL_THRESHOLD || now-zoomWheelAppliedAt<ZOOM_WHEEL_COOLDOWN)return;
    const sign=Math.sign(zoomWheelAccum);
    zoomWheelAccum-=sign*ZOOM_WHEEL_THRESHOLD;
    zoomWheelAccum=Math.max(-ZOOM_WHEEL_THRESHOLD,Math.min(ZOOM_WHEEL_THRESHOLD,zoomWheelAccum));
    zoomWheelAppliedAt=now;
    disarmZoomReset();
    applyPageZoom(pageZoom-sign*10,{x:e.clientX,y:e.clientY});
  },{capture:true,passive:false});
  syncPageZoomStyles();
  syncZoomUi();requestAnimationFrame(positionZoomDock);
  // DEV.14: Protect when either axis of the VS Code preview becomes unusable.
  // Independent hysteresis prevents oscillation when hovering a resize boundary.
  const NARROW_ENTER_PX=650,NARROW_EXIT_PX=710;
  const SHORT_ENTER_PX=400,SHORT_EXIT_PX=460;
  let narrowWidthActive=false,shortHeightActive=false,narrowViewActive=false;
  let guardExitTimer=0;
  const guardTitle=narrowGuard.querySelector('strong');
  const guardDirection=narrowGuard.querySelector('.vwb-guard-direction');
  function updateNarrowView(){
    const width=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth);
    const height=Math.min(innerHeight,document.documentElement.clientHeight||innerHeight);
    narrowWidthActive=narrowWidthActive?width<NARROW_EXIT_PX:width<NARROW_ENTER_PX;
    shortHeightActive=shortHeightActive?height<SHORT_EXIT_PX:height<SHORT_ENTER_PX;
    const next=narrowWidthActive||shortHeightActive;
    // Keep the message accurate when a second axis becomes constrained.
    guardTitle.textContent=narrowWidthActive&&shortHeightActive?'Fenêtre de prévisualisation trop petite':narrowWidthActive?'Fenêtre de prévisualisation trop étroite':'Fenêtre de prévisualisation trop basse';
    guardDirection.textContent=narrowWidthActive&&shortHeightActive?'↔ ↕ Agrandissez la fenêtre de prévisualisation dans VS Code.':narrowWidthActive?'↔ Élargissez la fenêtre de prévisualisation dans VS Code.':'↕ Augmentez la hauteur de la prévisualisation dans VS Code.';
    if(next===narrowViewActive)return;
    narrowViewActive=next;
    clearTimeout(guardExitTimer);root.classList.remove('__vwb_guard_exiting');
    // Ne jamais retarder l'entrée en sécurité. En sortie, une surcouche
    // évanescente masque le saut de disposition sans bloquer les interactions.
    if(!next&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
      root.classList.add('__vwb_guard_exiting');
      guardExitTimer=setTimeout(function(){root.classList.remove('__vwb_guard_exiting');guardExitTimer=0;},220);
    }
    root.classList.toggle('__vwb_narrow',next);
    document.documentElement.classList.toggle('__vwb_narrow_view',next);
    if(next){
      hideActionTooltip();hideVwbDockTip();
      const active=document.activeElement;
      if(active&&root.contains(active)&&active!==narrowGuard)try{active.blur();}catch(_){}
    }
    // Do not modify editor mode, selected element, active tab, history or height.
    requestAnimationFrame(positionZoomDock);
  }
  addEventListener('resize',updateNarrowView,{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',updateNarrowView,{passive:true});
  requestAnimationFrame(updateNarrowView);

  const searchPanel=document.createElement('div');searchPanel.id='__vwb_search_panel';searchPanel.setAttribute('role','dialog');searchPanel.setAttribute('aria-label','Recherche Visual Web Builder');searchPanel.innerHTML='<div class="search-head"><span class="search-title">Recherche VWB</span><span class="search-summary"></span></div><div id="__vwb_search_filters"></div><div id="__vwb_search_list"></div>';vwbUiMount.appendChild(searchPanel);
  const crumbMenu=document.createElement('div');crumbMenu.id='__vwb_crumb_menu';vwbUiMount.appendChild(crumbMenu);

  // Les deux surfaces sont dans documentElement pour rester devant la page et hors du panneau bas.
  const pageMenu=document.createElement('div');pageMenu.id='__vwb_page_menu';pageMenu.setAttribute('role','menu');pageMenu.setAttribute('aria-label','Actions sur la page');vwbUiMount.appendChild(pageMenu);
  const consolePanel=document.createElement('section');consolePanel.id='__vwb_console_panel';consolePanel.setAttribute('role','region');consolePanel.setAttribute('aria-label','Console JavaScript locale VWB');
  consolePanel.innerHTML='<div class="vwb-console-header"><strong>⌁ Console JS · VWB</strong><small>aperçu local</small><span style="flex:1"></span><button type="button" data-action="clear" title="Effacer les messages">Effacer</button><button type="button" data-action="hide" title="Masquer vers un bouton flottant (conserver les logs)">Masquer</button><button type="button" data-action="close" title="Fermer la console">×</button></div><div class="vwb-console-rows" role="log" aria-live="off"></div><div class="vwb-console-inputbar"><span style="color:#7ee5ba;font-size:14px">❯</span><div class="vwb-console-input-wrap"><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Expression JavaScript" aria-controls="__vwb_console_suggestions" aria-expanded="false" placeholder="Ex. document.title ou __vwbTarget"><div id="__vwb_console_suggestions" class="vwb-console-suggestions" role="listbox" aria-label="Suggestions JavaScript"></div></div><button type="button" data-action="run" disabled>Exécuter</button></div><div class="vwb-console-eager" aria-live="off"><span class="arrow">↳</span><span class="result"></span></div><div class="vwb-console-note">Logs et erreurs capturés dès le chargement de la page · <b>__vwbTarget</b> = dernier élément du clic droit · Tab : compléter · ↑↓ : suggestions / historique · Ctrl+Espace : proposer · Entrée : exécuter</div>';
  vwbUiMount.appendChild(consolePanel);
  for(const dir of ['n','e','s','w','ne','nw','se','sw']){
    const grip=document.createElement('div');grip.className='vwb-console-edge';grip.dataset.dir=dir;
    grip.setAttribute('aria-label','Redimensionner la console '+dir);consolePanel.appendChild(grip);
  }
  const consoleFab=document.createElement('button');consoleFab.type='button';consoleFab.id='__vwb_console_fab';consoleFab.setAttribute('aria-label','Réafficher la console JS');consoleFab.title='Afficher la console JavaScript';consoleFab.innerHTML='<span class="led"></span><span>Console JS</span>';vwbUiMount.appendChild(consoleFab);

  const childExplorer=document.createElement('div');childExplorer.id='__vwb_children_panel';childExplorer.setAttribute('role','dialog');childExplorer.setAttribute('aria-label','Explorateur des enfants DOM');childExplorer.innerHTML='<div class="head"><span class="title">Enfants</span><span class="meta"></span><button type="button" title="Fermer">×</button></div><div id="__vwb_children_tree"></div>';vwbUiMount.appendChild(childExplorer);
  const confirmDialog=document.createElement('div');confirmDialog.id='__vwb_confirm';confirmDialog.setAttribute('role','dialog');confirmDialog.setAttribute('aria-modal','true');confirmDialog.setAttribute('aria-hidden','true');confirmDialog.innerHTML='<div class="panel"><div class="head"><div class="icon">!</div><div><div class="title">Supprimer cet élément ?</div><div class="message"></div></div></div><div class="meta"></div><div class="actions"><button type="button" data-action="cancel">Annuler</button><button type="button" class="danger" data-action="confirm">Supprimer le parent et ses enfants</button></div></div>';vwbUiMount.appendChild(confirmDialog);
  const externalNavDialog=document.createElement('div');externalNavDialog.id='__vwb_external_nav';externalNavDialog.setAttribute('role','dialog');externalNavDialog.setAttribute('aria-modal','true');externalNavDialog.setAttribute('aria-hidden','true');externalNavDialog.innerHTML='<div class="panel"><div class="head"><div class="icon">↗</div><div><div class="title">Navigation externe</div><div class="message">Ce lien quitte ton projet local. Choisis entre l’inspection du DOM, un mode navigateur intégré en lecture seule, ou ton navigateur système.</div></div></div><div class="url"></div><div class="hint"><b>Inspecteur</b> : snapshot statique sélectionnable. <b>Navigateur</b> : page interactive dans un bac à sable, VWB reste toujours visible mais n’édite rien.</div><div class="actions"><button type="button" data-action="cancel">Annuler</button><button type="button" data-action="browser">Navigateur système</button><button type="button" data-action="browse">Naviguer ici</button><button type="button" class="primary" data-action="inspect">Inspecter</button></div></div>';vwbUiMount.appendChild(externalNavDialog);

  const groupBefore=document.createElement('div');groupBefore.id='__vwb_group_before';vwbUiMount.appendChild(groupBefore);
  const beforeBox=document.createElement('div');beforeBox.id='__vwb_before_box';beforeBox.innerHTML='<span class="tag">AVANT</span>';vwbUiMount.appendChild(beforeBox);
  const hoverBox=document.createElement('div');hoverBox.id='__vwb_hover_box';vwbUiMount.appendChild(hoverBox);
  const previewBox=document.createElement('div');previewBox.id='__vwb_preview_box';vwbUiMount.appendChild(previewBox);
  const box = document.createElement('div'); box.id='__vwb_box'; box.innerHTML='<i class="edge top" data-corner="t" aria-label="Redimensionner depuis le bord haut"></i><i class="edge right" data-corner="r" aria-label="Redimensionner depuis le bord droit"></i><i class="edge bottom" data-corner="b" aria-label="Redimensionner depuis le bord bas"></i><i class="edge left" data-corner="l" aria-label="Redimensionner depuis le bord gauche"></i><i class="h tl" data-corner="tl" title="Coin haut gauche"></i><i class="h t" data-corner="t" title="Milieu du bord haut"></i><i class="h tr" data-corner="tr" title="Coin haut droit"></i><i class="h r" data-corner="r" title="Milieu du bord droit"></i><i class="h br" data-corner="br" title="Coin bas droit"></i><i class="h b" data-corner="b" title="Milieu du bord bas"></i><i class="h bl" data-corner="bl" title="Coin bas gauche"></i><i class="h l" data-corner="l" title="Milieu du bord gauche"></i>'; vwbUiMount.appendChild(box);
  const marquee=document.createElement('div');marquee.id='__vwb_marquee';marquee.innerHTML='<span class="__vwb_marquee_label" aria-live="off"></span>';vwbUiMount.appendChild(marquee);
  const lassoPreview=document.createElement('div');lassoPreview.id='__vwb_lasso_preview';vwbUiMount.appendChild(lassoPreview);
  const multiBoxes=document.createElement('div');multiBoxes.id='__vwb_multi_boxes';vwbUiMount.appendChild(multiBoxes);
  const gestureHint=document.createElement('div');gestureHint.id='__vwb_gesture_hint';gestureHint.innerHTML='<span class="keys"></span><span class="detail"></span>';vwbUiMount.appendChild(gestureHint);
  const liveStyle = document.createElement('style'); liveStyle.id='__vwb_live_preview'; document.documentElement.appendChild(liveStyle);
  const textbar = document.createElement('div');
  textbar.id='__vwb_textbar';
  textbar.innerHTML='<span id="__vwb_text_drag" class="drag" title="Déplacer la barre de texte · double-clic : recentrer">⋮⋮</span><button data-cmd="bold" title="Gras">B</button><button data-cmd="italic" title="Italique"><i>I</i></button><button data-cmd="underline" title="Souligné"><u>U</u></button><button data-cmd="strikeThrough" title="Barré"><s>S</s></button><button data-cmd="code" title="Code">&lt;/&gt;</button><button data-cmd="link" title="Lien">Lien</button><span class="sep"></span><button id="__vwb_text_save">✓ Enregistrer</button><button id="__vwb_text_cancel">Annuler</button>';
  vwbUiMount.appendChild(textbar);
  const linkShield=document.createElement('div');
  linkShield.id='__vwb_link_shield';
  linkShield.setAttribute('aria-hidden','true');
  vwbUiMount.appendChild(linkShield);
  const linkPanel=document.createElement('div');
  linkPanel.id='__vwb_link_panel';
  linkPanel.innerHTML='<div class="title">Lien</div><div class="help">Choisis le texte visible et sa destination. Si le texte est vide, VWB utilisera automatiquement « lien ».</div><label class="field"><span>Texte affiché</span><input id="__vwb_link_text" type="text" placeholder="lien"></label><label class="field"><span>URL de destination</span><input id="__vwb_link_url" type="text" inputmode="url" placeholder="https://exemple.com"></label><div class="row"><label><input id="__vwb_link_blank" type="checkbox"> Ouvrir dans un nouvel onglet</label></div><div id="__vwb_link_error" class="error" role="alert"></div><div class="row actions"><button id="__vwb_link_remove" type="button" class="danger">Retirer le lien</button><button id="__vwb_link_cancel" type="button">Annuler</button><button id="__vwb_link_apply" type="button" class="primary">Appliquer</button></div>';
  vwbUiMount.appendChild(linkPanel);
  const smartMenu=document.createElement('div');
  smartMenu.id='__vwb_smart_menu';
  smartMenu.setAttribute('role','listbox');
  vwbUiMount.appendChild(smartMenu);
  vwbUiMount.append(pageMenu,consolePanel);

  const tabs = root.querySelector('#__vwb_tabs');
  const fields = root.querySelector('#__vwb_fields');
  const breadcrumbs = root.querySelector('#__vwb_breadcrumbs');
  root.style.setProperty('--vwb-panel-width',Math.max(520,Number(CONFIG.panelWidth)||1480)+'px');
  root.style.setProperty('--vwb-panel-height',Math.max(86,Number(CONFIG.panelHeight)||400)+'px');
  root.style.setProperty('--vwb-panel-opacity',String(Math.max(.6,Math.min(1,Number(CONFIG.panelOpacity)||.96))));
  // V1.1.1 STABLE : reglage d'opacite visuelle, pour les trois surfaces
  // principales. Le panneau de reglage est independant des surfaces attenuees ;
  // a 0 %, une commande de secours reste toujours accessible et visible.
  const UI_OPACITY_KEY='__vwb_ui_opacity_v1';
  const opacityToggle=root.querySelector('#__vwb_opacity_toggle');
  const opacityPanel=document.createElement('section');
  opacityPanel.id='__vwb_opacity_panel';
  opacityPanel.setAttribute('role','group');
  opacityPanel.setAttribute('aria-label','Opacite des interfaces VWB');
  opacityPanel.innerHTML='<div class="vwb-opacity-head"><strong>Opacité des interfaces</strong><button type="button" class="vwb-opacity-close" aria-label="Fermer le réglage d’opacité">×</button></div>'+ 
    '<p>Menu principal · URL · Zoom</p><div class="vwb-opacity-current"><span>Visibilité</span><strong id="__vwb_opacity_value">100 %</strong></div>'+
    '<input id="__vwb_opacity_range" type="range" min="0" max="100" step="25" value="100" aria-label="Opacité de VWB, de 0 à 100 % par pas de 25 %" list="__vwb_opacity_ticks">'+
    '<datalist id="__vwb_opacity_ticks"><option value="0"></option><option value="25"></option><option value="50"></option><option value="75"></option><option value="100"></option></datalist>'+
    '<div class="vwb-opacity-marks" aria-hidden="true"><span>0 %</span><span>25 %</span><span>50 %</span><span>75 %</span><span>100 %</span></div>';
  vwbUiMount.appendChild(opacityPanel);
  const opacityRange=opacityPanel.querySelector('#__vwb_opacity_range');
  const opacityValue=opacityPanel.querySelector('#__vwb_opacity_value');
  const opacityRecovery=document.createElement('button');
  opacityRecovery.id='__vwb_opacity_recovery';
  opacityRecovery.type='button';
  opacityRecovery.textContent='◐  VWB invisible · Rétablir';
  opacityRecovery.setAttribute('aria-label','Rétablir la visibilité des trois interfaces VWB à 100 %');
  opacityRecovery.title='Afficher le panneau VWB et les barres URL/Zoom';
  vwbUiMount.appendChild(opacityRecovery);
  function readOpacity(){try{const stored=localStorage.getItem(UI_OPACITY_KEY);if(stored!==null){const n=Number(stored);if(Number.isFinite(n))return Math.max(0,Math.min(100,Math.round(n/25)*25));}}catch(_){}return 100;}
  let uiOpacityPercent=readOpacity();
  function positionOpacityPanel(){
    if(!opacityPanel.classList.contains('open'))return;
    const r=opacityToggle.getBoundingClientRect();
    const width=opacityPanel.offsetWidth||244,height=opacityPanel.offsetHeight||160;
    opacityPanel.style.left=Math.round(Math.max(8,Math.min(innerWidth-width-8,r.right-width)))+'px';
    opacityPanel.style.top=Math.round(r.top>height+12?r.top-height-8:Math.min(innerHeight-height-8,r.bottom+8))+'px';
  }
  function positionOpacityRecovery(){
    const r=root.getBoundingClientRect();
    opacityRecovery.style.left=Math.round(Math.max(8,Math.min(innerWidth-200, r.right-194)))+'px';
    opacityRecovery.style.bottom=Math.round(Math.max(8,innerHeight-r.bottom+3))+'px';
  }
  function setUiOpacity(value,persist){
    uiOpacityPercent=Math.max(0,Math.min(100,Math.round(Number(value)/25)*25));
    const alpha=String(uiOpacityPercent/100);
    root.style.opacity=alpha;
    zoomDock.style.opacity=alpha;
    urlDock.style.opacity=alpha;
    opacityRange.value=String(uiOpacityPercent);
    opacityValue.textContent=uiOpacityPercent+' %';
    opacityToggle.setAttribute('title','Opacité des interfaces : '+uiOpacityPercent+' %');
    root.classList.toggle('__vwb_ui_fully_transparent',uiOpacityPercent===0);
    zoomDock.classList.toggle('__vwb_ui_fully_transparent',uiOpacityPercent===0);
    urlDock.classList.toggle('__vwb_ui_fully_transparent',uiOpacityPercent===0);
    opacityRecovery.classList.toggle('show',uiOpacityPercent===0);
    if(uiOpacityPercent===0)positionOpacityRecovery();
    if(persist){try{localStorage.setItem(UI_OPACITY_KEY,String(uiOpacityPercent));}catch(_){}}
  }
  function closeOpacityPanel(restoreFocus){opacityPanel.classList.remove('open');opacityToggle.setAttribute('aria-expanded','false');if(restoreFocus&&uiOpacityPercent!==0)opacityToggle.focus({preventScroll:true});}
  opacityToggle.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hideActionTooltip();const willOpen=!opacityPanel.classList.contains('open');opacityPanel.classList.toggle('open',willOpen);opacityToggle.setAttribute('aria-expanded',String(willOpen));if(willOpen){positionOpacityPanel();opacityRange.focus({preventScroll:true});}});
  opacityRange.addEventListener('input',function(){setUiOpacity(opacityRange.value,true);positionOpacityPanel();});
  opacityPanel.querySelector('.vwb-opacity-close').addEventListener('click',function(){closeOpacityPanel(true);});
  opacityPanel.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeOpacityPanel(true);}});
  document.addEventListener('pointerdown',function(e){if(opacityPanel.classList.contains('open')&&!vwbEventInside(e,opacityPanel)&&!vwbEventInside(e,opacityToggle))closeOpacityPanel(false);},true);
  opacityRecovery.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setUiOpacity(100,true);closeOpacityPanel(false);});
  window.addEventListener('resize',function(){positionOpacityPanel();positionOpacityRecovery();},{passive:true});
  try{new ResizeObserver(function(){positionOpacityPanel();if(uiOpacityPercent===0)positionOpacityRecovery();}).observe(root);}catch(_){}
  setUiOpacity(uiOpacityPercent,false);
  if(CONFIG.showHints===false)root.classList.add('hide-hints');
  const GLOBAL_UI_STATE=(CONFIG.globalUiState&&typeof CONFIG.globalUiState==='object')?CONFIG.globalUiState:{};
  let savedDrawer=NaN;
  if(CONFIG.rememberPanelSize!==false){
    const globalDrawer=Number(GLOBAL_UI_STATE.drawerHeight);
    if(Number.isFinite(globalDrawer))savedDrawer=globalDrawer;
    else{try{savedDrawer=parseFloat(localStorage.getItem('__vwb_drawer_height')||'');}catch(_){savedDrawer=NaN;}}
  }
  // Une seule hauteur de zone d'édition, quel que soit le mode ON/OFF.
  // En OFF les barres « catégories » et « État / Breakpoint » sont cachées ;
  // la zone centrale récupère exactement leur hauteur pour éviter que la
  // fenêtre VWB entière saute au moment du basculement.
  const sharedDrawer=root.querySelector('#__vwb_drawer');
  const sharedFooter=root.querySelector('#__vwb_footer');
  let sharedDrawerHeight=sharedDrawer.getBoundingClientRect().height;
  if(!(sharedDrawerHeight>0))sharedDrawerHeight=Math.max(86,Number(CONFIG.panelHeight)||400);
  if(Number.isFinite(savedDrawer))sharedDrawerHeight=savedDrawer;
  let hiddenChromeHeight=0;
  function measureHiddenChrome(){
    // Même si VWB démarre déjà « Réduit », les barres doivent être mesurées
    // pour que le tout premier passage ON/OFF conserve la même hauteur.
    const wasCollapsed=root.classList.contains('collapsed');
    const wasOff=root.classList.contains('__vwb_edit_off');
    if(wasCollapsed)root.classList.remove('collapsed');
    if(wasOff)root.classList.remove('__vwb_edit_off');
    try{
      const h=tabs.getBoundingClientRect().height+sharedFooter.getBoundingClientRect().height;
      if(h>0)hiddenChromeHeight=h;
    }finally{
      if(wasOff)root.classList.add('__vwb_edit_off');
      if(wasCollapsed)root.classList.add('collapsed');
    }
    root.style.setProperty('--vwb-hidden-chrome-height',hiddenChromeHeight+'px');
  }
  function maxSharedDrawerHeight(){
    const max=parseFloat(getComputedStyle(sharedDrawer).maxHeight);
    const chrome=root.classList.contains('__vwb_edit_off')?hiddenChromeHeight:0;
    return Math.max(86,Number.isFinite(max)?max-chrome:innerHeight*.72);
  }
  function syncSharedDrawerHeight(){
    const max=maxSharedDrawerHeight();
    sharedDrawerHeight=Math.max(86,Math.min(max,sharedDrawerHeight));
    const extra=root.classList.contains('__vwb_edit_off')?hiddenChromeHeight:0;
    sharedDrawer.style.height=(sharedDrawerHeight+extra)+'px';
    root.style.setProperty('--vwb-panel-height',sharedDrawerHeight+'px');
  }
  measureHiddenChrome();
  syncSharedDrawerHeight();

  const notice = root.querySelector('#__vwb_notice');
  const noticeBar = root.querySelector('#__vwb_statusbar');
  const noticeTimer = root.querySelector('#__vwb_notice_timer');
  const noticeClose = root.querySelector('#__vwb_notice_close');
  const noticeDrag = root.querySelector('#__vwb_notice_drag');
  const noticeProgress = root.querySelector('#__vwb_notice_progress');
  vwbUiMount.appendChild(noticeBar);
  let noticeClock=null,noticeRemaining=0,noticeTotal=0,noticeLastTick=0,noticePaused=false,noticePosFrame=0,noticeDragState=null;
  let noticeManualPos=null;
  (function restoreNoticePosition(){
    let saved=GLOBAL_UI_STATE.noticePosition;
    if(!(saved&&Number.isFinite(Number(saved.left))&&Number.isFinite(Number(saved.top)))){try{saved=JSON.parse(localStorage.getItem('__vwb_notice_pos')||'null');}catch(_){saved=null;}}
    if(saved&&Number.isFinite(Number(saved.left))&&Number.isFinite(Number(saved.top))){
      let left=Number(saved.left),top=Number(saved.top);
      const sw=Number(saved.viewportWidth),sh=Number(saved.viewportHeight);
      if(Number.isFinite(sw)&&sw>0&&Math.abs(sw-innerWidth)>1)left*=innerWidth/sw;
      if(Number.isFinite(sh)&&sh>0&&Math.abs(sh-innerHeight)>1)top*=innerHeight/sh;
      noticeManualPos={left:left,top:top};
    }
  })();
  // Notifications importantes uniquement. Les changements d'état, clics de sélection,
  // enregistrements ordinaires et rechargements sont déjà visibles dans l'interface.
  function isImportantNotice(text){return /^(?:⚠|❌|⛔|🔒)/.test(text)||/(?:impossible|erreur|invalide|bloqu|interdit|échec|échoué|refusé|non autorisé|introuvable|inaccessible|suppression indisponible)/i.test(text);}
  function shouldToastNotice(text){
    text=String(text||'').trim();if(!text)return false;
    if(isImportantNotice(text))return true;
    // Les actions d'historique et les suppressions effectives méritent confirmation.
    return /^(?:↶|↷)/.test(text)||/^(?:✓|✔).*(?:suppression|supprim)/i.test(text)||/(?:élément généré par JavaScript|éléments générés par JavaScript|aucun élément supprimé)/i.test(text);
  }
  let lastNoticeText='',lastNoticeAt=0;
  function noticeDurationFor(text){return isImportantNotice(text)?4400:2700;}
  function stopNoticeClock(){if(noticeClock){clearInterval(noticeClock);noticeClock=null;}}
  function clampNoticeManual(){if(!noticeManualPos)return;const br=noticeBar.getBoundingClientRect(),pad=6;noticeManualPos.left=Math.max(pad,Math.min(innerWidth-br.width-pad,noticeManualPos.left));noticeManualPos.top=Math.max(pad,Math.min(innerHeight-br.height-pad,noticeManualPos.top));noticeBar.style.left=noticeManualPos.left+'px';noticeBar.style.top=noticeManualPos.top+'px';}
  function positionNoticeBar(){if(noticePosFrame)cancelAnimationFrame(noticePosFrame);noticePosFrame=requestAnimationFrame(function(){noticePosFrame=0;if(!noticeBar.classList.contains('show'))return;const rr=root.getBoundingClientRect();const maxWidth=Math.max(280,Math.min(720,rr.width-18,innerWidth-12));noticeBar.style.width='max-content';noticeBar.style.maxWidth=maxWidth+'px';noticeBar.style.minWidth=Math.min(300,maxWidth)+'px';if(noticeManualPos){noticeBar.classList.add('manual');noticeBar.style.transform='none';clampNoticeManual();return;}noticeBar.classList.remove('manual');noticeBar.style.transform='';const br=noticeBar.getBoundingClientRect();const center=Math.max(br.width/2+6,Math.min(innerWidth-br.width/2-6,rr.left+rr.width/2));noticeBar.style.left=center+'px';noticeBar.style.top=Math.max(6,rr.top-(br.height||36)-8)+'px';});}
  function hideNotice(clearText){stopNoticeClock();noticeRemaining=0;noticeTotal=0;noticeLastTick=0;noticePaused=false;noticeBar.classList.remove('show');noticeTimer.textContent='';if(noticeProgress)noticeProgress.style.transform='scaleX(0)';if(clearText!==false&&notice.textContent)notice.textContent='';}
  function updateNoticeTimer(){if(!noticeRemaining){noticeTimer.textContent='';if(noticeProgress)noticeProgress.style.transform='scaleX(0)';return;}noticeTimer.textContent=Math.max(0,noticeRemaining/1000).toFixed(1)+' s';if(noticeProgress&&noticeTotal>0)noticeProgress.style.transform='scaleX('+Math.max(0,Math.min(1,noticeRemaining/noticeTotal))+')';positionNoticeBar();}
  function startNoticeClock(text){if(!shouldToastNotice(text)){hideNotice(false);return;}const now=performance.now();const threshold=isImportantNotice(text)?5000:1800;if(text===lastNoticeText&&now-lastNoticeAt<threshold&&!/(?:suppression|supprim|élément généré par JavaScript)/i.test(text))return;lastNoticeText=text;lastNoticeAt=now;stopNoticeClock();noticeTotal=noticeDurationFor(text);noticeRemaining=noticeTotal;noticeLastTick=performance.now();noticePaused=false;noticeBar.classList.add('show');if(noticeProgress)noticeProgress.style.transform='scaleX(1)';updateNoticeTimer();positionNoticeBar();if(!noticeRemaining)return;noticeClock=setInterval(function(){if(noticePaused)return;const now=performance.now();noticeRemaining-=Math.max(0,now-noticeLastTick);noticeLastTick=now;updateNoticeTimer();if(noticeRemaining<=0)hideNotice(true);},80);}
  const noticeObserver=new MutationObserver(function(){const text=String(notice.textContent||'').trim();if(text)startNoticeClock(text);else hideNotice(false);});
  noticeObserver.observe(notice,{childList:true,characterData:true,subtree:true});
  noticeBar.addEventListener('mouseenter',function(){if(!noticeBar.classList.contains('show'))return;noticePaused=true;});
  noticeBar.addEventListener('mouseleave',function(){if(!noticeBar.classList.contains('show'))return;noticePaused=false;noticeLastTick=performance.now();});
  noticeClose.onclick=function(e){e.preventDefault();e.stopPropagation();hideNotice(true);};
  noticeDrag.addEventListener('pointerdown',function(e){if(e.button!==0)return;e.preventDefault();e.stopPropagation();const r=noticeBar.getBoundingClientRect();noticeManualPos={left:r.left,top:r.top};noticeBar.classList.add('manual');noticeBar.style.transform='none';noticeDragState={x:e.clientX,y:e.clientY,left:r.left,top:r.top,id:e.pointerId};try{noticeDrag.setPointerCapture(e.pointerId);}catch(_){};});
  noticeDrag.addEventListener('pointermove',function(e){if(!noticeDragState||e.pointerId!==noticeDragState.id)return;e.preventDefault();noticeManualPos={left:noticeDragState.left+(e.clientX-noticeDragState.x),top:noticeDragState.top+(e.clientY-noticeDragState.y)};clampNoticeManual();});
  function finishNoticeDrag(e){if(!noticeDragState||e.pointerId!==noticeDragState.id)return;noticeDragState=null;clampNoticeManual();const saved=noticeManualPos?{left:noticeManualPos.left,top:noticeManualPos.top,viewportWidth:innerWidth,viewportHeight:innerHeight}:null;try{localStorage.setItem('__vwb_notice_pos',JSON.stringify(saved));}catch(_){}postJson('/__vwb/ui-state',{noticePosition:saved});}
  noticeDrag.addEventListener('pointerup',finishNoticeDrag);noticeDrag.addEventListener('pointercancel',finishNoticeDrag);
  noticeDrag.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();noticeManualPos=null;noticeBar.classList.remove('manual');noticeBar.style.transform='';try{localStorage.removeItem('__vwb_notice_pos');}catch(_){}postJson('/__vwb/ui-state',{noticePosition:null});positionNoticeBar();});
  try{new ResizeObserver(positionNoticeBar).observe(root);}catch(_){}
  window.addEventListener('resize',positionNoticeBar,{passive:true});
  const sourceLabel = root.querySelector('#__vwb_source');
  const undoBtn = root.querySelector('#__vwb_undo');
  const redoBtn = root.querySelector('#__vwb_redo');
  const searchControl=root.querySelector('#__vwb_search_control');
  const searchToggle=root.querySelector('#__vwb_search_toggle');
  const searchInput=root.querySelector('#__vwb_search_input');
  const searchGhost=root.querySelector('#__vwb_search_ghost');
  const searchClear=root.querySelector('#__vwb_search_clear');
  const searchFilters=searchPanel.querySelector('#__vwb_search_filters');
  const searchList=searchPanel.querySelector('#__vwb_search_list');
  const searchSummary=searchPanel.querySelector('.search-summary');
  const navBack=root.querySelector('#__vwb_nav_back');
  const navForward=root.querySelector('#__vwb_nav_forward');
  const navReload=root.querySelector('#__vwb_nav_reload');
  const loadingUi=root.querySelector('#__vwb_loading');
  const loadingSpin=loadingUi&&loadingUi.querySelector('.spin');
  const loadingLabel=loadingUi&&loadingUi.querySelector('.label');
  const loadingPercent=loadingUi&&loadingUi.querySelector('.percent');
  const loadingCancel=loadingUi&&loadingUi.querySelector('.cancel');
  let loadingTimer=null,loadingIndex=0,loadingFinishTimer=null,loadingFadeTimer=null,loadingPhase=0;
  let loadingStartedAt=0,loadingTitle='',loadingKind='initial',loadingHover=false,loadingSlowStage=0;
  function updateLoadingTooltip(){
    if(!loadingHover||!loadingUi?.classList.contains('show')){loadingTooltip.classList.remove('show');return;}
    const elapsed=Math.max(0,(performance.now()-loadingStartedAt)/1000);
    const status=loadingPhase>=100?'Chargement terminé':loadingSlowStage>=2?'Chargement anormalement long':loadingSlowStage?'Chargement plus lent que prévu':'Chargement en cours';
    const cancellation=loadingPhase>=100?'Page prête.':loadingKind==='quiet'?'Annuler conserve l’ancienne page visible.':'Annuler arrête les ressources restantes si le navigateur le permet.';
    loadingTooltip.textContent=status+'\n'+loadingTitle+' · ~ '+loadingPhase+' % (étapes)\nTemps écoulé : '+elapsed.toFixed(1)+' s\n'+cancellation;
    loadingTooltip.classList.add('show');
    const r=loadingUi.getBoundingClientRect(),tr=loadingTooltip.getBoundingClientRect();
    loadingTooltip.style.left=Math.round(Math.max(8,Math.min(innerWidth-tr.width-8,r.left+r.width/2-tr.width/2)))+'px';
    loadingTooltip.style.top=Math.round(r.top>tr.height+10?r.top-tr.height-6:Math.min(innerHeight-tr.height-8,r.bottom+7))+'px';
  }
  loadingUi?.addEventListener('pointerenter',()=>{loadingHover=true;updateLoadingTooltip();});
  loadingUi?.addEventListener('pointerleave',()=>{loadingHover=false;loadingTooltip.classList.remove('show');});
  loadingUi?.addEventListener('focusin',()=>{loadingHover=true;updateLoadingTooltip();});
  loadingUi?.addEventListener('focusout',e=>{if(!loadingUi.contains(e.relatedTarget)){loadingHover=false;loadingTooltip.classList.remove('show');}});
  function stopLoadingAnimation(){if(loadingTimer){clearInterval(loadingTimer);loadingTimer=null;}loadingIndex=0;if(loadingSpin)loadingSpin.textContent='/';}
  function clearLoadingFinishTimers(){
    if(loadingFinishTimer){clearTimeout(loadingFinishTimer);loadingFinishTimer=null;}
    if(loadingFadeTimer){clearTimeout(loadingFadeTimer);loadingFadeTimer=null;}
  }
  function endLoading(label,completed){
    if(!loadingUi)return;
    clearLoadingFinishTimers();
    stopLoadingAnimation();
    loadingUi.classList.remove('cancelable','slow','very-slow','fading');
    loadingUi.classList.toggle('completed',!!completed);
    if(label)loadingLabel.textContent=label;
    if(completed){loadingPhase=100;if(loadingPercent)loadingPercent.textContent='100%';if(loadingSpin)loadingSpin.textContent='✓';}
    // 1 s de confirmation à 100 %, puis fondu sans display:none prématuré.
    // Les annulations gardent un délai plus court pour ne pas gêner l'édition.
    loadingUi.classList.add('show');
    updateLoadingTooltip();
    loadingFadeTimer=setTimeout(function(){
      loadingFadeTimer=null;
      loadingUi.classList.add('fading');
      loadingTooltip.classList.remove('show');
      loadingFinishTimer=setTimeout(function(){
        loadingFinishTimer=null;
        loadingUi.classList.remove('show','fading','completed');
        loadingHover=false;
      },380);
    },completed?1000:360);
  }
  // Progression basée sur les événements réels, sans chronomètre qui gonfle le pourcentage.
  function setVwbLoading(on,label,phase,kind){
    if(!loadingUi)return;
    if(!on){if(loadingUi.classList.contains('show'))endLoading('Prêt',true);return;}
    clearLoadingFinishTimers();
    loadingUi.classList.remove('fading','completed');
    if(loadingSpin&&!loadingTimer)loadingSpin.textContent='/';
    const startNew=!loadingUi.classList.contains('show')||kind==='quiet';
    if(startNew){loadingStartedAt=performance.now();loadingSlowStage=0;loadingUi.classList.remove('slow','very-slow');}
    if(kind)loadingKind=kind;else if(startNew)loadingKind='normal';
    loadingPhase=(typeof phase==='number'&&Number.isFinite(phase))?Math.max(0,Math.min(95,Math.round(phase))):10;
    loadingTitle=String(label||'Chargement');
    // Capsule constante : garder les détails dans updateLoadingTooltip().
    // « Interface VWB » ou « Ressources chargées » étiraient le badge alors
    // que le « Prêt 100% » final restait court.
    if(loadingLabel)loadingLabel.textContent='VWB';
    if(loadingPercent)loadingPercent.textContent='~ '+loadingPhase+'%';
    loadingUi.classList.add('show','cancelable');
    if(!loadingTimer)loadingTimer=setInterval(function(){
      const seq=['/','-','\\','|'];loadingIndex=(loadingIndex+1)%seq.length;
      if(loadingSpin)loadingSpin.textContent=seq[loadingIndex];
      const ms=performance.now()-loadingStartedAt;
      const nextStage=ms>=9000?2:ms>=4500?1:0;
      if(nextStage!==loadingSlowStage){loadingSlowStage=nextStage;loadingUi.classList.toggle('slow',nextStage>0);loadingUi.classList.toggle('very-slow',nextStage===2);if(loadingLabel)loadingLabel.textContent='VWB';}
      if(loadingHover)updateLoadingTooltip();
    },140);
    updateLoadingTooltip();
  }
  loadingCancel?.addEventListener('click',function(e){
    e.preventDefault();e.stopImmediatePropagation();
    if(loadingKind==='quiet'){
      try{window.parent.postMessage({__vwbHost:'seamless-cancel'},'*');}catch(_){}
      backgroundRefreshInProgress=false;
    }else{
      // En navigation normale, stop() arrête seulement les requêtes encore actives.
      try{window.stop();}catch(_){}
      if(EXTERNAL_BROWSER){try{vwbGetById('__vwb_external_browser_frame')?.contentWindow?.stop();}catch(_){}}
    }
    endLoading('Annulé',false);
  });
  // Le moteur VWB est chargé en fin de HTML. Ces événements sont observables.
  if(!EXTERNAL_BROWSER){
    setVwbLoading(true,'Interface VWB',35,'initial');
    function onDomReady(){setVwbLoading(true,'Document analysé',70);}
    function onPageLoaded(){setVwbLoading(true,'Ressources chargées',95);requestAnimationFrame(function(){setVwbLoading(false);});}
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onDomReady,{once:true});
    else onDomReady();
    if(document.readyState==='complete')onPageLoaded();
    else window.addEventListener('load',onPageLoaded,{once:true});
  }
  navBack.onclick=function(e){e.preventDefault();e.stopPropagation();goNav(-1);};
  navForward.onclick=function(e){e.preventDefault();e.stopPropagation();goNav(1);};
  let backgroundRefreshInProgress=false;
  // Un rechargement iframe ne provoque pas automatiquement l'effacement des
  // logs du DevTools de la Webview parente : signaler le début de la navigation.
  let reloadAnnounced=false;
  function announceDirectReload(){
    if(reloadAnnounced)return;
    reloadAnnounced=true;
    try{window.parent.postMessage({__vwbHost:'preview-reloading'},'*');}catch(_){}
  }
  window.addEventListener('pagehide',announceDirectReload);
  // Commande utilisable depuis la console Chromium quand le contexte actif
  // est l'iframe du site. La logique de reload sécurisé reste celle de VWB.
  window.vwbReloadPreview=function(){navReload.click();return 'VWB : actualisation de l’aperçu demandée';};
  function reloadVwbPage(){
    // Édition ON ou OFF : conserver l'ancien aperçu (et ses deux docks)
    // jusqu'à ce que le nouvel iframe soit entièrement construit et positionné.
    if(!EXTERNAL_READONLY){
      if(backgroundRefreshInProgress)return;
      backgroundRefreshInProgress=true;
      setVwbLoading(true,'Actualisation discrète',10,'quiet');
      // Une requête lancée depuis le canvas garde la priorité clavier après
      // le remplacement de l'iframe. Un save pendant que VS Code a le focus
      // ne doit JAMAIS ramener le focus dans l'aperçu.
      const restoreKeyboardFocus=document.hasFocus();
      try{window.parent.postMessage({__vwbHost:'seamless-reload',url:location.href,scroll:{x:scrollX,y:scrollY},restoreKeyboardFocus},'*');return;}catch(_){backgroundRefreshInProgress=false;endLoading('Échec',false);}
    }
    announceDirectReload();
    location.reload();
  }
  window.addEventListener('message',function(event){
    if(event.source!==window.parent||!event.data)return;
    // Relais depuis la Webview parent si le focus n'est plus dans l'iframe
    // suite au swap. Il réutilise le chemin normal de reload et ses garde-fous.
    if(event.data.__vwbHostCommand==='keyboard-reload'){
      navReload.click(); // Même en cours : enregistrer la demande au lieu de l'ignorer.
      return;
    }
    if(event.data.__vwbHostCommand==='quiet-loading-start')setVwbLoading(true,'Actualisation discrète',10,'quiet');
    if(event.data.__vwbHostCommand==='quiet-loading-dom')setVwbLoading(true,'Document chargé',70,'quiet-stage');
    if(event.data.__vwbHostCommand==='quiet-loading-ready')setVwbLoading(true,'Aperçu prêt',95,'quiet-stage');
    if(event.data.__vwbHostCommand==='seamless-reload-cancelled'){backgroundRefreshInProgress=false;endLoading('Annulé',false);}
    if(event.data.__vwbHostCommand==='seamless-reload-failed'){backgroundRefreshInProgress=false;endLoading('Chargement interrompu',false);}
    if(event.data.__vwbHostCommand==='quiet-complete'){
      // Le nouvel aperçu devient visible : afficher « Prêt 100 % » pendant 1 s,
      // puis appliquer le même fondu que pour un chargement normal.
      endLoading('Prêt',true);
    }
    if(event.data.__vwbHostCommand==='restore-scroll'){
      const x=Number(event.data.x)||0,y=Number(event.data.y)||0;
      try{window.scrollTo({left:x,top:y,behavior:'instant'});}catch(_){window.scrollTo(x,y);}
    }
  });
  navReload.onclick=function(e){
    e.preventDefault();e.stopPropagation();
    if(EXTERNAL_BROWSER){const frame=vwbGetById('__vwb_external_browser_frame');if(frame){frame.src=frame.src;notice.textContent='↻ Page externe rechargée';return;}}
    saveConsoleSession();
    if(backgroundRefreshInProgress){
      // Une deuxième pression pendant le préchargement ne doit pas disparaître.
      // Le parent exécutera au plus un reload supplémentaire après le swap.
      try{window.parent.postMessage({__vwbHost:'manual-reload-pending',restoreKeyboardFocus:document.hasFocus()},'*');}catch(_){}
      return;
    }
    reloadVwbPage();
  };
  // Raccourci Ctrl+R (ou Cmd+R sur macOS) limité à l’aperçu VWB.
  // Le clic sur le bouton existant garde le même traitement pour le navigateur externe.
  document.addEventListener('keydown',function(e){
    const reloadKey=(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&String(e.key).toLowerCase()==='r';
    if(!reloadKey||!vwbKeyboardPageSurface(e))return;
    e.preventDefault();e.stopImmediatePropagation();
    navReload.click();
  },true);
  updateNavUi();
  window.addEventListener('hashchange',recordNavChange);
  let externalCurrentUrl=String(CONFIG.externalSourceUrl||'');let externalSafeFallback=false,lastExternalReadyAt=0;
  function externalHost(url){try{return new URL(String(url||'')).host||'site externe';}catch(_){return 'site externe';}}
  function setExternalFrameUrl(url,options){options=options||{};const frame=vwbGetById('__vwb_external_browser_frame');if(!frame)return;externalCurrentUrl=String(url||externalCurrentUrl||'');externalSafeFallback=!!options.safe;setVwbLoading(true,options.safe?'Compatibilité':'Chargement web');const src='/__vwb/external-browser-frame?url='+encodeURIComponent(externalCurrentUrl)+(options.safe?'&safe=1':'')+'&v='+Date.now();frame.src=src;sourceLabel.textContent='🌐 '+externalHost(externalCurrentUrl)+' · navigateur';sourceLabel.title=externalCurrentUrl;try{history.replaceState(null,'',localNavHref(externalModeUrl('browser',externalCurrentUrl)));}catch(_){} }
  function pushExternalBrowserHistory(url){url=String(url||'');if(!url)return;const target=externalModeUrl('browser',url);NAV.items=NAV.items.slice(0,Math.max(0,NAV.index+1));NAV.items.push({url:target,label:'Navigateur · '+externalHost(url),at:Date.now(),kind:'external',mode:'browser',sourceUrl:url,sourceHost:externalHost(url)});if(NAV.items.length>80)NAV.items.shift();NAV.index=NAV.items.length-1;saveNav();updateNavUi();}
  if(EXTERNAL_BROWSER){
    const frame=vwbGetById('__vwb_external_browser_frame');if(frame){setVwbLoading(true,'Chargement web');frame.addEventListener('load',function(){setVwbLoading(true,'Document reçu',70);const started=Date.now();setTimeout(function(){if(Date.now()-lastExternalReadyAt>1300&&!externalSafeFallback){notice.textContent='⚠ Navigation directe incompatible dans le bac à sable · retour automatique en mode de compatibilité.';setExternalFrameUrl(externalCurrentUrl,{safe:true});}else if(Date.now()-lastExternalReadyAt<1800){setVwbLoading(false);}},950);});}
    window.addEventListener('message',function(e){
      const frame=vwbGetById('__vwb_external_browser_frame');if(!frame||e.source!==frame.contentWindow)return;
      const data=e.data||{};if(!data.__vwbExternalBrowser)return;
      if(data.type==='notice'){notice.textContent=String(data.message||'Action bloquée en lecture seule.');return;}
      if(data.type==='ready'){lastExternalReadyAt=Date.now();const url=String(data.url||'');if(/^https?:/i.test(url)){externalCurrentUrl=url;sourceLabel.textContent='🌐 '+externalHost(url)+' · navigateur';sourceLabel.title=url;}setVwbLoading(false);return;}
      if(data.type==='blank'&&!externalSafeFallback){notice.textContent='⚠ Page dynamique incompatible · VWB active automatiquement le mode de compatibilité.';setExternalFrameUrl(externalCurrentUrl||data.url,{safe:true});return;}
      if(data.type==='navigate'){
        const url=String(data.url||'');if(!(url.startsWith('http://')||url.startsWith('https://')))return;
        try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}pushExternalBrowserHistory(url);setExternalFrameUrl(url,{safe:false});
      }
    });
  }
  // V1.1.0-dev.26 : sécurité et tracé réglables dans les paramètres VWB (400 + 400 ms par défaut).
  // ni la logique de rendu des champs ou de sélection.
  const CATEGORY_ORDER_KEY='__vwb_category_order_v1';
  function normalizedCategoryOrder(order){
    const valid=Object.keys(GROUPS),used=new Set(),out=[];
    if(Array.isArray(order))order.forEach(function(name){
      if(typeof name==='string'&&Object.prototype.hasOwnProperty.call(GROUPS,name)&&!used.has(name)){
        used.add(name);out.push(name);
      }
    });
    // Migration DEV.27 : mettre Favoris en tête, sans changer l'ordre sauvegardé des 15 autres catégories.
    if(!used.has('Favoris')&&Object.prototype.hasOwnProperty.call(GROUPS,'Favoris')){out.unshift('Favoris');used.add('Favoris');}
    // Les anciens onglets supprimés (Éléments / Ajouter HTML) sont ignorés
    // lors de la restauration de l'ordre de catégories enregistré.
    valid.forEach(function(name){if(!used.has(name))out.push(name);});
    return out;
  }
  let locallySavedCategoryOrder=null;
  try{locallySavedCategoryOrder=JSON.parse(localStorage.getItem(CATEGORY_ORDER_KEY)||'null');}catch(_){}
  let CATEGORY_ORDER=normalizedCategoryOrder(
    Array.isArray(GLOBAL_UI_STATE.categoryOrder)&&GLOBAL_UI_STATE.categoryOrder.length
      ? GLOBAL_UI_STATE.categoryOrder : locallySavedCategoryOrder
  );
  let categoryOrderSave=Promise.resolve();
  function saveCategoryOrder(){
    const snapshot=CATEGORY_ORDER.slice();
    try{localStorage.setItem(CATEGORY_ORDER_KEY,JSON.stringify(snapshot));}catch(_){}
    // Sérialiser les sauvegardes pour éviter qu'un ancien ordre remplace un nouveau
    // lors de plusieurs glissements effectués très rapidement.
    categoryOrderSave=categoryOrderSave.then(function(){
      return postJson('/__vwb/ui-state',{categoryOrder:snapshot});
    }).catch(function(){});
  }
  // DEV.28 — Favoris globaux : les identifiants CSS, jamais les valeurs ou les déclarations,
  // sont mémorisés. Une propriété de Favoris est rendue avec cssField() comme l'original.
  const CSS_FAVORITES_KEY='__vwb_css_favorites_v1';
  const CSS_PROPERTY_CATALOG=new Map();
  Object.keys(GROUPS).forEach(function(category){
    if(category==='Favoris')return;
    (GROUPS[category]||[]).forEach(function(def){
      if(!CSS_PROPERTY_CATALOG.has(def[0]))CSS_PROPERTY_CATALOG.set(def[0],def[1]);
    });
  });
  function normalizedCssFavorites(raw){
    const out=[],seen=new Set();
    if(Array.isArray(raw))raw.forEach(function(prop){
      if(typeof prop==='string'&&CSS_PROPERTY_CATALOG.has(prop)&&!seen.has(prop)){
        out.push(prop);seen.add(prop);
      }
    });
    return out;
  }
  let localCssFavorites=null;
  try{localCssFavorites=JSON.parse(localStorage.getItem(CSS_FAVORITES_KEY)||'null');}catch(_){}
  let CSS_FAVORITES=normalizedCssFavorites(
    Array.isArray(GLOBAL_UI_STATE.cssFavorites)?GLOBAL_UI_STATE.cssFavorites:localCssFavorites
  );
  let cssFavoritesSave=Promise.resolve();
  function syncCssFavoritesGroup(){
    GROUPS.Favoris=CSS_FAVORITES.map(function(prop){return[prop,CSS_PROPERTY_CATALOG.get(prop)||prop];});
  }
  function saveCssFavorites(){
    const snapshot=CSS_FAVORITES.slice();
    try{localStorage.setItem(CSS_FAVORITES_KEY,JSON.stringify(snapshot));}catch(_){}
    // Les requêtes sont ordonnées pour éviter une écriture ancienne après un changement récent.
    cssFavoritesSave=cssFavoritesSave.then(function(){
      return postJson('/__vwb/ui-state',{cssFavorites:snapshot});
    }).catch(function(){});
  }
  function updateCssFavoriteButtons(){
    fields.querySelectorAll('.__vwb_favorite_btn').forEach(function(button){
      const prop=button.dataset.favoriteProp,active=CSS_FAVORITES.includes(prop);
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',active?'true':'false');
      button.setAttribute('aria-label',(active?'Retirer ':'Ajouter ')+prop+(active?' des favoris':' aux favoris'));
      button.title=(active?'Retirer':'Ajouter')+' '+prop+(active?' des favoris CSS':' aux favoris CSS');
    });
  }
  // DEV.31 : accusé visuel lors d'un AJOUT, sur le SVG Favoris uniquement.
  // Redémarre proprement si plusieurs propriétés sont ajoutées rapidement.
  let cssFavoritePulseTimer=0;
  function flashCssFavoriteTab(){
    const button=tabs.querySelector('button[data-tab="Favoris"]');
    if(!button)return;
    button.classList.remove('__vwb_favorite_pulse');
    void button.offsetWidth; // 400 ms d'entrée + 200 ms de maintien + 400 ms de sortie.
    button.classList.add('__vwb_favorite_pulse');
    if(cssFavoritePulseTimer)clearTimeout(cssFavoritePulseTimer);
    cssFavoritePulseTimer=setTimeout(function(){
      button.classList.remove('__vwb_favorite_pulse');cssFavoritePulseTimer=0;
    },1020);
  }
  function toggleCssFavorite(prop){
    if(!CSS_PROPERTY_CATALOG.has(prop))return;
    const index=CSS_FAVORITES.indexOf(prop);
    if(index<0){CSS_FAVORITES.push(prop);flashCssFavoriteTab();}
    else CSS_FAVORITES.splice(index,1);
    syncCssFavoritesGroup();saveCssFavorites();
    if(STATE.tab==='Favoris'){
      const scroll=drawer.scrollTop;
      renderFields();drawer.scrollTop=scroll;
    }else updateCssFavoriteButtons();
  }
  function moveCssFavorite(prop,to){
    const index=CSS_FAVORITES.indexOf(prop);
    if(index<0||!Number.isInteger(to))return;
    to=Math.max(0,Math.min(CSS_FAVORITES.length-1,to));
    if(index===to)return;
    CSS_FAVORITES.splice(index,1);CSS_FAVORITES.splice(to,0,prop);
    syncCssFavoritesGroup();saveCssFavorites();
    const scroll=drawer.scrollTop;
    renderFields();drawer.scrollTop=scroll;
  }
  syncCssFavoritesGroup();

  // DEV.27 — 15 pictogrammes SVG monochromes, dédiés aux catégories déjà existantes.
  // SVG non interactifs : la cible des clics et du glisser-déposer reste le bouton.
  const CATEGORY_ICON_PATHS={
    'Favoris':'M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.36L12 16.47l-5.70 3 1.09-6.36-4.62-4.5 6.38-.93z',
    'Essentiel':'M4 7h16M4 12h16M4 17h16M8 5v4M16 10v4M10 15v4',
    'Position':'M12 2v20M2 12h20M8 8h8v8H8z',
    'Espacement':'M4 4v16M20 4v16M7 12h10m-3-3 3 3-3 3m-4-6-3 3 3 3',
    'Flex':'M3 5h5v14H3zM10 5h5v14h-5zM17 5h4v14h-4z',
    'Grid':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    'Texte':'M4 6h16M12 6v13M7 19h10',
    'Fond':'M3 4h18v16H3zM3 16l5-5 4 4 4-5 5 6M7 8h.01',
    'Bordure':'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z',
    'Effets':'M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3zM19 18v4M17 20h4',
    'Transform':'M4 11a8 8 0 1 1 2.4 6M4 5v6h6M12 8v4l3 2',
    'Listes/Table':'M3 5h3v3H3zM9 6.5h12M3 11h3v3H3zM9 12.5h12M3 17h3v3H3zM9 18.5h12',
    'Interaction':'M5 3l1 17 4-5 3 6 3-2-3-6 6-1z',
    'HTML':'M8 5L2 12l6 7M16 5l6 7-6 7M14 3l-4 18',
    'Avancé':'M14 6a5 5 0 0 0-6 6l-5 5a2.5 2.5 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 2-3-3z',
    'Modifs':'M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6M12 7v5l3 2'
  };
  function categoryIcon(name){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('class','__vwb_tab_icon');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('fill','none');
    svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.7');
    svg.setAttribute('stroke-linecap','round');
    svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',CATEGORY_ICON_PATHS[name]||CATEGORY_ICON_PATHS.Essentiel);
    svg.appendChild(path);
    if(name==='Favoris'){
      // Tracé superposé : préserve le SVG et sa teinte normale (hover / actif).
      const highlight=document.createElementNS(ns,'path');
      highlight.setAttribute('class','__vwb_favorite_flash_path');
      highlight.setAttribute('d',CATEGORY_ICON_PATHS.Favoris);
      svg.appendChild(highlight);
    }
    return svg;
  }
  CATEGORY_ORDER.forEach(function(name){
    const b=document.createElement('button');
    b.type='button';b.dataset.tab=name;
    b.appendChild(categoryIcon(name));
    const label=document.createElement('span');
    label.className='__vwb_tab_label';label.textContent=name;
    b.appendChild(label);
    b.setAttribute('aria-label','Catégorie '+name+' · glisser pour réorganiser');
    b.onclick=function(){setTab(name);};
    tabs.appendChild(b);
  });

  // DEV.7 (retouche) — Le cadre actif se déplace ENTRE les boutons de catégories,
  // pas dans le panneau des propriétés. Élément décoratif hors du flux flex :
  // ni hit-test, ni clic, ni glisser-déposer, ni modification de l'ordre.
  const categorySelectionIndicator=document.createElement('span');
  categorySelectionIndicator.id='__vwb_tab_selection_indicator';
  categorySelectionIndicator.setAttribute('aria-hidden','true');
  tabs.appendChild(categorySelectionIndicator);
  let categoryIndicatorPlaced=false;
  function positionCategorySelectionIndicator(animate){
    const selected=tabs.querySelector('button[data-tab].active');
    if(!selected||!tabs.clientWidth){
      categorySelectionIndicator.classList.remove('__vwb_indicator_ready');
      return;
    }
    const rect=selected.getBoundingClientRect();
    // offsetLeft/Top suivent la position de mise en page, non la translation
    // FLIP temporaire des onglets lors de leur réorganisation. L’indicateur
    // ne doit pas rester à l’ancienne position après la fin du glisser.
    const x=selected.offsetLeft;
    const y=selected.offsetTop;
    if(!Number.isFinite(x)||!Number.isFinite(y)||!rect.width||!rect.height)return;
    const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const allowed=!!animate&&categoryIndicatorPlaced&&!reduced&&
      !tabs.classList.contains('__vwb_tabs_reordering');
    categorySelectionIndicator.classList.toggle('__vwb_indicator_animated',allowed);
    categorySelectionIndicator.style.transform='translate3d('+x+'px,'+y+'px,0)';
    categorySelectionIndicator.style.width=rect.width+'px';
    categorySelectionIndicator.style.height=rect.height+'px';
    categorySelectionIndicator.classList.add('__vwb_indicator_ready');
    categoryIndicatorPlaced=true;
  }

  // DEV.5 — Aide discrète au survol, gestion accessible au clic droit.
  // Ces deux surfaces sont dans le Shadow DOM de VWB, jamais dans le site inspecté.
  const CATEGORY_DESCRIPTIONS={
    'Favoris':'Tes propriétés CSS préférées, classées comme tu le souhaites.',
    'Essentiel':'Display, dimensions et propriétés de base d’un élément.',
    'Position':'Positionnement, décalages, z-index et comportement dans la page.',
    'Espacement':'Marges, padding et espace entre les éléments.',
    'Flex':'Direction, alignement et répartition des éléments en Flexbox.',
    'Grid':'Colonnes, lignes, zones et alignement d’une grille CSS.',
    'Texte':'Police, taille, couleur, interlignage et alignement du texte.',
    'Fond':'Couleurs, images et paramètres d’arrière-plan.',
    'Bordure':'Contours, arrondis et propriétés des bordures.',
    'Effets':'Ombres, opacité, filtres et effets visuels.',
    'Transform':'Translation, rotation, échelle et transformations CSS.',
    'Listes/Table':'Styles des listes, puces et tableaux.',
    'Interaction':'Curseur, sélection, événements et interaction.',
    'HTML':'Attributs et contenu de l’élément HTML sélectionné.',
    'Avancé':'Propriétés CSS avancées et réglages moins courants.',
    'Modifs':'Historique des modifications, annuler et rétablir.'
  };
  const categoryTip=document.createElement('aside');categoryTip.id='__vwb_category_tip';categoryTip.setAttribute('role','tooltip');vwbUiMount.appendChild(categoryTip);
  const categoryMenu=document.createElement('section');categoryMenu.id='__vwb_category_menu';categoryMenu.setAttribute('role','menu');categoryMenu.setAttribute('aria-label','Organiser les catégories CSS');vwbUiMount.appendChild(categoryMenu);
  let categoryTipTimer=0,categoryTipButton=null,categoryMenuButton=null,categoryMenuCloseTimer=0;
  function closeCategoryTip(){if(categoryTipTimer){clearTimeout(categoryTipTimer);categoryTipTimer=0;}categoryTipButton=null;categoryTip.classList.remove('show');}
  function positionCategorySurface(surface,anchor,x,y){
    const br=anchor.getBoundingClientRect();
    surface.style.left='8px';surface.style.top='8px';
    const rr=surface.getBoundingClientRect(),pad=8;
    const preferredX=Number.isFinite(x)?x:br.left+(br.width-rr.width)/2;
    const preferredY=Number.isFinite(y)?y:br.top-rr.height-9;
    const left=Math.max(pad,Math.min(innerWidth-rr.width-pad,preferredX));
    const top=Math.max(pad,Math.min(innerHeight-rr.height-pad,preferredY<pad?br.bottom+8:preferredY));
    surface.style.left=Math.round(left)+'px';surface.style.top=Math.round(top)+'px';
  }
  function showCategoryTip(button){
    if(!button?.isConnected||categoryDrag||categoryMenu.classList.contains('open')||root.classList.contains('__vwb_narrow')||root.classList.contains('collapsed'))return;
    const name=button.dataset.tab;
    categoryTip.replaceChildren();
    // Le nombre est celui des propriétés réellement proposées par le catalogue.
    // Les favoris sont dynamiques ; les attributs HTML dépendent de la balise.
    const count=(name==='HTML')?SEARCH_HTML_ITEMS.length:
      (name==='Avancé'?4:(name==='Modifs'?1:(GROUPS[name]||[]).length));
    const title=document.createElement('strong');
    title.textContent=name+' · '+count+' option'+(count>1?'s':'');
    const detail=document.createElement('div');detail.textContent=CATEGORY_DESCRIPTIONS[name]||'Réglages de cette catégorie.';
    categoryTip.append(title,detail);
    // Mesurer la bulle masquée, puis déclencher le même fade/translate que les actions VWB.
    positionCategorySurface(categoryTip,button);categoryTip.classList.add('show');
  }
  tabs.addEventListener('pointerover',function(e){
    const button=e.target.closest?.('button[data-tab]');
    if(!button||!tabs.contains(button)||button===categoryTipButton)return;
    closeCategoryTip();categoryTipButton=button;
    categoryTipTimer=setTimeout(function(){categoryTipTimer=0;if(categoryTipButton===button)showCategoryTip(button);},500);
  });
  tabs.addEventListener('pointerout',function(e){
    const button=e.target.closest?.('button[data-tab]');
    if(button&&button===categoryTipButton&&!button.contains(e.relatedTarget))closeCategoryTip();
  });
  tabs.addEventListener('scroll',closeCategoryTip,{passive:true});
  function closeCategoryMenu(restoreFocus,immediate){
    const button=categoryMenuButton;
    if(categoryMenuCloseTimer){clearTimeout(categoryMenuCloseTimer);categoryMenuCloseTimer=0;}
    const wasOpen=categoryMenu.classList.contains('open');
    categoryMenu.classList.remove('open');categoryMenuButton=null;
    // Conserver le contenu durant la sortie pour éviter un menu vide qui disparaît.
    // Une réouverture rapide annule le fondu précédent sans laisser de timer actif.
    if(wasOpen&&!immediate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      categoryMenu.classList.add('closing');
      categoryMenuCloseTimer=setTimeout(function(){categoryMenuCloseTimer=0;categoryMenu.classList.remove('closing');categoryMenu.replaceChildren();},180);
    }else{categoryMenu.classList.remove('closing');categoryMenu.replaceChildren();}
    if(restoreFocus&&button?.isConnected)button.focus({preventScroll:true});
  }
  function applyCategoryOrder(order){
    if(categoryDrag)return;
    const normalized=normalizedCategoryOrder(order),previous=CATEGORY_ORDER.join(' ');
    const oldRects=new Map(Array.from(tabs.querySelectorAll('button[data-tab]')).map(function(b){return [b,b.getBoundingClientRect().left];}));
    const keepScroll=tabs.scrollLeft;
    normalized.forEach(function(name){const b=Array.from(tabs.querySelectorAll('button[data-tab]')).find(function(x){return x.dataset.tab===name;});if(b)tabs.appendChild(b);});
    tabs.scrollLeft=keepScroll;
    Array.from(tabs.querySelectorAll('button[data-tab]')).forEach(function(b){
      const before=oldRects.get(b),after=b.getBoundingClientRect().left;
      if(Number.isFinite(before)&&Math.abs(before-after)>.5&&typeof b.animate==='function')
        b.animate([{transform:'translateX('+(before-after)+'px)'},{transform:'translateX(0)'}],{duration:190,easing:'cubic-bezier(.18,.85,.3,1)'});
    });
    CATEGORY_ORDER=normalized;
    requestCategoryCenter();
    if(CATEGORY_ORDER.join(' ')!==previous)saveCategoryOrder();
  }
  function openCategoryMenu(button,x,y){
    closeCategoryTip();if(categoryDrag)finishCategoryDrag({pointerId:categoryDrag.pointerId},true);
    closeCategoryMenu(false,true);categoryMenuButton=button;
    const name=button.dataset.tab,i=CATEGORY_ORDER.indexOf(name);
    // Même langage visuel que le menu contextuel de la page : titre clair,
    // identifiant de la catégorie, séparation et regroupement des actions.
    const header=document.createElement('div');header.className='__vwb_category_menu_header';
    const categoryMark=document.createElement('span');categoryMark.className='__vwb_category_menu_mark';
    const sourceIcon=button.querySelector('svg');
    if(sourceIcon)categoryMark.appendChild(sourceIcon.cloneNode(true));
    else categoryMark.textContent='≡';
    const headerText=document.createElement('div');headerText.className='__vwb_category_menu_header_text';
    const title=document.createElement('div');title.className='__vwb_category_menu_title';title.textContent='Organiser la catégorie';
    const subtitle=document.createElement('strong');subtitle.className='__vwb_category_menu_name';subtitle.textContent=name;
    headerText.append(title,subtitle);
    const position=document.createElement('span');position.className='__vwb_category_menu_position';position.textContent=(i+1)+' / '+CATEGORY_ORDER.length;
    header.append(categoryMark,headerText,position);categoryMenu.append(header);
    const moveLabel=document.createElement('div');moveLabel.className='__vwb_category_menu_group';moveLabel.textContent='DÉPLACEMENT';categoryMenu.appendChild(moveLabel);
    const actions=[
      ['←','Déplacer à gauche',i>0,function(){const order=CATEGORY_ORDER.slice(),j=order.indexOf(name);[order[j-1],order[j]]=[order[j],order[j-1]];applyCategoryOrder(order);}],
      ['→','Déplacer à droite',i<CATEGORY_ORDER.length-1,function(){const order=CATEGORY_ORDER.slice(),j=order.indexOf(name);[order[j],order[j+1]]=[order[j+1],order[j]];applyCategoryOrder(order);}],
      ['⇤','Placer en première position',i>0,function(){applyCategoryOrder([name].concat(CATEGORY_ORDER.filter(function(n){return n!==name;})));}],
      ['⇥','Placer en dernière position',i<CATEGORY_ORDER.length-1,function(){applyCategoryOrder(CATEGORY_ORDER.filter(function(n){return n!==name;}).concat(name));}],
      ['↺','Rétablir l’ordre d’origine',CATEGORY_ORDER.join(' ')!==normalizedCategoryOrder(Object.keys(GROUPS)).join(' '),function(){applyCategoryOrder(Object.keys(GROUPS));}]
    ];
    actions.forEach(function(item,idx){
      if(idx===4){const hr=document.createElement('div');hr.className='__vwb_category_menu_separator';categoryMenu.appendChild(hr);const label=document.createElement('div');label.className='__vwb_category_menu_group';label.textContent='ORDRE PAR DÉFAUT';categoryMenu.appendChild(label);}
      const entry=document.createElement('button');entry.type='button';entry.setAttribute('role','menuitem');entry.disabled=!item[2];
      const sym=document.createElement('span');sym.className='__vwb_category_menu_icon';sym.textContent=item[0];
      const label=document.createElement('span');label.className='__vwb_category_menu_action';label.textContent=item[1];entry.append(sym,label);
      entry.onclick=function(){item[3]();closeCategoryMenu(true);};categoryMenu.appendChild(entry);
    });
    categoryMenu.classList.add('open');positionCategorySurface(categoryMenu,button,x,y);
    const first=categoryMenu.querySelector('button:not(:disabled)');if(first)first.focus({preventScroll:true});
  }
  tabs.addEventListener('contextmenu',function(e){
    const button=e.target.closest?.('button[data-tab]');if(!button||!tabs.contains(button))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(root.classList.contains('__vwb_narrow')||root.classList.contains('__vwb_transitioning'))return;
    const point=e.clientX===0&&e.clientY===0?null:e;
    openCategoryMenu(button,point?.clientX,point?.clientY);
  });
  categoryMenu.addEventListener('keydown',function(e){
    const buttons=Array.from(categoryMenu.querySelectorAll('button:not(:disabled)'));
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeCategoryMenu(true);return;}
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&buttons.length){e.preventDefault();const i=buttons.indexOf(vwbEventTarget(e));buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();}
  });
  document.addEventListener('pointerdown',function(e){if(categoryMenu.classList.contains('open')&&!vwbEventInside(e,categoryMenu))closeCategoryMenu(false);},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&categoryMenu.classList.contains('open')){e.preventDefault();e.stopImmediatePropagation();closeCategoryMenu(true);}},true);
  window.addEventListener('resize',function(){closeCategoryMenu(false);closeCategoryTip();},{passive:true});

  // DEV.52 : centrage seulement lorsque TOUT le contenu tient réellement.
  // On mesure les boutons (pas scrollWidth, qui peut être influencé par le
  // centrage lui-même), puis on laisse flex-start et le scroll en dépassement.
  let categoryCenterFrame=0;
  function updateCategoryCenter(){
    categoryCenterFrame=0;
    const buttons=Array.from(tabs.querySelectorAll('button[data-tab]'));
    if(!buttons.length||!tabs.clientWidth)return;
    const cs=getComputedStyle(tabs);
    const gap=parseFloat(cs.columnGap)||parseFloat(cs.gap)||0;
    const padding=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0);
    const used=buttons.reduce(function(sum,b){return sum+b.getBoundingClientRect().width;},0)
      +Math.max(0,buttons.length-1)*gap+padding;
    const shouldCenter=used<=tabs.clientWidth-2;
    const isCentered=tabs.classList.contains('__vwb_tabs_centered');
    if(shouldCenter!==isCentered){
      tabs.classList.toggle('__vwb_tabs_centered',shouldCenter);
      if(!shouldCenter)tabs.scrollLeft=0;
    }
    positionCategorySelectionIndicator(false);
  }
  function requestCategoryCenter(){
    if(categoryCenterFrame)return;
    categoryCenterFrame=requestAnimationFrame(updateCategoryCenter);
  }
  if(typeof ResizeObserver==='function'){
    const categoryResizeObserver=new ResizeObserver(requestCategoryCenter);
    categoryResizeObserver.observe(tabs);
    // Les libellés et SVG peuvent changer de largeur sans changement du parent.
    tabs.querySelectorAll('button[data-tab]').forEach(function(b){categoryResizeObserver.observe(b);});
  }
  addEventListener('resize',requestCategoryCenter,{passive:true});
  requestCategoryCenter();

  // Séparer le clic (sélection de la catégorie) du glissement : sécurité de
  // Deux délais indépendants (50 à 1000 ms par pas de 50), puis mouvement d’au moins 7 px.
  let categoryDrag=null,categoryDragFrame=0,categorySuppressClick=false;
  function categoryTiming(value){
    const ms=Number(value);
    return Number.isInteger(ms)&&ms>=50&&ms<=1000&&ms%50===0?ms:400;
  }
  const CATEGORY_HOLD_MS=categoryTiming(CONFIG.cssCategoryHoldDelay);
  const CATEGORY_ARM_MS=categoryTiming(CONFIG.cssCategoryArmDuration);
  tabs.style.setProperty('--vwb-category-arm-duration',CATEGORY_ARM_MS+'ms');
  function clearCategoryArm(drag){
    if(drag.holdTimer){clearTimeout(drag.holdTimer);drag.holdTimer=0;}
    if(drag.armTimer){clearTimeout(drag.armTimer);drag.armTimer=0;}
    drag.button.classList.remove('__vwb_tab_arming','__vwb_tab_armed','__vwb_tab_ready_to_drag');
    const ring=drag.button.querySelector('svg.__vwb_tab_arm_outline');
    if(ring)ring.remove();
  }
  function drawCategoryArm(button){
    // Le tracé du rect SVG commence au coin supérieur gauche et suit
    // haut -> droite -> bas -> gauche, dans le sens horaire.
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('class','__vwb_tab_arm_outline');
    svg.setAttribute('viewBox','0 0 100 32');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    const rect=document.createElementNS(ns,'rect');
    rect.setAttribute('x','1.5');rect.setAttribute('y','1.5');
    rect.setAttribute('width','97');rect.setAttribute('height','29');
    rect.setAttribute('rx','7');rect.setAttribute('ry','7');
    rect.setAttribute('pathLength','100');
    svg.appendChild(rect);button.appendChild(svg);
    button.classList.add('__vwb_tab_arming');
  }
  function startCategoryDrag(drag){
    if(categoryDrag!==drag||drag.active||!drag.ready||!drag.moved)return;
    drag.active=true;
    drag.button.classList.remove('__vwb_tab_ready_to_drag');
    tabs.classList.add('__vwb_tabs_reordering');
    document.documentElement.classList.remove('__vwb_category_pressing');
    document.documentElement.classList.add('__vwb_category_grabbing');
    drag.button.classList.add('__vwb_tab_dragging');
    categoryDragFrame=requestAnimationFrame(categoryDragTick);
    updateCategoryDragMarker();
  }
  function suppressCategoryClick(){
    categorySuppressClick=true;
    // En absence de click synthétique (p.ex. pointercancel), ne pas bloquer
    // le prochain clic normal de l'utilisateur.
    setTimeout(function(){categorySuppressClick=false;},90);
  }
  function tabButtonsWithoutDragged(){
    return Array.from(tabs.querySelectorAll('button[data-tab]')).filter(function(b){
      return !categoryDrag||b!==categoryDrag.button;
    });
  }
  function clearCategoryDropMarkers(){
    tabs.querySelectorAll('.__vwb_tab_drop_before,.__vwb_tab_drop_after').forEach(function(b){
      b.classList.remove('__vwb_tab_drop_before','__vwb_tab_drop_after');
    });
  }
  function categoryDropIndex(x){
    const others=tabButtonsWithoutDragged();
    for(let i=0;i<others.length;i++){
      const r=others[i].getBoundingClientRect();
      if(x<r.left+r.width/2)return i;
    }
    return others.length;
  }
  function updateCategoryDragMarker(){
    if(!categoryDrag||!categoryDrag.active)return;
    clearCategoryDropMarkers();
    const container=tabs.getBoundingClientRect();
    // Glisser hors de la barre annule le déplacement au relâchement.
    categoryDrag.inside=categoryDrag.y>=container.top-16&&categoryDrag.y<=container.bottom+16;
    if(!categoryDrag.inside)return;
    const other=tabButtonsWithoutDragged();
    categoryDrag.index=categoryDropIndex(categoryDrag.x);
    const after=other[categoryDrag.index];
    if(after)after.classList.add('__vwb_tab_drop_before');
    else if(other.length)other[other.length-1].classList.add('__vwb_tab_drop_after');
  }
  function categoryDragTick(){
    categoryDragFrame=0;
    if(!categoryDrag||!categoryDrag.active)return;
    const rect=tabs.getBoundingClientRect();
    // Auto-scroll lorsque l'onglet cible est hors champ dans la barre horizontale.
    if(categoryDrag.inside&&tabs.scrollWidth>tabs.clientWidth+1){
      const edge=42,relativeX=categoryDrag.x;
      let amount=0;
      if(relativeX<rect.left+edge)amount=-Math.max(2,(rect.left+edge-relativeX)*.24);
      else if(relativeX>rect.right-edge)amount=Math.max(2,(relativeX-(rect.right-edge))*.24);
      if(amount)tabs.scrollLeft+=amount;
    }
    updateCategoryDragMarker();
    categoryDragFrame=requestAnimationFrame(categoryDragTick);
  }
  function finishCategoryDrag(e,cancel){
    if(!categoryDrag||e.pointerId!==categoryDrag.pointerId)return;
    const drag=categoryDrag;
    categoryDrag=null;
    if(categoryDragFrame){cancelAnimationFrame(categoryDragFrame);categoryDragFrame=0;}
    tabs.classList.remove('__vwb_tabs_reordering');
    document.documentElement.classList.remove('__vwb_category_pressing','__vwb_category_grabbing');
    drag.button.classList.remove('__vwb_tab_dragging');
    clearCategoryArm(drag);
    clearCategoryDropMarkers();
    // Si Échap annule le geste, jamais de click qui sélectionnerait l'onglet.
    // Le maintien écourté ou un mouvement avant la fin du tracé ne déplace rien.
    if(cancel||drag.active||drag.moved||drag.ready){suppressCategoryClick();}
    if(cancel||!drag.active||!drag.inside)return;
    const others=Array.from(tabs.querySelectorAll('button[data-tab]')).filter(function(b){return b!==drag.button;});
    const before=others[Math.max(0,Math.min(others.length,drag.index))]||null;
    const previous=CATEGORY_ORDER.join(' ');
    const keepScroll=tabs.scrollLeft;
    // FLIP : les autres onglets rejoignent doucement leur nouvel emplacement.
    const oldRects=new Map(Array.from(tabs.querySelectorAll('button[data-tab]')).map(function(b){return[b,b.getBoundingClientRect().left];}));
    tabs.insertBefore(drag.button,before);
    tabs.scrollLeft=keepScroll;
    Array.from(tabs.querySelectorAll('button[data-tab]')).forEach(function(b){
      const oldX=oldRects.get(b),newX=b.getBoundingClientRect().left;
      if(!Number.isFinite(oldX)||Math.abs(oldX-newX)<.5||typeof b.animate!=='function')return;
      b.animate([{transform:'translateX('+(oldX-newX)+'px)'},{transform:'translateX(0)'}],
        {duration:190,easing:'cubic-bezier(.18,.85,.3,1)'});
    });
    drag.button.classList.add('__vwb_tab_drop_done');
    setTimeout(function(){drag.button.classList.remove('__vwb_tab_drop_done');},260);
    CATEGORY_ORDER=Array.from(tabs.querySelectorAll('button[data-tab]')).map(function(b){return b.dataset.tab;});
    positionCategorySelectionIndicator(false);
    requestCategoryCenter();
    if(CATEGORY_ORDER.join(' ')!==previous)saveCategoryOrder();
  }
  tabs.addEventListener('pointerdown',function(e){
    closeCategoryTip();closeCategoryMenu(false);
    if(categoryDrag||e.button!==0||root.classList.contains('__vwb_narrow')||root.classList.contains('__vwb_transitioning'))return;
    const button=e.target.closest&&e.target.closest('button[data-tab]');
    if(!button||!tabs.contains(button))return;
    const drag={pointerId:e.pointerId,button:button,startX:e.clientX,startY:e.clientY,
      x:e.clientX,y:e.clientY,active:false,inside:true,index:0,ready:false,moved:false,holdTimer:0,armTimer:0};
    categoryDrag=drag;
    // Phase 1 : curseur "lien" ; pas d’animation avant le délai choisi.
    // Le clic rapide conserve son comportement normal de sélection d'onglet.
    drag.holdTimer=setTimeout(function(){
      drag.holdTimer=0;
      if(categoryDrag!==drag)return;
      // Phase 2 : main ouverte pendant le tracé et le halo (durée choisie).
      document.documentElement.classList.add('__vwb_category_pressing');
      drawCategoryArm(button);
      drag.armTimer=setTimeout(function(){
        drag.armTimer=0;
        if(categoryDrag!==drag)return;
        drag.ready=true;
        button.classList.remove('__vwb_tab_arming');
        button.classList.add('__vwb_tab_armed','__vwb_tab_ready_to_drag');
        document.documentElement.classList.remove('__vwb_category_pressing');
        document.documentElement.classList.add('__vwb_category_grabbing');
        startCategoryDrag(drag);
      },CATEGORY_ARM_MS);
    },CATEGORY_HOLD_MS);
  });
  document.addEventListener('pointermove',function(e){
    if(!categoryDrag||e.pointerId!==categoryDrag.pointerId)return;
    const drag=categoryDrag;
    drag.x=e.clientX;drag.y=e.clientY;
    // Avant le glisser actif, quitter l'onglet initial annule tout le maintien.
    if(!drag.active){const r=drag.button.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){finishCategoryDrag({pointerId:e.pointerId},true);return;}
    }
    if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>=7)drag.moved=true;
    if(drag.moved&&drag.ready)startCategoryDrag(drag);
    if(!drag.active)return;
    e.preventDefault();
    updateCategoryDragMarker();
  },true);
  document.addEventListener('pointerup',function(e){finishCategoryDrag(e,false);},true);
  document.addEventListener('pointercancel',function(e){finishCategoryDrag(e,true);},true);
  window.addEventListener('blur',function(){if(categoryDrag)finishCategoryDrag({pointerId:categoryDrag.pointerId},true);});
  // Placé avant le gestionnaire clavier global VWB : l'Échap de la saisie d'un
  // onglet est prioritaire sur l'Échap qui désélectionne l'élément HTML.
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape'||!categoryDrag)return;
    e.preventDefault();e.stopImmediatePropagation();
    finishCategoryDrag({pointerId:categoryDrag.pointerId},true);
  },true);
  tabs.addEventListener('click',function(e){
    if(!categorySuppressClick)return;
    if(e.target.closest&&e.target.closest('button[data-tab]')){
      e.preventDefault();e.stopImmediatePropagation();categorySuppressClick=false;
    }
  },true);
  // Le navigateur peut générer un dragstart natif sur le texte sélectionné.
  tabs.addEventListener('dragstart',function(e){e.preventDefault();});

  const editToggle=root.querySelector('#__vwb_toggle');
  function canInspect(){return !root.classList.contains('__vwb_narrow')&&(STATE.edit||INSPECT_ONLY);}
  function canMutate(){return !root.classList.contains('__vwb_narrow')&&STATE.edit&&!EXTERNAL_READONLY;}
  // Les réglages État / Breakpoint restent contextuels. !important est
  // maintenant une priorité propre à CHAQUE déclaration CSS, jamais globale.
  function syncCssContextControls(){
    const enabled=!!(STATE.selected&&document.contains(STATE.selected)&&STATE.edit&&!EXTERNAL_READONLY);
    const reason='Sélectionne un élément pour utiliser les réglages CSS.';
    for(const id of ['__vwb_pseudo','__vwb_media']){
      const control=root.querySelector('#'+id);
      if(!control)continue;
      control.disabled=!enabled;
      control.title=enabled?'':reason;
      const label=control.closest('label');
      if(label)label.classList.toggle('__vwb_context_disabled',!enabled);
    }
  }
  function updateEditUi(){
    if(EXTERNAL_BROWSER){
      editToggle.textContent='🌐 Navigateur';
      editToggle.classList.remove('active');
      editToggle.disabled=false;
      editToggle.setAttribute('aria-pressed','false');
      editToggle.title='Mode navigateur externe en lecture seule · clique pour passer à l’inspecteur.';
      root.classList.add('__vwb_external_readonly','__vwb_external_browser');domSearchPanel.classList.remove('open');hidePreviewBox();
      root.classList.remove('__vwb_edit_off');
      searchToggle.disabled=true;
      undoBtn.disabled=true;redoBtn.disabled=true;const revealBtn=root.querySelector('#__vwb_reveal');if(revealBtn)revealBtn.disabled=true;
      const pseudo=root.querySelector('#__vwb_pseudo'),media=root.querySelector('#__vwb_media');
      if(pseudo)pseudo.disabled=true;if(media)media.disabled=true;
      sourceLabel.textContent='🌐 '+(CONFIG.externalSourceHost||'Site externe')+' · navigateur';
      sourceLabel.title=(typeof externalCurrentUrl!=='undefined'&&externalCurrentUrl)||CONFIG.externalSourceUrl||'';
      return;
    }
    if(INSPECT_ONLY){
      editToggle.textContent='🔎 Inspecteur';
      editToggle.classList.add('active');
      editToggle.disabled=false;
      editToggle.setAttribute('aria-pressed','true');
      editToggle.title='Mode inspecteur externe en lecture seule · clique pour passer au navigateur.';
      root.classList.add('__vwb_external_readonly');
      root.classList.remove('__vwb_external_browser','__vwb_edit_off');
      searchToggle.disabled=false;
      undoBtn.disabled=true;redoBtn.disabled=true;const revealBtn=root.querySelector('#__vwb_reveal');if(revealBtn)revealBtn.disabled=true;
      const pseudo=root.querySelector('#__vwb_pseudo'),media=root.querySelector('#__vwb_media');
      if(pseudo)pseudo.disabled=true;if(media)media.disabled=true;
      sourceLabel.textContent='🌐 '+(CONFIG.externalSourceHost||'Site externe')+' · inspecteur';
      sourceLabel.title=(typeof externalCurrentUrl!=='undefined'&&externalCurrentUrl)||CONFIG.externalSourceUrl||'';
      return;
    }
    editToggle.disabled=false;
    editToggle.textContent=STATE.edit?'Édition ON':'Édition OFF';
    editToggle.classList.toggle('active',STATE.edit);
    editToggle.setAttribute('aria-pressed',STATE.edit?'true':'false');
    editToggle.title=STATE.edit?'Mode édition strict : VWB intercepte la page pour sélectionner et modifier.':'Mode lecture : VWB n’intercepte plus la page et aucune modification n’est autorisée.';
    if(!root.classList.contains('__vwb_edit_off'))measureHiddenChrome();
    root.classList.toggle('__vwb_edit_off',!STATE.edit);
    syncSharedDrawerHeight();
    document.documentElement.classList.toggle('__vwb_edit_on',STATE.edit&&!EXTERNAL_READONLY);
    // La recherche reste consultable en lecture; aucune navigation vers un contrôle modifiable.
    searchToggle.disabled=false;
    undoBtn.disabled=!STATE.edit||!vwbHistoryAvailability.canUndo;
    redoBtn.disabled=!STATE.edit||!vwbHistoryAvailability.canRedo;const revealBtn=root.querySelector('#__vwb_reveal');if(revealBtn)revealBtn.disabled=false;
    const pseudo=root.querySelector('#__vwb_pseudo'),media=root.querySelector('#__vwb_media');
    syncCssContextControls();
  }
  function setEditMode(enabled,options){
    if(EXTERNAL_READONLY){STATE.edit=false;updateEditUi();notice.textContent=EXTERNAL_BROWSER?'Site externe · navigateur en lecture seule. Passe en Inspecteur pour sélectionner la structure.':'Site externe · inspecteur en lecture seule. Aucune modification ne sera envoyée.';return;}
    options=options||{};const next=!!enabled;
    if(STATE.edit===next&&!options.force){updateEditUi();return;}
    STATE.edit=next;
    try{sessionStorage.setItem('__vwb_edit_mode',STATE.edit?'1':'0');}catch(_){}
    STATE.altHeld=false;STATE.shiftHeld=false;STATE.hoveredSelected=false;STATE.suppressNextClick=false;
    clearGestureClasses();hideGestureHint();clearHover();clearCrumbPreview();hideCrumbMenu();
    if(!STATE.edit){
      if(STATE.textEditing)cancelTextEdit();
      if(STATE.dragging||STATE.resizing){STATE.dragging=false;STATE.resizing=false;STATE.resizeCorner='';STATE.preview={};renderPreviewRule();hideBeforeGhost();}
      clearSelection('mode-off');
      closeSearch(false);
      hideNotice(true); // Le panneau lecture affiche déjà cette information sans toast envahissant.
    }else{
      STATE.emptyReason='';
      const active=document.activeElement;if(active&&!isBuilder(active)&&active!==document.body&&active!==document.documentElement){try{active.blur();}catch(_){}}
      renderBreadcrumbs();renderFields();
      notice.textContent='Mode édition strict activé · clique un élément pour le sélectionner. Les actions natives de la page sont bloquées pendant l’édition.';
    }
    updateEditUi();hideActionTooltip();
    if(STATE.edit)refreshHistoryAvailability();
    else ++vwbHistoryRequestToken;
  }
  editToggle.onclick = function(){ if(EXTERNAL_BROWSER){replaceExternalMode('inspect');return;}if(INSPECT_ONLY){replaceExternalMode('browser');return;}setEditMode(!STATE.edit); };
  const vwbShell=root.querySelector('#__vwb_shell');
  const collapseBtn=root.querySelector('#__vwb_collapse');
  const collapseHandle=root.querySelector('#__vwb_resize_handle');
  const collapseTop=root.querySelector('#__vwb_top');
  STATE.collapsedTarget=root.classList.contains('collapsed');
  let collapsePartsAnimations=[];
  const topGeometryProps=['height','minHeight','maxHeight','flexBasis','marginTop','paddingTop','paddingBottom'];
  function syncCollapseUi(next){
    next=!!next;
    collapseBtn.textContent=next?'Déployer':'Réduire';
    collapseBtn.setAttribute('aria-expanded',next?'false':'true');
    collapseBtn.title=next?'Déployer le panneau VWB':'Réduire le panneau VWB';
  }
  syncCollapseUi(STATE.collapsedTarget);
  function readTopGeometry(){
    const cs=getComputedStyle(collapseTop);
    const px=function(v){return parseFloat(v)||0;};
    const h=collapseTop.getBoundingClientRect().height;
    return {height:h,minHeight:h,maxHeight:h,flexBasis:h,
      marginTop:px(cs.marginTop),paddingTop:px(cs.paddingTop),paddingBottom:px(cs.paddingBottom)};
  }
  function setInlineTopGeometry(geo){
    topGeometryProps.forEach(function(prop){collapseTop.style[prop]=geo[prop]+'px';});
  }
  function clearInlineTopGeometry(){
    topGeometryProps.forEach(function(prop){collapseTop.style[prop]='';});
  }
  function cancelCollapseAnimation(){
    collapsePartsAnimations.forEach(function(a){try{a.cancel();}catch(_){}});
    collapsePartsAnimations=[];
    const active=STATE.collapseAnimation;
    STATE.collapseAnimation=null;
    if(active){try{active.cancel();}catch(_){}}
    // Finished fill:forwards animations still own their styles until cancelled.
    if(typeof vwbShell.getAnimations==='function'){
      try{vwbShell.getAnimations().forEach(function(anim){try{anim.cancel();}catch(_){}});}catch(_){}
    }
  }
  function measureCollapseTarget(next){
    const was=root.classList.contains('collapsed');
    const oldHeight=vwbShell.style.height,oldOverflow=vwbShell.style.overflow;
    const oldGrip=collapseHandle.style.height;
    const savedTop={};topGeometryProps.forEach(function(prop){savedTop[prop]=collapseTop.style[prop];});
    vwbShell.style.height='';vwbShell.style.overflow='';
    collapseHandle.style.height='';clearInlineTopGeometry();
    root.classList.toggle('collapsed',!!next);
    const result={shell:vwbShell.getBoundingClientRect().height,top:readTopGeometry(),handle:collapseHandle.getBoundingClientRect().height};
    root.classList.toggle('collapsed',was);
    vwbShell.style.height=oldHeight;vwbShell.style.overflow=oldOverflow;
    collapseHandle.style.height=oldGrip;
    topGeometryProps.forEach(function(prop){collapseTop.style[prop]=savedTop[prop];});
    return result;
  }
  function cleanupCollapseTransition(){
    root.classList.remove('__vwb_transitioning','__vwb_collapsing');
    vwbShell.style.height='';vwbShell.style.overflow='';
    collapseHandle.style.height='';clearInlineTopGeometry();
  }
  function persistCollapsed(next){
    try{sessionStorage.setItem('__vwb_collapsed',next?'1':'0');}catch(_){}
  }
  function setCollapsed(next,animate,fromResizeGesture){
    next=!!next;
    const currentTarget=STATE.collapseAnimation?!!STATE.collapsedTarget:root.classList.contains('collapsed');
    STATE.collapsedTarget=next;
    syncCollapseUi(next);
    // Take the exact painted geometry *before* cancelling any running animation.
    // This includes the top row, not just the shell; otherwise it snaps 46->60px
    // during the last frame or on a rapid reversal.
    const visibleShell=vwbShell.getBoundingClientRect().height;
    const visibleTop=readTopGeometry();
    const visibleGrip=collapseHandle.getBoundingClientRect().height;
    const alreadyAnimating=!!STATE.collapseAnimation;
    cancelCollapseAnimation();
    // The elastic gesture changes the painted shell height. Its reset must
    // happen AFTER sampling that painted frame, but BEFORE measuring the
    // target. Otherwise we animate 235px after the user saw 219px (or 62px
    // after 78px when opening), producing a one-frame reversal.
    if(fromResizeGesture)resetPanelElastic(false);
    cleanupCollapseTransition();
    if(!alreadyAnimating&&root.classList.contains('collapsed')===next&&currentTarget===next){
      persistCollapsed(next);return;
    }
    // Temporarily restore the current frame as inline geometry before switching
    // from the collapsed CSS rules to the common animation layout.
    root.classList.remove('collapsed');
    setInlineTopGeometry(visibleTop);
    collapseHandle.style.height=visibleGrip+'px';
    vwbShell.style.height=visibleShell+'px';
    vwbShell.style.overflow='hidden';
    const target=measureCollapseTarget(next);
    const start=visibleShell,end=target.shell;
    if(!animate||typeof vwbShell.animate!=='function'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||Math.abs(start-end)<2){
      root.classList.toggle('collapsed',next);
      cleanupCollapseTransition();syncCollapseUi(next);persistCollapsed(next);return;
    }
    root.classList.add('__vwb_transitioning');
    root.classList.toggle('__vwb_collapsing',next);
    void vwbShell.offsetHeight;
    const duration=320;
    const easing='cubic-bezier(.25,.15,.25,1)';
    const parts=['__vwb_tabs','__vwb_drawer','__vwb_footer'];
    collapsePartsAnimations=parts.map(function(id){
      const el=root.querySelector('#'+id);if(!el)return null;
      return el.animate(
        next?[{opacity:1,transform:'translateY(0px)'},{opacity:0,transform:'translateY(4px)'}]:
             [{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0px)'}],
        {duration:next?215:205,delay:next?45:0,easing:'ease-in-out',fill:'forwards'}
      );
    }).filter(Boolean);
    // Synchronize ALL layout-affecting toolbar properties on the same timeline.
    // Both states use an absolutely positioned grip, with the toolbar's margin
    // reserving its space when expanded, so no 'display' switch can shift it.
    collapsePartsAnimations.push(collapseTop.animate(
      [visibleTop,target.top].map(function(geo){
        const values={};topGeometryProps.forEach(function(prop){values[prop]=geo[prop]+'px';});
        return values;
      }),{duration,easing,fill:'forwards'}
    ));
    collapsePartsAnimations.push(collapseHandle.animate(
      [{height:visibleGrip+'px'},{height:target.handle+'px'}],
      {duration,easing,fill:'forwards'}
    ));
    const anim=vwbShell.animate(
      [{height:start+'px'},{height:end+'px'}],{duration,easing,fill:'forwards'}
    );
    STATE.collapseAnimation=anim;
    let done=false;
    function finish(){
      if(done||STATE.collapseAnimation!==anim)return;
      done=true;
      root.classList.toggle('collapsed',next);
      STATE.collapseAnimation=null;
      cancelCollapseAnimation();cleanupCollapseTransition();
      syncCollapseUi(next);persistCollapsed(next);
    }
    anim.onfinish=finish;
    anim.oncancel=function(){};
    setTimeout(finish,420);
  }
  collapseBtn.onclick=function(){
    const basis=STATE.collapseAnimation?!!STATE.collapsedTarget:root.classList.contains('collapsed');
    setCollapsed(!basis,true);
  };
  function clampFab(left,top){const w=vwbFab.offsetWidth||62,h=vwbFab.offsetHeight||36,pad=8;return{left:Math.max(pad,Math.min(innerWidth-w-pad,left)),top:Math.max(pad,Math.min(innerHeight-h-pad,top))};}
  function defaultFabPosition(){return clampFab(innerWidth-(vwbFab.offsetWidth||62)-16,innerHeight-(vwbFab.offsetHeight||36)-16);}
  function loadFabPosition(){try{const p=JSON.parse(localStorage.getItem('__vwb_fab_pos')||'null');if(p&&Number.isFinite(p.left)&&Number.isFinite(p.top))return clampFab(p.left,p.top);}catch(_){}return defaultFabPosition();}
  function placeFab(pos){pos=pos||loadFabPosition();pos=clampFab(pos.left,pos.top);vwbFab.style.left=pos.left+'px';vwbFab.style.top=pos.top+'px';vwbFab.style.right='';vwbFab.style.bottom='';return pos;}
  function saveFabPosition(){try{localStorage.setItem('__vwb_fab_pos',JSON.stringify({left:parseFloat(vwbFab.style.left)||0,top:parseFloat(vwbFab.style.top)||0}));}catch(_){}}
  function savePanelHidden(hidden){
    try{localStorage.setItem('__vwb_panel_hidden_v1',hidden?'1':'0');}catch(_){}
    try{sessionStorage.setItem('__vwb_panel_hidden_v1',hidden?'1':'0');}catch(_){}
  }
  function positionFabTooltip(){
    if(!vwbFabTooltip.classList.contains('show')||STATE.fabDragging)return;
    const r=vwbFab.getBoundingClientRect();
    const width=vwbFabTooltip.offsetWidth||152, height=vwbFabTooltip.offsetHeight||31;
    const left=Math.max(8,Math.min(innerWidth-width-8,r.left+r.width/2-width/2));
    let top=r.top-height-7; if(top<8)top=Math.min(innerHeight-height-8,r.bottom+7);
    vwbFabTooltip.style.left=Math.round(left)+'px';vwbFabTooltip.style.top=Math.round(top)+'px';
  }
  function showFabTooltip(){if(!STATE.hidden||STATE.fabDragging)return;vwbFabTooltip.classList.add('show');positionFabTooltip();}
  function hideFabTooltip(){vwbFabTooltip.classList.remove('show');}
  // Bootstrap de la visibilité sans animation : aucun panneau réapparu après reload.
  if(SAVED_PANEL_HIDDEN){root.style.display='none';vwbFab.style.display='flex';vwbFab.style.opacity='1';placeFab();}
  function hideVwbAnimated(){
    if(STATE.hidden)return;closeSearch(false);hideNotice(true);hideChildExplorer();hideCrumbMenu();hideSmartTooltip();hideHoverInfo();clearHover();hideGestureHint();/* Sélection conservée : masquer la barre n'interrompt ni l'inspection ni l'édition. */
    STATE.hidden=true;savePanelHidden(true);smoothZoomDetach();vwbFab.setAttribute('aria-label','Afficher Visual Web Builder');const pos=placeFab();vwbFab.style.display='flex';vwbFab.style.opacity='0';const rr=root.getBoundingClientRect(),fr=vwbFab.getBoundingClientRect();const dx=(fr.left+fr.width/2)-(rr.left+rr.width/2),dy=(fr.top+fr.height/2)-(rr.top+rr.height/2);
    if(STATE.hideAnimation){try{STATE.hideAnimation.cancel();}catch(_){}}
    const anim=root.animate([{transform:'translateX(-50%) translate(0px,0px) scale(1)',opacity:1},{transform:'translateX(-50%) translate('+dx+'px,'+dy+'px) scale(.055)',opacity:.08}],{duration:330,easing:'cubic-bezier(.2,.78,.2,1)',fill:'forwards'});STATE.hideAnimation=anim;
    anim.onfinish=function(){if(STATE.hideAnimation!==anim)return;STATE.hideAnimation=null;root.style.display='none';try{anim.cancel();}catch(_){}vwbFab.style.opacity='1';vwbFab.animate([{transform:'scale(.72)',opacity:.3},{transform:'scale(1)',opacity:1}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'});};
  }
  function showVwbAnimated(){
    if(!STATE.hidden)return;hideFabTooltip();const fr=vwbFab.getBoundingClientRect();root.style.display='block';root.style.visibility='hidden';const rr=root.getBoundingClientRect();root.style.visibility='';const dx=(fr.left+fr.width/2)-(rr.left+rr.width/2),dy=(fr.top+fr.height/2)-(rr.top+rr.height/2);STATE.hidden=false;savePanelHidden(false);vwbFab.style.display='none';smoothZoomReattach();
    if(STATE.hideAnimation){try{STATE.hideAnimation.cancel();}catch(_){}}
    const anim=root.animate([{transform:'translateX(-50%) translate('+dx+'px,'+dy+'px) scale(.055)',opacity:.08},{transform:'translateX(-50%) translate(0px,0px) scale(1)',opacity:1}],{duration:350,easing:'cubic-bezier(.16,.82,.24,1)',fill:'forwards'});STATE.hideAnimation=anim;
    anim.onfinish=function(){if(STATE.hideAnimation!==anim)return;STATE.hideAnimation=null;try{anim.cancel();}catch(_){}syncSelectionClasses();renderBreadcrumbs();renderFields();updateBox();};
  }
  root.querySelector('#__vwb_hide').onclick=function(){hideVwbAnimated();};
  let fabDrag=null;
  vwbFab.addEventListener('pointerenter',showFabTooltip);
  vwbFab.addEventListener('pointerleave',hideFabTooltip);
  vwbFab.addEventListener('focusin',showFabTooltip);
  vwbFab.addEventListener('focusout',hideFabTooltip);
  vwbFab.addEventListener('pointerdown',function(e){hideFabTooltip();e.preventDefault();e.stopPropagation();const r=vwbFab.getBoundingClientRect();fabDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};STATE.fabDragging=true;vwbFab.classList.add('dragging');try{vwbFab.setPointerCapture(e.pointerId);}catch(_){}});
  vwbFab.addEventListener('pointermove',function(e){if(!fabDrag||e.pointerId!==fabDrag.id)return;const dx=e.clientX-fabDrag.x,dy=e.clientY-fabDrag.y;if(Math.hypot(dx,dy)>3)fabDrag.moved=true;placeFab({left:fabDrag.left+dx,top:fabDrag.top+dy});});
  vwbFab.addEventListener('pointerup',function(e){if(!fabDrag||e.pointerId!==fabDrag.id)return;const moved=fabDrag.moved;fabDrag=null;STATE.fabDragging=false;vwbFab.classList.remove('dragging');saveFabPosition();try{vwbFab.releasePointerCapture(e.pointerId);}catch(_){}if(!moved)showVwbAnimated();});
  vwbFab.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();placeFab(defaultFabPosition());saveFabPosition();});
  addEventListener('resize',function(){if(vwbFab.style.display!=='none'){placeFab();positionFabTooltip();}});
  root.querySelector('#__vwb_pseudo').onchange = function(e){ STATE.pseudo=e.target.value; try{sessionStorage.setItem('__vwb_pseudo',STATE.pseudo);}catch(_){} STATE.preview={}; renderPreviewRule(); refreshFields(); };
  root.querySelector('#__vwb_media').onchange = function(e){ STATE.media=e.target.value; try{sessionStorage.setItem('__vwb_media',STATE.media);}catch(_){} STATE.preview={}; renderPreviewRule(); refreshFields(); };
  undoBtn.onclick=function(){performHistory('undo');};
  redoBtn.onclick=function(){performHistory('redo');};
  // Aperçus instantanés de l'historique au clic droit sur ↶ / ↷.
  let historyPopupBusy=false;
  let historyPopupKind=null,historyPopupAnchor=null,historyPopupStamp='',historyPopupGeneration=0,historyPopupUpdating=false;
  const historyCursor={x:-1,y:-1};
  function highlightHistoryRange(list,index){list.querySelectorAll('button').forEach(function(row,j){row.classList.toggle('vwb-range-preview',index>=0&&j<=index);});}
  function syncHistoryRangeUnderMouse(list){
    if(!historyPopup.classList.contains('open')||historyCursor.x<0)return;
    const bounds=list.getBoundingClientRect(),x=historyCursor.x,y=historyCursor.y;
    if(x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom){highlightHistoryRange(list,-1);return;}
    const hit=vwbUiMount.elementFromPoint(x,y)||document.elementFromPoint(x,y);const row=hit&&hit.closest&&hit.closest('#__vwb_history_popup .items button');
    const buttons=Array.from(list.querySelectorAll('button'));
    highlightHistoryRange(list,row?buttons.indexOf(row):-1);
  }
  function closeHistoryPopup(restoreTip){const oldAnchor=historyPopupAnchor;historyPopupGeneration++;historyPopupKind=null;historyPopupAnchor=null;historyPopupStamp='';historyPopup.classList.remove('open');historyPopup.replaceChildren();if(restoreTip&&oldAnchor)restoreActionTipIfHovered(oldAnchor);}
  async function jumpToHistory(kind,steps){
    if(historyPopupBusy||STATE.textEditing||!STATE.edit)return;
    historyPopupBusy=true;closeHistoryPopup();const view=captureVwbViewState();
    let completed=0,last=null;
    for(let index=0;index<steps;index++){
      const result=await postJson('/__vwb/'+kind,{});
      syncHistoryButtons(result);
      if(!result.ok){notice.textContent='⚠ '+(result.error||'Historique non disponible');break;}
      completed++;last=result;markSelfVersion(result);
    }
    historyPopupBusy=false;
    if(!completed)return;
    notice.textContent=(kind==='undo'?'↶ ':'↷ ')+completed+' modification'+(completed>1?'s':'')+' '+(kind==='undo'?'annulée'+(completed>1?'s':''):'rétablie'+(completed>1?'s':''));
    // Recharger en une seule fois : chaque action peut concerner un fichier différent.
    try{sessionStorage.setItem('__vwb_restore_view',JSON.stringify(view));}catch(_){}
    setTimeout(function(){reloadVwbPage();},100);
  }
  async function refreshHistoryPopup(force){
    if(!historyPopupKind||!historyPopupAnchor?.isConnected||historyPopupUpdating)return;
    historyPopupUpdating=true;
    const generation=historyPopupGeneration;
    try{
      const result=historyPopupKind==='nav-back'||historyPopupKind==='nav-forward'?{items:navHistoryItems(historyPopupKind==='nav-back'?-1:1).map(function(it,i){return{index:Number(it.value),active:true,label:it.label,file:normalizedNavEntry(NAV.items[Number(it.value)]).url,line:0,at:NAV.items[Number(it.value)]?.at||Date.now()};})}:await getJson('/__vwb/history');
      if(generation!==historyPopupGeneration||!historyPopupKind||!historyPopupAnchor?.isConnected)return;
      const kind=historyPopupKind;
      const stamp=JSON.stringify({kind:kind,items:(result.items||[]).map(function(i){return [i.index,i.active,i.label,i.file,i.line,i.at];})});
      if(!force&&historyPopupStamp===stamp)return;
      historyPopupStamp=stamp;
      const previousScroll=historyPopup.querySelector('.items')?.scrollTop||0;
      historyPopup.replaceChildren();
      const heading=document.createElement('div');heading.className='head';
      heading.textContent=kind==='undo'?'↶ Annuler des modifications':kind==='redo'?'↷ Rétablir des modifications':kind==='nav-back'?'← Pages précédentes':'→ Pages suivantes';
      const hint=document.createElement('small');hint.textContent='Liste actualisée en direct';heading.appendChild(hint);
      historyPopup.appendChild(heading);
      const list=document.createElement('div');list.className='items';historyPopup.appendChild(list);
      let items=(result.items||[]).filter(function(item){return kind==='undo'?item.active:kind==='redo'?!item.active:true;});
      if(kind==='redo')items.reverse();
      items=items.slice(0,30);
      if(!items.length){const empty=document.createElement('div');empty.className='empty';empty.textContent=kind==='undo'?'Aucune modification à annuler':kind==='redo'?'Aucune modification à rétablir':'Aucune page dans cet historique';list.appendChild(empty);}
      else items.forEach(function(item,i){
        const row=document.createElement('button');row.type='button';row.setAttribute('role','menuitem');
        const count=document.createElement('span');count.className='index';count.textContent=String(i+1);
        const body=document.createElement('span');body.className='body';
        const title=document.createElement('span');title.className='name';title.textContent=item.label||'Modification';
        const meta=document.createElement('span');meta.className='meta';meta.textContent=(item.file||'fichier')+(item.line?':'+item.line:'')+' · '+historyRelativeTime(item.at);
        body.append(title,meta);row.append(count,body);
        row.dataset.rangeIndex=String(i);
        row.addEventListener('pointerenter',function(event){historyCursor.x=event.clientX;historyCursor.y=event.clientY;highlightHistoryRange(list,i);});
        row.onclick=function(){if(kind==='nav-back'||kind==='nav-forward'){closeHistoryPopup();goNavTo(item.index);}else jumpToHistory(kind,i+1);};list.appendChild(row);
      });
      list.addEventListener('pointermove',function(event){historyCursor.x=event.clientX;historyCursor.y=event.clientY;syncHistoryRangeUnderMouse(list);});
      list.addEventListener('scroll',function(){requestAnimationFrame(function(){syncHistoryRangeUnderMouse(list);});},{passive:true});
      list.addEventListener('pointerleave',function(){historyCursor.x=-1;historyCursor.y=-1;highlightHistoryRange(list,-1);});
      const foot=document.createElement('div');foot.className='foot';foot.textContent=(kind.startsWith('nav-')?'Historique de navigation':'Historique de la session VWB')+' · '+items.length+' étape(s) disponible(s)';historyPopup.appendChild(foot);
      list.scrollTop=previousScroll;
      requestAnimationFrame(function(){syncHistoryRangeUnderMouse(list);});
      // Garder la place du menu stable pendant les Undo/Redo et repositionner si besoin.
      const r=historyPopup.getBoundingClientRect(),a=historyPopupAnchor.getBoundingClientRect();
      historyPopup.style.left=Math.round(Math.max(8,Math.min(innerWidth-r.width-8,a.right-r.width)))+'px';
      historyPopup.style.top=Math.round(a.top-r.height-8>=8?a.top-r.height-8:Math.min(innerHeight-r.height-8,a.bottom+8))+'px';
    }catch(_){/* Conserver la dernière liste si le serveur local répond lentement. */}
    finally{historyPopupUpdating=false;}
  }
  function showHistoryPopup(kind,anchor){
    // Un clic droit transfère l'attention à la fenêtre d'historique : aucun
    // tooltip de la barre ne doit rester visible derrière cette fenêtre.
    hideActionTooltip();
    closeHistoryPopup(false);
    historyPopupKind=kind;historyPopupAnchor=anchor;
    vwbUiMount.appendChild(historyPopup);
    historyPopup.classList.add('open');
    historyPopup.style.left='8px';historyPopup.style.top='8px';
    void refreshHistoryPopup(true);
  }
  // Actualisation réelle, y compris lorsque Undo/Redo est déclenché par la barre
  // ou le clavier pendant que le menu reste ouvert.
  setInterval(function(){if(historyPopup.classList.contains('open'))void refreshHistoryPopup(false);},650);
  [undoBtn,redoBtn,navBack,navForward].forEach(function(button){button.addEventListener('contextmenu',function(event){
    event.preventDefault();event.stopImmediatePropagation();
    const kind=button===undoBtn?'undo':button===redoBtn?'redo':button===navBack?'nav-back':'nav-forward';
    if(historyPopup.classList.contains('open')&&historyPopupKind===kind&&historyPopupAnchor===button){hideActionTooltip();closeHistoryPopup(true);return;}
    showHistoryPopup(kind,button);
  });});
  document.addEventListener('pointerdown',function(event){if(historyPopup.classList.contains('open')&&!vwbEventInside(event,historyPopup)&&!vwbEventInside(event,undoBtn)&&!vwbEventInside(event,redoBtn)&&!vwbEventInside(event,navBack)&&!vwbEventInside(event,navForward))closeHistoryPopup(false);},true);
  document.addEventListener('keydown',function(event){if(event.key==='Escape'&&historyPopup.classList.contains('open'))closeHistoryPopup(true);},true);

  // L'infobulle native title est volontairement remplacée pour tous les boutons
  // de la barre de contrôle. Observer également leurs changements dynamiques.
  let actionTipTimer=0,actionTipTarget=null,actionTipGeneration=0,versionGlowFrame=0,versionGlowStart=0;
  const versionBadge=root.querySelector('#__vwb_brand_version');
  // DEV.4 — une couleur nouvelle à chaque entrée, blanc au départ.
  const brandName=root.querySelector('#__vwb_brand_name');
  let previousBrandHue=-1;
  if(brandName){
    brandName.addEventListener('mouseenter',function(){
      let hue=Math.floor(Math.random()*360);
      if(previousBrandHue>=0&&Math.abs(hue-previousBrandHue)<40)hue=(hue+80)%360;
      previousBrandHue=hue;
      brandName.style.setProperty('color','hsl('+hue+' 92% 72%)','important');
    });
    brandName.addEventListener('mouseleave',function(){brandName.style.removeProperty('color');});
  }
  function setVersionGlow(fraction){
    if(!versionBadge)return;
    const n=Math.max(0,Math.min(1,fraction));
    versionBadge.style.setProperty('--vwb-glow-ring',(n*.5).toFixed(3));
    versionBadge.style.setProperty('--vwb-glow-main',(n*.68).toFixed(3));
    versionBadge.style.setProperty('--vwb-glow-halo',(n*.34).toFixed(3));
    versionBadge.classList.toggle('vwb-version-glowing',n>0);
  }
  function clearVersionGlow(){
    if(versionGlowFrame){cancelAnimationFrame(versionGlowFrame);versionGlowFrame=0;}
    versionGlowStart=0;
    // Fondu de 190 ms au départ du survol et dès l'apparition du secret.
    setVersionGlow(0);
  }
  function beginVersionGlow(target){
    clearVersionGlow();
    versionGlowStart=performance.now();
    function tick(now){
      versionGlowFrame=0;
      if(actionTipTarget!==target||!target.isConnected||!target.matches(':hover')||actionTipBlocked(target)){
        clearVersionGlow();return;
      }
      const elapsed=now-versionGlowStart;
      // Pas de lueur avant 4 s, croissance continue de 4 à 8 s.
      if(elapsed>=4000)setVersionGlow(Math.min(1,(elapsed-4000)/4000));
      if(elapsed<8000)versionGlowFrame=requestAnimationFrame(tick);
    }
    versionGlowFrame=requestAnimationFrame(tick);
  }
  // Un dock peut changer de bouton visible sous le pointeur après un clic.
  // Le tooltip doit rester à SES coordonnées d'avant transformation, sans
  // perdre show, retrigger une animation ou être repositionné par ResizeObserver.
  let dockToggleTipPin=null;
  function clearDockToggleTooltipPin(){dockToggleTipPin=null;actionTooltip.classList.remove('__vwb_dock_pinned');}
  function dockToggleTooltipPinned(dock){return !!(dockToggleTipPin&&dockToggleTipPin.dock===dock);}
  function prepareDockToggleTooltip(oldButton){
    if(!oldButton)return null;
    // Le clic clavier ou très rapide doit partir de la géométrie d'origine.
    if(actionTipTarget!==oldButton){activateActionTooltip(oldButton,0);}
    else if(!actionTooltip.style.left||!actionTooltip.style.top)positionActionTooltip(oldButton);
    const r=oldButton.getBoundingClientRect();
    return {left:actionTooltip.style.left,top:actionTooltip.style.top,x:r.left+r.width/2,y:r.top+r.height/2};
  }
  function pinDockToggleTooltip(dock,newButton,position){
    if(!newButton||!position)return;
    if(actionTipTimer){clearTimeout(actionTipTimer);actionTipTimer=0;}
    // Ne pas appeler hideActionTooltip/actionTipAppear : le tooltip déjà visible
    // doit simplement changer de libellé, sans flash d'opacité.
    actionTipTarget=newButton;
    actionTooltip.textContent=dockTipLabel(newButton);
    // Calculer sur le NOUVEAU texte (sa largeur peut changer) à partir d'une
    // ancre fixe partagée entre les états. Sinon la position de l'ancien
    // tooltip reste erronée jusqu'à quitter/réentrer sur le bouton.
    positionActionTooltip(newButton,true);
    actionTooltip.classList.add('show','__vwb_dock_pinned');
    const dr=dock.getBoundingClientRect();
    dockToggleTipPin={dock:dock,target:newButton,x:position.x,y:position.y,
      dockTop:dr.top,edgeX:dock===zoomDock?dr.right:dr.left};
  }
  function releaseDockToggleTipForMovement(dock,target,x,y){
    const pin=dockToggleTipPin;
    if(!pin||pin.dock!==dock)return true;
    if(target===pin.target)return false;
    if(Math.hypot(x-pin.x,y-pin.y)<3)return false;
    clearDockToggleTooltipPin();
    return true;
  }
  function hideActionTooltip(){if(actionTipTimer){clearTimeout(actionTipTimer);actionTipTimer=0;}clearVersionGlow();clearDockToggleTooltipPin();actionTipGeneration++;actionTipTarget=null;actionTooltip.classList.remove('show');}
  function actionTipBlocked(target){return historyPopup.classList.contains('open')||!!(target===searchToggle&&STATE.searchOpen)||!!(target===domSearchButton&&domSearchPanel.classList.contains('open'));}
  function restoreActionTipIfHovered(target){
    if(!target||!target.isConnected||!target.matches(':hover')||actionTipBlocked(target))return;
    hideActionTooltip();actionTipTarget=target;
    actionTipTimer=setTimeout(function(){
      if(actionTipTarget!==target||!target.matches(':hover')||actionTipBlocked(target))return;
      const tip=actionTipText(target);if(!tip)return;
      actionTooltip.textContent=tip;vwbUiMount.appendChild(actionTooltip);positionActionTooltip(target);actionTipAppear();
    },90);
  }
  function actionTipAppear(){
    const generation=++actionTipGeneration;
    actionTooltip.classList.remove('show');
    // Séparer explicitement l'état initial du rendu animé ; sans cette étape,
    // certains navigateurs regroupaient les deux et rendaient l'entrée instantanée.
    void actionTooltip.offsetHeight;
    requestAnimationFrame(function(){if(actionTipGeneration===generation)actionTooltip.classList.add('show');});
  }
  function maxPanelDrawerHeight(){return Math.round(maxSharedDrawerHeight());}
  function resizeTipText(){
    if(STATE.menuResizing&&resizeReleaseArmed)return resizeWasCollapsed?'✓ Relâche pour déployer VWB':'✓ Relâche pour réduire VWB';
    if(STATE.menuResizing&&resizeGesture>0)return (resizeWasCollapsed?'Tire vers le haut pour déployer':'Tire vers le bas pour réduire')+' · '+Math.round(resizeGesture)+'/40 px';
    if(root.classList.contains('collapsed'))return 'Glisser vers le haut pour déployer VWB';
    return 'Hauteur VWB : '+Math.round(sharedDrawerHeight)+' px / '+maxPanelDrawerHeight()+' px maximum';
  }
  function actionTipText(target){
    if(target===resizeHandle)return resizeTipText();
    // La barre URL et la barre zoom utilisent la même source de texte dynamique,
    // mais une seule infobulle et une seule animation avec le panneau VWB.
    if(urlDock.contains(target)||zoomDock.contains(target))return dockTipLabel(target);
    return target.getAttribute('data-vwb-action-tip');
  }
  function syncActionTitle(button){
    if(!button||button.nodeType!==1||!button.matches('#__vwb_top button[title],#__vwb_resize_handle[title]'))return;
    const title=button.getAttribute('title');if(!title)return;
    const previous=button.getAttribute('data-vwb-action-tip');
    if(previous!==title){
      button.setAttribute('data-vwb-action-tip',title);
      if(actionTipTarget===button&&actionTooltip.classList.contains('show')){
        actionTooltip.textContent=title;
        scheduleActionTipPosition();
      }
    }
    button.removeAttribute('title');
  }
  const actionTipScope=root;
  actionTipScope.querySelectorAll('[title]').forEach(syncActionTitle);
  const actionTitleObserver=new MutationObserver(function(records){records.forEach(function(rec){if(rec.type==='attributes'&&rec.attributeName==='title')syncActionTitle(rec.target);});});
  actionTitleObserver.observe(actionTipScope,{subtree:true,attributes:true,attributeFilter:['title']});
  // Gestionnaire commun : les barres URL / zoom utilisent EXACTEMENT
  // la même bulle et le même cycle d'animation que le panneau principal.
  // Le délai spécifique de 8 s du badge reste indépendant, et les boutons
  // des docks n'acquièrent pas de délai supplémentaire au hover.
  function activateActionTooltip(target,delay){
    // Pointer capture may dispatch synthetic over/out events to controls under
    // the moving grip. They must not replace its already visible tooltip.
    if(STATE.menuResizing&&target!==resizeHandle)return;
    if(!target||!target.isConnected||target===actionTipTarget||actionTipBlocked(target))return;
    hideActionTooltip();actionTipTarget=target;
    const isVersion=target.id==='__vwb_brand_version';
    if(isVersion)beginVersionGlow(target);
    const reveal=function(){
      if(actionTipTarget!==target||!target.isConnected||actionTipBlocked(target))return;
      const tip=actionTipText(target);if(!tip)return;
      if(isVersion){
        if(!target.matches(':hover'))return;
        clearVersionGlow();
      }
      actionTooltip.textContent=tip;
      vwbUiMount.appendChild(actionTooltip);
      positionActionTooltip(target);
      if(!actionTooltip.classList.contains('show'))actionTipAppear();
    };
    const actualDelay=isVersion?8000:Math.max(0,delay||0);
    if(actualDelay)actionTipTimer=setTimeout(reveal,actualDelay);
    else reveal();
  }
  actionTipScope.addEventListener('pointerover',function(event){
    const target=event.target.closest&&event.target.closest('[data-vwb-action-tip]');
    if(target)activateActionTooltip(target,65);
  });
  // pointerenter direct : protège le badge des différences d'ordre d'événements
  // entre Chromium normal et les Webviews VS Code.
  versionBadge?.addEventListener('pointerenter',function(){
    if(actionTipTarget!==versionBadge){
      // Le tooltip classique reste piloté par le handler délégué.
      return;
    }
    if(!versionGlowFrame && !versionGlowStart)beginVersionGlow(versionBadge);
  });
  versionBadge?.addEventListener('pointerleave',clearVersionGlow);
  // DEV.5 — Une seule géométrie mesurée APRÈS le changement de texte.
  // offsetWidth/Height mesurent la vraie taille, sans être faussés par
  // scale(.98)/translateY(5px) de l'animation du tooltip.
  let actionTipPositionFrame=0;
  function positionActionTooltip(target,forcePinnedDockReposition){
    if(!target||!target.isConnected||!actionTooltip.isConnected)return;
    if(!forcePinnedDockReposition&&dockToggleTipPin&&dockToggleTipPin.target===target)return;
    const r=target.getBoundingClientRect();
    const w=actionTooltip.offsetWidth||actionTooltip.getBoundingClientRect().width;
    const h=actionTooltip.offsetHeight||actionTooltip.getBoundingClientRect().height;
    // Espacement / ancrage EXACTS du profil historique V0.8.44/V0.8.48 :
    // les boutons du bandeau utilisent le haut commun de la barre, écart 7 px.
    // Aucun algorithme de collision avec les autres barres / infobulles.
    const gap=7,pad=8;
    // DEV.3 : largeur réellement disponible, y compris avec scrollbar,
    // zoom visuel et fenêtre VS Code étroite. Les deux docks obéissent
    // aux MÊMES limites de viewport après mesure de la bulle.
    const vv=window.visualViewport;
    const viewLeft=vv?vv.offsetLeft:0;
    const viewTop=vv?vv.offsetTop:0;
    const viewRight=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth,
      vv?vv.offsetLeft+vv.width:innerWidth);
    const viewBottom=Math.min(innerHeight,document.documentElement.clientHeight||innerHeight,
      vv?vv.offsetTop+vv.height:innerHeight);
    const clamp=function(value,minimum,maximum){return Math.max(minimum,Math.min(Math.max(minimum,maximum),value));};
    const toolbar=target.closest&&target.closest('#__vwb_top');
    // Espacement de DEV.9 inchangé pour le panneau ; les docks conservent leur
    // ancrage indépendant à chaque bouton (pas au haut du panneau VWB).
    let base=(toolbar&&target!==resizeHandle)?toolbar.getBoundingClientRect():r;
    // Zoom est ancré à droite, URL à gauche : les centres des boutons
    // changent pendant le repli, pas le bord de leur dock. Le même axe
    // sert au hover normal ET au tooltip conservé pendant le clic.
    const isDockToggle=target.matches('button[data-zoom="compact"],button[data-zoom="expand"],button[data-url="compact"],button[data-url="expand"]');
    const toggleDock=isDockToggle?target.closest('#__vwb_zoom_dock,#__vwb_url_dock'):null;
    const dr=toggleDock?toggleDock.getBoundingClientRect():null;
    // DEV.45 : conserver une référence VERTICALE commune pendant le toggle,
    // mais à la hauteur réelle des boutons (environ 6px sous le bord du dock).
    // DEV.44 utilisait dr.top, éloignant le tooltip de 6px de trop.
    if(dr)base={top:dr.top+6,bottom:dr.bottom-6};
    const anchorX=dr?(toggleDock===zoomDock?dr.right-23:dr.left+21):(r.left+r.width/2);
    const left=clamp(anchorX-w/2,viewLeft+pad,viewRight-w-pad);
    const above=base.top-h-gap;
    const proposed=above>=viewTop+pad?above:base.bottom+gap;
    const top=clamp(proposed,viewTop+pad,viewBottom-h-pad);
    const leftPx=Math.round(left)+'px',topPx=Math.round(top)+'px';
    if(actionTooltip.style.left!==leftPx)actionTooltip.style.left=leftPx;
    if(actionTooltip.style.top!==topPx)actionTooltip.style.top=topPx;
  }
  function scheduleActionTipPosition(){
    if(actionTipPositionFrame)return;
    actionTipPositionFrame=requestAnimationFrame(function(){
      actionTipPositionFrame=0;
      if(actionTipTarget&&actionTipTarget.isConnected&&actionTooltip.classList.contains('show'))
        positionActionTooltip(actionTipTarget);
    });
  }
  // La zone visible peut bouger sans déclencher window.resize (zoom système).
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',scheduleActionTipPosition,{passive:true});
    window.visualViewport.addEventListener('scroll',scheduleActionTipPosition,{passive:true});
  }
  // Quand l'infobulle passe de 1 à 2 lignes, et pendant les animations
  // de réduction/déploiement, son point d'ancrage suit le vrai layout.
  try{
    const actionTipGeometryObserver=new ResizeObserver(scheduleActionTipPosition);
    actionTipGeometryObserver.observe(actionTooltip);
    actionTipGeometryObserver.observe(root);
    actionTipGeometryObserver.observe(root.querySelector('#__vwb_top'));
  }catch(_){}
  function placeResizeTooltip(){
    if(!STATE.menuResizing)return;
    actionTooltip.classList.toggle('vwb-gesture-ready',resizeReleaseArmed);
    if(actionTipTimer){clearTimeout(actionTipTimer);actionTipTimer=0;}
    actionTipTarget=resizeHandle;
    const nextText=resizeTipText();
    if(actionTooltip.textContent!==nextText)actionTooltip.textContent=nextText;
    if(!actionTooltip.isConnected)vwbUiMount.appendChild(actionTooltip);
    // Calculer la position à partir de la taille finale du texte avant le fade.
    positionActionTooltip(resizeHandle);
    if(!actionTooltip.classList.contains('show'))actionTipAppear();
  }
  actionTipScope.addEventListener('pointerout',function(event){
    // Le pointer capture lors du drag peut générer un pointerout artificiel.
    if(STATE.menuResizing&&actionTipTarget===resizeHandle)return;
    if(actionTipTarget&&(event.target===actionTipTarget||actionTipTarget.contains(event.target))&&!actionTipTarget.contains(event.relatedTarget))hideActionTooltip();
  });
  actionTipScope.addEventListener('focusin',function(event){const b=event.target.closest&&event.target.closest('[data-vwb-action-tip]');if(b&&b.id!=='__vwb_brand_version'&&!actionTipBlocked(b)){if(actionTipTarget===b&&actionTooltip.classList.contains('show'))return;hideActionTooltip();actionTipTarget=b;actionTooltip.textContent=actionTipText(b);vwbUiMount.appendChild(actionTooltip);positionActionTooltip(b);actionTipAppear();}});
  actionTipScope.addEventListener('focusout',function(e){
    if(STATE.menuResizing&&actionTipTarget===resizeHandle)return;
    if(actionTipTarget&&actionTipTarget.matches(':hover'))return;hideActionTooltip();
  });
  actionTipScope.addEventListener('pointerdown',function(e){
    // Un clic sur un contrôle n'interrompt pas son infobulle tant que
    // le pointeur reste dessus. Le pointerout gère sa fermeture.
    if(e.target.closest&&e.target.closest('#__vwb_top button'))return;
  },true);
  document.addEventListener('scroll',function(e){if(STATE.menuResizing&&actionTipTarget===resizeHandle)return;if(dockToggleTooltipPinned(zoomDock))return;if(e.target&&root.contains(e.target)&&e.target!==document)return;hideActionTooltip();},true);
  // Ne pas faire clignoter la bulle lorsqu'un redimensionnement de la fenêtre
  // survient en même temps qu'un geste déjà capturé sur la poignée VWB.
  window.addEventListener('resize',function(){
    if(STATE.menuResizing&&actionTipTarget===resizeHandle)positionActionTooltip(resizeHandle);
    else hideActionTooltip();
  },{passive:true});
  window.addEventListener('resize',function(){
    // Responsive : la hauteur des barres masquées peut changer (notamment le footer).
    if(STATE.menuResizing)return;
    measureHiddenChrome();
    syncSharedDrawerHeight();
  },{passive:true});
  searchToggle.onclick=function(e){e.preventDefault();e.stopPropagation();const wasOpen=STATE.searchOpen;hideActionTooltip();toggleSearch();if(wasOpen&&!STATE.searchOpen)restoreActionTipIfHovered(searchToggle);};
  searchClear.onclick=function(e){e.preventDefault();e.stopPropagation();searchInput.value='';try{sessionStorage.setItem('__vwb_search_query','');}catch(_){}searchControl.classList.remove('has-query');STATE.searchActiveIndex=0;STATE.searchCategories.clear();STATE.searchExcludedCategories.clear();saveSearchCategoryFilters();updateSearchGhost();renderSearch();searchInput.focus();};
  searchInput.addEventListener('focus',function(){if(!STATE.searchOpen)openSearch({select:false});});
  searchInput.addEventListener('input',function(){try{sessionStorage.setItem('__vwb_search_query',searchInput.value);}catch(_){}if(!STATE.searchOpen)openSearch({select:false});searchControl.classList.toggle('has-query',!!searchInput.value.trim());STATE.searchActiveIndex=0;updateSearchGhost();scheduleSearchRender();});
  searchInput.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSearch(false);return;}
    if(e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();moveSearchSelection(1);return;}
    if(e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();moveSearchSelection(-1);return;}
    if(e.key==='Enter'){e.preventDefault();e.stopPropagation();activateSearchMatch(STATE.searchActiveIndex);return;}
  });
  root.querySelector('#__vwb_reveal').onclick=async function(){
    const result=await postJson('/__vwb/reveal-source',{nodeId:STATE.nodeId||''});
    if(!result.ok)notice.textContent='⚠ '+(result.error||'Code source introuvable');
    else notice.textContent='Source · '+(result.file||'HTML')+':'+(result.line||1)+(result.location==='selection'?' · élément sélectionné':'');
  };

  textbar.addEventListener('mousedown',function(e){e.preventDefault();});
  const textDrag=textbar.querySelector('#__vwb_text_drag');
  let textDragState=null;
  function clampTextbarPosition(left,top){
    const w=textbar.offsetWidth||360,h=textbar.offsetHeight||36;
    return {left:Math.max(6,Math.min(innerWidth-w-6,left)),top:Math.max(6,Math.min(innerHeight-h-6,top))};
  }
  function saveTextbarPosition(){
    try{localStorage.setItem('__vwb_textbar_pos',JSON.stringify({left:parseFloat(textbar.style.left)||0,top:parseFloat(textbar.style.top)||0}));}catch(_){}
  }
  function loadTextbarPosition(){
    try{const p=JSON.parse(localStorage.getItem('__vwb_textbar_pos')||'null');if(p&&Number.isFinite(p.left)&&Number.isFinite(p.top))return clampTextbarPosition(p.left,p.top);}catch(_){}return null;
  }
  // DEV.6 hotfix : la barre flottante doit recevoir les événements elle-même,
  // puis garder le drag même si le pointeur quitte la petite poignée.
  function finishTextbarDrag(e){
    if(!textDragState)return;
    if(e&&e.pointerId!==undefined&&e.pointerId!==textDragState.pointerId)return;
    const id=textDragState.pointerId;
    textDragState=null;STATE.textbarDragging=false;textbar.classList.remove('dragging');
    saveTextbarPosition();
    try{if(textDrag.hasPointerCapture(id))textDrag.releasePointerCapture(id);}catch(_){}
  }
  textDrag.addEventListener('pointerdown',function(e){
    if(!STATE.textEditing||e.button!==0||textDragState)return;
    e.preventDefault();e.stopPropagation();
    const r=textbar.getBoundingClientRect();
    textDragState={pointerId:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
    STATE.textbarDragging=true;STATE.textbarManual=true;
    textbar.classList.add('dragging');
    try{textDrag.setPointerCapture(e.pointerId);}catch(_){}
  });
  function moveTextbarDrag(e){
    if(!textDragState||!STATE.textbarDragging||e.pointerId!==textDragState.pointerId)return;
    if(e.pointerType==='mouse'&&e.buttons===0){finishTextbarDrag(e);return;}
    e.preventDefault();
    const p=clampTextbarPosition(textDragState.left+(e.clientX-textDragState.x),textDragState.top+(e.clientY-textDragState.y));
    textbar.style.left=p.left+'px';textbar.style.top=p.top+'px';
  }
  document.addEventListener('pointermove',moveTextbarDrag,true);
  window.addEventListener('pointerup',finishTextbarDrag,true);
  window.addEventListener('pointercancel',finishTextbarDrag,true);
  window.addEventListener('blur',function(){finishTextbarDrag();});
  textDrag.addEventListener('dblclick',function(e){
    e.preventDefault();e.stopPropagation();finishTextbarDrag();
    STATE.textbarManual=false;
    try{localStorage.removeItem('__vwb_textbar_pos');}catch(_){}
    updateTextbar(true);
  });
  textbar.querySelectorAll('[data-cmd]').forEach(function(btn){btn.setAttribute('aria-pressed','false');btn.addEventListener('pointerdown',function(e){if(STATE.textEditing)e.preventDefault();});btn.onclick=function(){formatText(btn.dataset.cmd);};});
  textbar.querySelector('#__vwb_text_save').onclick=saveTextEdit;
  textbar.querySelector('#__vwb_text_cancel').onclick=cancelTextEdit;

  function hideGestureHint(){gestureHint.style.display='none';gestureHint.querySelector('.keys').textContent='';gestureHint.querySelector('.detail').textContent='';}
  function placeGestureHint(x,y){const pad=12;gestureHint.style.display='flex';const r=gestureHint.getBoundingClientRect();let left=Math.min(innerWidth-r.width-8,Math.max(8,x+pad));let top=Math.min(innerHeight-r.height-8,Math.max(8,y+pad));gestureHint.style.left=left+'px';gestureHint.style.top=top+'px';}
  function showGestureHint(keys,detail,x,y){gestureHint.querySelector('.keys').textContent=keys;gestureHint.querySelector('.detail').textContent=detail;placeGestureHint(Number.isFinite(x)?x:STATE.gestureX,Number.isFinite(y)?y:STATE.gestureY);}
  function cornerName(c){return ({tl:'coin haut gauche',tr:'coin haut droit',bl:'coin bas gauche',br:'coin bas droit',t:'bord haut',b:'bord bas',l:'bord gauche',r:'bord droit'})[c]||'contour';}
  function clearGestureClasses(){
    document.querySelectorAll('.__vwb_move_ready,.__vwb_move_dragging,.__vwb_resize_target').forEach(function(el){el.classList.remove('__vwb_move_ready','__vwb_move_dragging','__vwb_resize_target');});
    box.classList.remove('__vwb_resize_ready');
    // Ne jamais effacer l'éclairage verrouillé d'une poignée active pendant
    // qu'un autre rafraîchissement de survol relance syncGestureAffordance().
    if(!STATE.resizing)box.querySelectorAll('.h,.edge').forEach(function(h){h.classList.remove('__vwb_handle_hot');});
  }
  function gestureRootBlocked(){return !!(STATE.selected&&/^(HTML|BODY)$/i.test(STATE.selected.tagName||''));}
  function syncGestureAffordance(){
    document.documentElement.classList.toggle('__vwb_alt_move',!!(STATE.altHeld||STATE.dragging)&&!STATE.resizing);
    document.documentElement.classList.toggle('__vwb_alt_dragging',!!STATE.dragging);
    document.documentElement.classList.remove('__vwb_alt_grab');
    clearGestureClasses();
    const targets=selectionTargets();
    const one=targets.length===1;
    box.classList.toggle('__vwb_resize_interactive',!!(canMutate()&&!STATE.textEditing&&STATE.selected&&document.contains(STATE.selected)&&one&&!gestureRootBlocked()));
    if(!canInspect()||STATE.textEditing){hideGestureHint();return;}
    // Shift doit identifier l'élément survolé même sans sélection préalable.
    if(STATE.shiftHeld&&!STATE.altHeld&&!STATE.dragging&&!STATE.resizing){
      hideHoverInfo();
      const hovered=pageTargetAt(STATE.gestureX,STATE.gestureY);
      if(hovered&&!isBuilder(hovered)){
        const label=labelFor(hovered);
        const node=hovered.getAttribute('data-vwb-node')||'';
        const identifier=hovered.id?' · ID #'+hovered.id:(node?' · HTML '+node:' · JS dynamique');
        const chosen=selectionTargets().includes(hovered);
        showGestureHint('⇧',(chosen?'Cliquer pour retirer de la sélection : ':'Cliquer pour ajouter à la sélection : ')+label+identifier,STATE.gestureX,STATE.gestureY);
      }else hideGestureHint();
      return;
    }
    if(!STATE.selected||!document.contains(STATE.selected)){hideGestureHint();return;}
    if(STATE.dragging){
      targets.forEach(function(el){el.classList.add('__vwb_move_dragging');});
      return;
    }
    if(STATE.resizing){box.classList.add('__vwb_resize_ready');STATE.selected.classList.add('__vwb_resize_target');return;}
    const target=pageTargetAt(STATE.gestureX,STATE.gestureY);
    const exactSelected=!!(target&&targets.includes(target));
    const hoveredMember=!!(target&&targets.some(function(el){return el===target||el.contains(target);}));
    STATE.hoveredSelected=hoveredMember;
    if(STATE.altHeld){
      hideHoverInfo();
      if(hoveredMember&&canMutate()&&!gestureRootBlocked()){
        targets.filter(function(el){return el===target||el.contains(target);}).forEach(function(el){el.classList.add('__vwb_move_ready');});
        document.documentElement.classList.add('__vwb_alt_grab');
        showGestureHint(IS_MAC?'⌥':'Alt',one?'Glisser pour déplacer '+labelFor(STATE.selected):'Glisser pour déplacer '+targets.length+' éléments',STATE.gestureX,STATE.gestureY);
      }else if(hoveredMember&&gestureRootBlocked()){
        showGestureHint(IS_MAC?'⌥':'Alt','Le canevas racine ne peut pas être déplacé',STATE.gestureX,STATE.gestureY);
      }else hideGestureHint();
      return;
    }
    hideGestureHint();
    if(target&&!isBuilder(target))scheduleHoverInfo(target,STATE.gestureX,STATE.gestureY);
  }

  document.addEventListener('keydown', function(e){
    // Les menus ouverts gèrent leurs propres touches ; aucune sélection ou
    // édition globale ne doit interférer avec leur navigation au clavier.
    if(pageMenu.classList.contains('open')||domSearchPanel.classList.contains('open'))return;
    if(root.classList.contains('__vwb_narrow'))return; // Protection : aucun raccourci d'édition actif en aperçu étroit.
    const wasAlt=STATE.altHeld,wasShift=STATE.shiftHeld;STATE.altHeld=!!e.altKey;STATE.shiftHeld=!!e.shiftKey;if(wasAlt!==STATE.altHeld||wasShift!==STATE.shiftHeld)syncGestureAffordance();
    // Éviter que Alt seul détourne le focus vers un menu système lorsque possible.
    if(e.key==='Alt'&&canInspect()&&vwbKeyboardPageSurface(e))e.preventDefault();
    const inForm=vwbKeyboardTextTarget(e);
    const pageShortcut=vwbKeyboardPageSurface(e);
    if(STATE.textEditing){
      if(e.key==='Escape'){e.preventDefault();cancelTextEdit();return;}
      if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();saveTextEdit();return;}
      if(e.key==='Tab'){
        e.preventDefault();e.stopPropagation();
        if(!e.shiftKey){insertTextIndent();notice.textContent='Édition texte · Tab = 4 espaces · '+(IS_MAC?'⌘Entrée':'Ctrl+Entrée')+' pour enregistrer';}
        return;
      }
      return;
    }
    if(externalNavDialog.classList.contains('open')){
      if(e.key==='Escape'){e.preventDefault();closeExternalNavDialog();return;}
      return;
    }
    if(confirmDialog.classList.contains('open')){
      if(e.key==='Escape'){e.preventDefault();resolveDeleteConfirm(false);return;}
      if(e.key==='Enter'){e.preventDefault();resolveDeleteConfirm(true);return;}
      return;
    }
    const targetInBuilder=isBuilder(e.target)||confirmDialog.contains(e.target);
    const altB=e.altKey&&!e.ctrlKey&&!e.metaKey&&((e.code||'')==='KeyB'||e.key.toLowerCase()==='b');
    const navBackKey=(e.altKey&&e.key==='ArrowLeft')||(IS_MAC&&e.metaKey&&!e.shiftKey&&e.code==='BracketLeft');
    const navForwardKey=(e.altKey&&e.key==='ArrowRight')||(IS_MAC&&e.metaKey&&!e.shiftKey&&e.code==='BracketRight');
    if(pageShortcut&&!targetInBuilder&&navBackKey){e.preventDefault();goNav(-1);return;}
    if(pageShortcut&&!targetInBuilder&&navForwardKey){e.preventDefault();goNav(1);return;}
    if(altB&&!inForm&&!vwbKeyboardModalOpen()){e.preventDefault();if(STATE.hidden)showVwbAnimated();else hideVwbAnimated();return;}
    if(!STATE.edit)return;
    const deleteKey=e.key==='Backspace'||e.key==='Delete';
    if(deleteKey&&pageShortcut&&STATE.selected&&!pageMenu.classList.contains('open')&&!domSearchPanel.classList.contains('open')&&!searchPanel.classList.contains('open')&&!historyPopup.classList.contains('open')&&!crumbMenu.classList.contains('open')){
      e.preventDefault();e.stopPropagation();requestDeleteSelected('keyboard');return;
    }
    if(pageShortcut && (e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='z'){
      e.preventDefault(); performHistory(e.shiftKey?'redo':'undo'); return;
    }
    if(pageShortcut && !IS_MAC && e.ctrlKey && e.key.toLowerCase()==='y'){
      e.preventDefault(); performHistory('redo'); return;
    }
    if(e.key==='Escape'&&pageShortcut&&!STATE.lassoActive) clearSelection();
  },true);
  document.addEventListener('keyup',function(e){const wasAlt=STATE.altHeld,wasShift=STATE.shiftHeld;STATE.altHeld=!!e.altKey;STATE.shiftHeld=!!e.shiftKey;if(wasAlt!==STATE.altHeld||wasShift!==STATE.shiftHeld)syncGestureAffordance();},true);
  addEventListener('blur',function(){if(STATE.altHeld||STATE.shiftHeld){STATE.altHeld=false;STATE.shiftHeld=false;syncGestureAffordance();}},true);
  addEventListener('blur',function(){STATE.altHeld=false;STATE.shiftHeld=false;STATE.hoveredSelected=false;if(!STATE.dragging&&!STATE.resizing){clearGestureClasses();hideGestureHint();}});

  const resizeHandle=root.querySelector('#__vwb_resize_handle'),drawer=root.querySelector('#__vwb_drawer');
  // DEV.28 – Molette strictement limitée à la surface sous le pointeur.
  // La page conserve sa propre molette hors des surfaces VWB. Une zone non
  // défilante du bandeau VWB redirige la molette vers son tiroir principal.
  // Ne pas remplacer le scroll natif dans les listes, champs et panneaux :
  // leur inertie, leur éventuel défilement horizontal et leur focus sont préservés.
  const VWB_WHEEL_SURFACES = [
    '#__vwb_shell', '#__vwb_search_panel', '#__vwb_dom_search_panel',
    '#__vwb_children_panel', '#__vwb_page_menu', '#__vwb_crumb_menu',
    '#__vwb_history_popup', '#__vwb_console_panel', '#__vwb_smart_menu',
    '#__vwb_link_panel', '#__vwb_textbar', '#__vwb_external_nav',
    '#__vwb_confirm', '#__vwb_zoom_dock', '#__vwb_url_dock',
    '#__vwb_statusbar', '#__vwb_fab', '#__vwb_console_fab'
  ].join(',');
  function vwbWheelScrollInfo(node,axis){
    if(!(node instanceof Element))return null;
    const style=getComputedStyle(node);
    const overflow=axis==='x'?style.overflowX:style.overflowY;
    if(overflow!=='auto'&&overflow!=='scroll')return null;
    const max=Math.max(0,(axis==='x'?node.scrollWidth-node.clientWidth:node.scrollHeight-node.clientHeight));
    return max>1?{node:node,max:max,pos:axis==='x'?node.scrollLeft:node.scrollTop}:null;
  }
  document.addEventListener('wheel',function(event){
    const deep=vwbEventTarget(event);const target=deep instanceof Element?deep:deep&&deep.parentElement;
    const surface=target&&target.closest(VWB_WHEEL_SURFACES);
    if(!surface||event.defaultPrevented||event.ctrlKey||event.metaKey)return;
    // Le champ numérique focalisé conserve son réglage via roulette.
    if(CONFIG.enableWheelAdjust!==false&&target===(vwbUiMount.activeElement||document.activeElement)&&
       target.matches('input[data-role="number"]')&&/^-?(?:d+.?d*|.d+)$/.test(target.value.trim()))return;
    const horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY)||
      (event.shiftKey&&event.deltaX===0&&event.deltaY!==0);
    const axis=horizontal?'x':'y';
    const raw=horizontal?(Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY):event.deltaY;
    if(!raw)return;
    let hasScrollArea=false;
    for(let node=target;node;node=node.parentElement){
      const scroll=vwbWheelScrollInfo(node,axis);
      if(scroll){
        hasScrollArea=true;
        // Défilement natif à l'intérieur de VWB ; overscroll CSS isole sa limite.
        if(raw<0&&scroll.pos>1 || raw>0&&scroll.pos<scroll.max-1)return;
      }
      if(node===surface)break;
    }
    // Si la souris est sur le bandeau ou le pied de VWB, le tiroir reçoit
    // la molette, même si le bandeau lui-même n'est pas défilant.
    if(!hasScrollArea&&surface.id==='__vwb_shell'&&axis==='y'&&
       !root.classList.contains('collapsed')&&drawer.getClientRects().length){
      const factor=event.deltaMode===1?16:event.deltaMode===2?drawer.clientHeight:1;
      event.preventDefault();
      drawer.scrollTop+=raw*factor;
      return;
    }
    // Limite d'un panneau, menu, onglet ou panneau replié : jamais la page.
    event.preventDefault();
  },{capture:true,passive:false});
  // DEV.6 : le rebond agit sur la HAUTEUR visible du panneau, non sur le trait de la poignée.
  // La hauteur persistée reste séparée du dépassement visuel temporaire.
  let resizeStartX=0,resizeStartY=0,resizeStartH=0,resizeMoved=false,resizeGesture=0,resizeWasCollapsed=false;
  let resizePointerId=null,resizeCaptureHost=null,resizeLastClientX=0,resizeLastClientY=0;
  let lastHandleClickAt=0,lastHandleClickX=0,lastHandleClickY=0;
  const MENU_DRAG_TOLERANCE=4, MENU_DOUBLE_CLICK_DELAY=1000;
  const MENU_MIN_HEIGHT=86, MENU_GESTURE_THRESHOLD=40;
  let resizeReleaseArmed=false,handleClickGlowTimer=null;
  function clearHandleClickGlow(){
    if(handleClickGlowTimer!==null){clearTimeout(handleClickGlowTimer);handleClickGlowTimer=null;}
    resizeHandle.classList.remove('__vwb_click_glow');
  }
  function showHandleClickGlow(){
    clearHandleClickGlow();
    resizeHandle.classList.add('__vwb_click_glow');
    handleClickGlowTimer=setTimeout(function(){
      handleClickGlowTimer=null;
      resizeHandle.classList.remove('__vwb_click_glow');
    },MENU_DOUBLE_CLICK_DELAY);
  }
  let panelElastic=0,panelElasticTimer=0;
  function clearElasticSpring(){
    if(panelElasticTimer){clearTimeout(panelElasticTimer);panelElasticTimer=0;}
    root.classList.remove('__vwb_elastic_spring');
  }
  function setPanelElastic(pixels){
    const elastic=Math.max(0,Math.min(16,pixels));
    panelElastic=elastic;
    root.classList.toggle('__vwb_panel_elastic',elastic>.01);
    root.style.setProperty('--vwb-panel-elastic',elastic.toFixed(2)+'px');
    if(!resizeWasCollapsed){
      const extra=root.classList.contains('__vwb_edit_off')?hiddenChromeHeight:0;
      sharedDrawer.style.height=Math.max(1,sharedDrawerHeight+extra-elastic).toFixed(2)+'px';
    }
  }
  function resetPanelElastic(spring){
    const current=panelElastic;
    if(!current)return;
    clearElasticSpring();
    if(spring)root.classList.add('__vwb_elastic_spring');
    panelElastic=0;
    root.style.setProperty('--vwb-panel-elastic','0px');
    if(!resizeWasCollapsed){
      const extra=root.classList.contains('__vwb_edit_off')?hiddenChromeHeight:0;
      sharedDrawer.style.height=(sharedDrawerHeight+extra)+'px';
    }
    if(spring){
      panelElasticTimer=setTimeout(function(){
        panelElasticTimer=0;root.classList.remove('__vwb_elastic_spring','__vwb_panel_elastic');
      },340);
    }else root.classList.remove('__vwb_panel_elastic');
  }
  function syncResizeGesture(excess){
    // 1 à 39 px = rebond au relâchement, même après un aller-retour au-delà de 40.
    const distance=Math.max(0,excess);
    resizeGesture=Math.min(MENU_GESTURE_THRESHOLD,distance);
    resizeReleaseArmed=distance>=MENU_GESTURE_THRESHOLD;
    resizeHandle.classList.toggle('gesture-armed',resizeReleaseArmed);
  }
  function beginMenuResize(e,captureOnDocument){
    if(e.button!==0||resizePointerId!==null)return;
    e.preventDefault();e.stopPropagation();
    resizePointerId=e.pointerId;
    STATE.menuResizing=true;resizeMoved=false;resizeGesture=0;resizeReleaseArmed=false;
    document.documentElement.classList.add('__vwb_menu_grabbing');
    vwbUiHost.classList.add('__vwb_menu_grabbing');
    resizeHandle.classList.add('__vwb_grip_pressed','dragging');
    // DEV.4 : verrouiller l'état visuel dès pointerdown, sans attendre 4 px.
    // Une sortie latérale de la zone de 12 px ne doit pas ouvrir la main.
    // Survol HTML et info-bulle d'inspection exclusifs : la poignée VWB
    // ne doit JAMAIS montrer un élément de la page derrière elle.
    clearHover();hideHoverInfo();hideHoverBox();
    // Allow a new grip gesture even if the previous collapse/expand is still
    // animating. Finish that state synchronously rather than ignoring the grip.
    // The drag then uses the state that the user sees on the button.
    if(STATE.collapseAnimation)setCollapsed(!!STATE.collapsedTarget,false);
    resizeWasCollapsed=root.classList.contains('collapsed');
    clearHandleClickGlow();clearElasticSpring();resetPanelElastic(false);
    resizeStartX=e.clientX;resizeStartY=e.clientY;
    resizeLastClientX=e.clientX;resizeLastClientY=e.clientY;
    // Avant tout changement, capturer la hauteur réellement peinte, hors chrome OFF.
    const actualHeight=sharedDrawer.getBoundingClientRect().height;
    const offChrome=root.classList.contains('__vwb_edit_off')?hiddenChromeHeight:0;
    resizeStartH=(!resizeWasCollapsed&&actualHeight>0)?Math.max(MENU_MIN_HEIGHT,actualHeight-offChrome):sharedDrawerHeight;
    if(!resizeWasCollapsed&&Math.abs(resizeStartH-sharedDrawerHeight)>1){
      sharedDrawerHeight=resizeStartH;syncSharedDrawerHeight();
    }
    resizeHandle.classList.remove('gesture-armed');
    // The grip moves (and changes CSS display) during collapse/expand. Capturing
    // on it intermittently loses a drag in Chromium/WebKit. DocumentElement
    // stays mounted and stationary for the entire gesture, including re-grabs.
    resizeCaptureHost=document.documentElement;
    try{resizeCaptureHost.setPointerCapture(e.pointerId);}catch(_){}
    // Actualise le libellé/position en conservant « show » si la bulle était
    // déjà visible : aucune deuxième animation d'apparition à pointerdown.
    placeResizeTooltip();
  }
  resizeHandle.addEventListener('pointerdown',beginMenuResize);
  // DEV.27 : un geste sur la poignée ne doit jamais activer l'élément HTML
  // situé dessous, même si le clic natif est émis sur documentElement après
  // setPointerCapture(), ou si le panneau bouge pendant le double-clic.
  let gripGestureGuard=null;
  function armGripGestureGuard(e){
    gripGestureGuard={pointerId:e.pointerId,x:e.clientX,y:e.clientY,
      lastX:e.clientX,lastY:e.clientY,until:performance.now()+1600};
  }
  resizeHandle.addEventListener('pointerdown',function(e){
    if(e.button===0&&resizePointerId===e.pointerId)armGripGestureGuard(e);
  });
  function gripGuardApplies(e){
    const g=gripGestureGuard;
    if(!g||performance.now()>g.until){gripGestureGuard=null;return false;}
    if(e.button!==0)return false;
    // Les événements clavier (detail=0) ne sont jamais des clics de poignée.
    if((e.type==='click'||e.type==='dblclick')&&e.detail===0)return false;
    const target=vwbEventTarget(e);
    if(target===resizeHandle||(target instanceof Node&&resizeHandle.contains(target)))return true;
    // Si Chromium redirige le clic vers la page, seule la position du pointeur
    // pendant le geste est autorisée, pas les autres contrôles de VWB.
    if(root.contains(target)&&target!==document.documentElement)return false;
    return Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)&&
      (Math.hypot(e.clientX-g.lastX,e.clientY-g.lastY)<=24||
       Math.hypot(e.clientX-g.x,e.clientY-g.y)<=24);
  }
  function blockGripMouse(e){
    if(!gripGuardApplies(e))return;
    e.preventDefault();e.stopImmediatePropagation();
  }
  document.addEventListener('mousedown',blockGripMouse,true);
  document.addEventListener('mouseup',blockGripMouse,true);
  document.addEventListener('click',blockGripMouse,true);
  document.addEventListener('dblclick',blockGripMouse,true);
  // The grip itself moves vertically during a collapse animation. A fast
  // second grab may land a few pixels above/below its NEW position between
  // pointermove and pointerdown. Accept only a narrow central hot-zone during
  // that animation; all normal page controls retain their own interactions.
  document.addEventListener('pointerdown',function(e){
    if(!STATE.collapseAnimation||e.button!==0||resizePointerId!==null)return;
    if(vwbEventInside(e,resizeHandle))return;
    const r=resizeHandle.getBoundingClientRect();
    const centerX=(r.left+r.right)/2;
    const gripDistance=Math.abs(e.clientY-(r.top+r.height/2));
    if(Math.abs(e.clientX-centerX)>110||gripDistance>64)return;
    // A moving grip can slide under a toolbar button between the user's mouse
    // move and pointerdown. Within 48px of the moving grip, prioritize the
    // grab, even when a toolbar button passes underneath for a split second.
    // Outside that central transition zone, native buttons remain clickable.
    if(gripDistance>48&&vwbEventTarget(e) instanceof Element&&vwbEventTarget(e).closest('button,input,textarea,select,a,[contenteditable]'))return;
    beginMenuResize(e,true);
    if(resizePointerId===e.pointerId){armGripGestureGuard(e);e.stopImmediatePropagation();}
  },true);
  function applyMenuResizePosition(clientX,clientY){
    resizeLastClientX=clientX;resizeLastClientY=clientY;
    if(gripGestureGuard){gripGestureGuard.lastX=clientX;gripGestureGuard.lastY=clientY;}
    const dx=clientX-resizeStartX,dy=resizeStartY-clientY;
    if(!resizeMoved&&Math.hypot(dx,dy)<MENU_DRAG_TOLERANCE)return;
    resizeMoved=true;lastHandleClickAt=0;clearHandleClickGlow();
    resizeHandle.classList.add('dragging');
    if(resizeWasCollapsed){
      const outward=Math.max(0,dy);
      syncResizeGesture(outward);
      setPanelElastic(Math.min(16,outward*.4));
    }else{
      const raw=resizeStartH+dy;
      const outward=Math.max(0,MENU_MIN_HEIGHT-raw);
      syncResizeGesture(outward);
      const next=Math.max(MENU_MIN_HEIGHT,Math.min(maxSharedDrawerHeight(),raw));
      if(Math.abs(next-sharedDrawerHeight)>=.5){sharedDrawerHeight=next;syncSharedDrawerHeight();}
      setPanelElastic(Math.min(16,outward*.4));
    }
    placeResizeTooltip();
  }
  function moveMenuResize(e){
    if(!STATE.menuResizing||resizePointerId!==e.pointerId)return;
    if(e.pointerType==='mouse'&&e.buttons===0){
      finishMenuResize({type:'pointerup',pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY});
      return;
    }
    applyMenuResizePosition(e.clientX,e.clientY);
  }
  // A single global move listener works whether capture succeeds or is stolen
  // by the host, and avoids duplicate delivery across handle and document.
  document.addEventListener('pointermove',moveMenuResize,true);
  function announceMenuTransition(){
    if(actionTipTarget===resizeHandle)hideActionTooltip();
  }
  function finishMenuResize(e){
    if(!STATE.menuResizing)return;
    if(e&&e.pointerId!==undefined&&e.pointerId!==resizePointerId)return;
    const id=resizePointerId;
    const isRelease=!!e&&e.type==='pointerup';
    // Un pointerup rapide peut arriver sans le dernier pointermove : appliquer
    // la dernière position, puis lire l'état d'armement (réversible).
    if(isRelease&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){
      applyMenuResizePosition(e.clientX,e.clientY);
    }
    const wasDrag=resizeMoved,wasCollapsed=resizeWasCollapsed,armed=resizeReleaseArmed;
    if(gripGestureGuard){
      if(!isRelease)gripGestureGuard=null;
      else gripGestureGuard.until=performance.now()+350;
    }
    STATE.menuResizing=false;resizePointerId=null;resizeReleaseArmed=false;
    document.documentElement.classList.remove('__vwb_menu_grabbing');
    vwbUiHost.classList.remove('__vwb_menu_grabbing');
    clearHover();hideHoverInfo();hideHoverBox();
    resizeHandle.classList.remove('dragging','gesture-armed','__vwb_grip_pressed');
    actionTooltip.classList.remove('vwb-gesture-ready');
    // Preserve the elastic PAINTED height until setCollapsed has captured it.
    // Non-committed gestures still get the original spring-back behavior.
    if(!(isRelease&&wasDrag&&armed))resetPanelElastic(wasDrag);
    try{if(id!==null&&resizeCaptureHost?.hasPointerCapture(id))resizeCaptureHost.releasePointerCapture(id);}catch(_){}
    resizeCaptureHost=null;
    // Une annulation/perte de capture ne valide jamais un changement d'état.
    if(isRelease&&wasDrag&&armed){
      lastHandleClickAt=0;clearHandleClickGlow();
      setCollapsed(!wasCollapsed,true,true);announceMenuTransition();
    }else if(isRelease&&!wasDrag){
      const now=performance.now();
      const secondClick=now-lastHandleClickAt<=MENU_DOUBLE_CLICK_DELAY
        &&Math.hypot(e.clientX-lastHandleClickX,e.clientY-lastHandleClickY)<=8;
      if(secondClick){
        lastHandleClickAt=0;clearHandleClickGlow();
        setCollapsed(!STATE.collapsedTarget,true);announceMenuTransition();
      }else{
        lastHandleClickAt=now;lastHandleClickX=e.clientX;lastHandleClickY=e.clientY;
        showHandleClickGlow();
      }
    }else if(!isRelease){lastHandleClickAt=0;clearHandleClickGlow();}
    if(actionTipTarget===resizeHandle&&actionTooltip.classList.contains('show')&&!(isRelease&&wasDrag&&armed)){
      const nextText=resizeTipText();
      if(actionTooltip.textContent!==nextText)actionTooltip.textContent=nextText;
      positionActionTooltip(resizeHandle);
    }
    if(e&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){
      // document.elementFromPoint ne traverse PAS le Shadow DOM : il renvoie
      // son hôte même lorsque la souris est réellement sur la poignée.
      // Cela faisait disparaître puis réapparaître le tooltip à chaque clic.
      const grip=resizeHandle.getBoundingClientRect();
      const stillOnGrip=e.clientX>=grip.left&&e.clientX<=grip.right&&
        e.clientY>=grip.top&&e.clientY<=grip.bottom;
      if(!stillOnGrip&&actionTipTarget===resizeHandle)hideActionTooltip();
    }
    if(!wasDrag)return;
    if(CONFIG.rememberPanelSize!==false){
      const h=sharedDrawerHeight;
      try{localStorage.setItem('__vwb_drawer_height',String(h));}catch(_){}
      postJson('/__vwb/ui-state',{drawerHeight:h});
    }
  }
  // End exactly once, regardless of the DOM node currently under the cursor.
  // Window capture supplements document when a fast release crosses the root.
  window.addEventListener('pointerup',finishMenuResize,true);
  document.addEventListener('pointerup',finishMenuResize,true);
  window.addEventListener('pointercancel',finishMenuResize,true);
  document.addEventListener('pointercancel',finishMenuResize,true);
  document.addEventListener('mouseup',function(e){
    if(STATE.menuResizing&&resizePointerId!==null&&e.button===0)
      finishMenuResize({type:'pointerup',pointerId:resizePointerId,clientX:e.clientX,clientY:e.clientY});
  },true);
  function onMenuCaptureLost(e){
    if(!STATE.menuResizing||resizePointerId!==e.pointerId)return;
    // lostpointercapture is NOT a release: the host may move capture while the
    // button remains down. Do not cancel a valid 40 px gesture here.
    if(e.buttons){
      try{document.documentElement.setPointerCapture(e.pointerId);}catch(_){}
      return;
    }
    // Sometimes the host swallows pointerup but reports capture loss with
    // buttons=0. Give pointerup a chance to arrive, then commit from the last
    // observed coordinates. A pointercancel/blur wins and aborts beforehand.
    const lostId=e.pointerId;
    queueMicrotask(function(){
      if(STATE.menuResizing&&resizePointerId===lostId)
        finishMenuResize({type:'pointerup',pointerId:lostId,clientX:resizeLastClientX,clientY:resizeLastClientY});
    });
  }
  document.documentElement.addEventListener('lostpointercapture',onMenuCaptureLost);
  addEventListener('blur',function(){if(STATE.menuResizing)finishMenuResize({type:'blur',pointerId:resizePointerId});});
  document.addEventListener('visibilitychange',function(){if(document.hidden&&STATE.menuResizing)finishMenuResize({type:'blur',pointerId:resizePointerId});});
  resizeHandle.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();});

  let tooltipTimer=null;
  function hideSmartTooltip(){if(tooltipTimer){clearTimeout(tooltipTimer);tooltipTimer=null;}smartTooltip.style.display='none';smartTooltip.classList.remove('field-info');}
  // Tooltip descriptif ancré sur le texte exact d'une propriété CSS ou d'un attribut HTML.
  function sourceLabelTipTarget(node){
    if(!node||!node.closest)return null;
    const css=node.closest('#__vwb_fields label[data-field-prop] > .__vwb_label_text');
    if(css)return css;
    const html=node.closest('#__vwb_fields label:not([data-field-prop]) > span:first-child');
    if(html&&html.parentElement.querySelector('[data-html]'))return html;
    return null;
  }
  root.addEventListener('pointerover',function(e){
    const target=sourceLabelTipTarget(e.target);if(!target)return;
    let explanation='';
    const field=target.parentElement,cssProp=field.dataset.fieldProp;
    if(cssProp){
      const current=STATE.selected?safeComputed(STATE.selected,cssProp):'';
      explanation='CSS · '+cssProp+': '+(current?String(current).slice(0,140):'valeur')+';';
      const detail=FIELD_DESCRIPTIONS[cssProp];
      if(detail)explanation+='\n'+detail;
      const applicability=propertyApplicability(cssProp);
      if(!applicability.active)explanation+='\nÉtat : inactif — '+(applicability.reason||'sans effet dans le contexte actuel.');
    }else{
      const control=field.querySelector('[data-html]');
      if(!control)return;
      const key=control.dataset.html;
      const current=STATE.selected?STATE.selected.getAttribute(key):null;
      explanation=key==='tag'?'HTML · <balise>...</balise>':key==='text'?'HTML · texte de l’élément':'HTML · '+key+'="'+(current===null?'valeur':String(current).slice(0,120).replace(/"/g,'&quot;'))+'"';
    }
    hideSmartTooltip();
    tooltipTimer=setTimeout(function(){
      if(!target.isConnected)return;
      smartTooltip.textContent=explanation;smartTooltip.classList.add('field-info');smartTooltip.style.display='block';
      const r=target.getBoundingClientRect(),tr=smartTooltip.getBoundingClientRect();
      const left=Math.max(8,Math.min(innerWidth-tr.width-8,r.left+(r.width-tr.width)/2));
      const top=r.top-tr.height-7>=8?r.top-tr.height-7:r.bottom+7;
      smartTooltip.style.left=Math.round(left)+'px';
      smartTooltip.style.top=Math.round(Math.max(8,Math.min(innerHeight-tr.height-8,top)))+'px';
    },Math.max(90,Number(CONFIG.tooltipDelay)||150));
  });
  root.addEventListener('pointerout',function(e){
    const target=sourceLabelTipTarget(e.target);
    if(target&&!target.contains(e.relatedTarget))hideSmartTooltip();
  });
  root.addEventListener('pointerover',function(e){
    const target=e.target.closest&&e.target.closest('.__vwb_hint,.__vwb_applicability .why,.__vwb_computed');if(!target)return;
    if(target.classList.contains('__vwb_hint')&&CONFIG.showHints===false)return;
    const force=!target.classList.contains('__vwb_hint');if(!force&&target.scrollWidth<=target.clientWidth+1)return;
    hideSmartTooltip();tooltipTimer=setTimeout(function(){smartTooltip.textContent=target.textContent;smartTooltip.style.display='block';const r=target.getBoundingClientRect(),tr=smartTooltip.getBoundingClientRect();let left=Math.min(innerWidth-tr.width-8,Math.max(8,r.left));let top=r.top-tr.height-7;if(top<8)top=r.bottom+7;smartTooltip.style.left=left+'px';smartTooltip.style.top=Math.min(innerHeight-tr.height-8,top)+'px';},Math.max(0,Number(CONFIG.tooltipDelay)||0));
  });
  root.addEventListener('pointerout',function(e){if(e.target.closest&&e.target.closest('.__vwb_hint,.__vwb_applicability .why,.__vwb_computed'))hideSmartTooltip();});

  function breadcrumbElements(el){
    const out=[];let cur=el;
    while(cur&&cur.nodeType===1&&cur!==document.documentElement){if(!isBuilder(cur))out.unshift(cur);cur=cur.parentElement;}
    return out;
  }
  function crumbLabel(el){
    if(!el||!el.tagName)return'';let part=el.tagName.toLowerCase();
    if(el.id)part+='#'+el.id;
    else{
      const cls=[].slice.call(el.classList||[]).filter(function(c){return !c.startsWith('__vwb_');});
      if(cls.length)part+='.'+cls.slice(0,1).join('.');
      const parent=el.parentElement;
      if(parent){const same=[].slice.call(parent.children).filter(function(x){return x.tagName===el.tagName&&!isBuilder(x);});if(same.length>1)part+=':nth-of-type('+(same.indexOf(el)+1)+')';}
    }
    return part;
  }
  function crumbInfo(el){
    const cs=getComputedStyle(el),r=pageOverlayRect(el);
    const bits=[labelFor(el),Math.round(r.width)+' × '+Math.round(r.height)+' px','display: '+cs.display,'position: '+cs.position];
    const txt=directText(el);if(txt)bits.push('texte: '+(txt.length>70?txt.slice(0,67)+'…':txt));
    return bits.join('\n');
  }
  function positionPreviewBox(el){if(!el||!document.contains(el)||isBuilder(el)){previewBox.style.display='none';STATE.previewOverlayTarget=null;return;}let r;try{r=pageOverlayRect(el);}catch(_){previewBox.style.display='none';STATE.previewOverlayTarget=null;return;}if(!r||r.width<=0||r.height<=0){previewBox.style.display='none';STATE.previewOverlayTarget=null;return;}STATE.previewOverlayTarget=el;previewBox.style.display='block';previewBox.style.left=r.left+'px';previewBox.style.top=r.top+'px';previewBox.style.width=r.width+'px';previewBox.style.height=r.height+'px';}
  function hidePreviewBox(){STATE.previewOverlayTarget=null;previewBox.style.display='none';}
  function clearCrumbPreview(){document.querySelectorAll('.__vwb_crumb_hover').forEach(function(el){el.classList.remove('__vwb_crumb_hover');});root.querySelectorAll('.__vwb_crumb.previewing').forEach(function(b){b.classList.remove('previewing');});childExplorer.querySelectorAll('.__vwb_child_row.previewing').forEach(function(b){b.classList.remove('previewing');});smartTooltip.classList.remove('crumb-info');hidePreviewBox();}
  function previewCrumb(btn,el){
    if(!canInspect())return;
    clearCrumbPreview();if(!el||!document.contains(el))return;if(el!==STATE.selected){el.classList.add('__vwb_crumb_hover');positionPreviewBox(el);}else hidePreviewBox();btn.classList.add('previewing');
    hideSmartTooltip();smartTooltip.classList.add('crumb-info');smartTooltip.textContent=crumbInfo(el);smartTooltip.style.display='block';
    const r=btn.getBoundingClientRect(),tr=smartTooltip.getBoundingClientRect(),margin=8,gap=7;
    let left=Math.max(margin,Math.min(innerWidth-tr.width-margin,r.left)),top;
    const insideChildExplorer=childExplorer.classList.contains('open')&&childExplorer.contains(btn);
    if(insideChildExplorer){
      // V0.7.2 hotfix : l'infobulle d'un enfant ne doit jamais recouvrir la
      // fenêtre d'exploration. On privilégie strictement le dessus du panneau,
      // puis un côté, puis le dessous. S'il n'existe réellement aucun espace
      // libre, on masque l'infobulle plutôt que de cacher les lignes enfants.
      const pr=childExplorer.getBoundingClientRect();
      const roomAbove=pr.top-margin,roomBelow=innerHeight-pr.bottom-margin;
      const roomLeft=pr.left-margin,roomRight=innerWidth-pr.right-margin;
      if(roomAbove>=tr.height+gap){
        top=pr.top-tr.height-gap;
        left=Math.max(margin,Math.min(innerWidth-tr.width-margin,r.left));
      }else if(roomRight>=tr.width+gap){
        left=pr.right+gap;
        top=Math.max(margin,Math.min(innerHeight-tr.height-margin,r.top));
      }else if(roomLeft>=tr.width+gap){
        left=pr.left-tr.width-gap;
        top=Math.max(margin,Math.min(innerHeight-tr.height-margin,r.top));
      }else if(roomBelow>=tr.height+gap){
        top=pr.bottom+gap;
        left=Math.max(margin,Math.min(innerWidth-tr.width-margin,r.left));
      }else{
        smartTooltip.style.display='none';
        return;
      }
    }else{
      top=r.bottom+gap;
      if(top+tr.height>innerHeight-margin)top=Math.max(margin,r.top-tr.height-gap);
    }
    smartTooltip.style.left=Math.round(left)+'px';smartTooltip.style.top=Math.round(top)+'px';
  }
  function explorerChildren(el){
    if(!el||!el.children)return[];
    return Array.from(el.children).filter(function(child){
      if(isBuilder(child))return false;
      return !/^(SCRIPT|STYLE|LINK|META|TITLE|TEMPLATE|NOSCRIPT)$/i.test(child.tagName||'');
    });
  }
  function childSnippet(el){const t=directText(el);if(!t)return'';const clean=t.replace(/\s+/g,' ').trim();return clean.length>46?clean.slice(0,43)+'…':clean;}
  function hideChildExplorer(){childExplorer.classList.remove('open');childExplorer.querySelector('#__vwb_children_tree').innerHTML='';STATE.childExplorerTarget=null;clearCrumbPreview();hideSmartTooltip();}
  function placeChildExplorer(anchorEl){
    if(!anchorEl)return;
    const margin=8,gap=7,ar=anchorEl.getBoundingClientRect();
    childExplorer.style.maxHeight='';
    childExplorer.style.height='auto';
    const initial=childExplorer.getBoundingClientRect();
    const roomBelow=Math.max(0,innerHeight-ar.bottom-gap-margin);
    const roomAbove=Math.max(0,ar.top-gap-margin);
    const naturalHeight=Math.max(120,initial.height||120);
    const preferBelow=roomBelow>=Math.min(naturalHeight,260)||roomBelow>=roomAbove;
    const available=Math.max(120,preferBelow?roomBelow:roomAbove);
    const maxHeight=Math.min(Math.max(120,available),Math.max(120,innerHeight-margin*2));
    childExplorer.style.maxHeight=Math.floor(maxHeight)+'px';
    childExplorer.style.height=Math.floor(Math.min(naturalHeight,maxHeight))+'px';
    const r=childExplorer.getBoundingClientRect();
    let left=Math.max(margin,Math.min(innerWidth-r.width-margin,ar.left));
    let top=preferBelow?ar.bottom+gap:ar.top-r.height-gap;
    top=Math.max(margin,Math.min(innerHeight-r.height-margin,top));
    childExplorer.style.left=Math.round(left)+'px';
    childExplorer.style.top=Math.round(top)+'px';
  }
  function buildChildRows(parent,host,depth){
    const kids=explorerChildren(parent);
    kids.forEach(function(child){
      const descendants=explorerChildren(child);
      const row=document.createElement('div');row.className='__vwb_child_row';row.style.setProperty('--depth',String(depth));
      const twist=document.createElement('button');twist.type='button';twist.className='twisty'+(descendants.length?'':' empty');twist.textContent=descendants.length?'▸':'·';twist.title=descendants.length?'Afficher/masquer les enfants':'';
      const label=document.createElement('div');label.className='label';label.textContent=crumbLabel(child);const snip=childSnippet(child);if(snip){const sp=document.createElement('span');sp.className='snippet';sp.textContent='“'+snip+'”';label.appendChild(sp);}
      const count=document.createElement('div');count.className='count';count.textContent=descendants.length?(descendants.length+' enfant'+(descendants.length>1?'s':'')):'';
      row.appendChild(twist);row.appendChild(label);row.appendChild(count);host.appendChild(row);
      let expanded=false,sub=null;
      function setExpanded(next){if(!descendants.length)return;expanded=!!next;twist.textContent=expanded?'▾':'▸';if(expanded){if(!sub){sub=document.createElement('div');sub.className='subtree';host.insertBefore(sub,row.nextSibling);buildChildRows(child,sub,depth+1);}sub.style.display='block';}else if(sub)sub.style.display='none';}
      twist.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setExpanded(!expanded);requestAnimationFrame(function(){const anchor=root.querySelector('#__vwb_child_toggle');if(anchor&&childExplorer.classList.contains('open'))placeChildExplorer(anchor);});});
      row.addEventListener('pointerenter',function(){previewCrumb(row,child);});
      row.addEventListener('pointerleave',function(){clearCrumbPreview();hideSmartTooltip();});
      row.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hideChildExplorer();select(child);});
      row.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();hideChildExplorer();select(child);try{child.scrollIntoView({behavior:'smooth',block:'center',inline:'center'});}catch(_){child.scrollIntoView();}setTimeout(updateBox,180);});
    });
  }
  function openChildExplorer(el,anchorEl){
    if(!canInspect()||!el||!document.contains(el))return;const kids=explorerChildren(el);if(!kids.length){hideChildExplorer();return;}
    hideCrumbMenu();clearCrumbPreview();STATE.childExplorerTarget=el;
    childExplorer.querySelector('.title').textContent='Enfants de '+crumbLabel(el);
    childExplorer.querySelector('.meta').textContent=kids.length+' direct'+(kids.length>1?'s':'');
    const tree=childExplorer.querySelector('#__vwb_children_tree');tree.innerHTML='';buildChildRows(el,tree,0);
    childExplorer.classList.add('open');requestAnimationFrame(function(){placeChildExplorer(anchorEl);});
  }
  childExplorer.querySelector('.head button').onclick=function(e){e.preventDefault();e.stopPropagation();hideChildExplorer();};
  const childTree=childExplorer.querySelector('#__vwb_children_tree');
  childTree.addEventListener('wheel',function(e){e.stopPropagation();},{passive:true});
  childTree.addEventListener('scroll',function(){clearCrumbPreview();hideSmartTooltip();},{passive:true});

  function renderBreadcrumbs(){
    const host=root.querySelector('#__vwb_breadcrumbs');if(!host)return;host.innerHTML='';
    if(!STATE.selected){
      const empty=document.createElement('span');empty.className='__vwb_canvas_label';empty.textContent=INSPECT_ONLY?'Site externe · lecture seule · clique un élément':(!STATE.edit?'Mode lecture · page interactive':'Clique un élément');host.appendChild(empty);
      // Pas de fil d’Ariane ni de raccourci body tant qu’aucun élément n’est sélectionné.
      return;
    }
    breadcrumbElements(STATE.selected).forEach(function(el,index,arr){
      if(index){const sep=document.createElement('span');sep.className='__vwb_crumb_sep';sep.textContent='›';host.appendChild(sep);}
      const b=document.createElement('button');b.type='button';b.className='__vwb_crumb'+(el===STATE.selected?' current':'');b.dataset.nodeId=el.getAttribute('data-vwb-node')||'';b.title=INSPECT_ONLY?'Survol : prévisualiser · clic : sélectionner · double-clic : centrer':'Survol : prévisualiser · clic : sélectionner · double-clic : centrer · clic droit : actions';
      const tag=document.createElement('span');tag.className='__vwb_crumb_tag';tag.textContent=crumbLabel(el);b.appendChild(tag);
      b.addEventListener('pointerenter',function(){previewCrumb(b,el);});
      b.addEventListener('pointerleave',function(){clearCrumbPreview();hideSmartTooltip();});
      b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hideCrumbMenu();select(el,{additive:e.shiftKey,toggle:e.shiftKey});});
      b.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();select(el);try{el.scrollIntoView({behavior:'smooth',block:'center',inline:'center'});}catch(_){el.scrollIntoView();}setTimeout(updateBox,180);});
      b.addEventListener('contextmenu',function(e){e.preventDefault();e.stopPropagation();openCrumbMenu(el,e.clientX,e.clientY);});
      host.appendChild(b);
      if(el===STATE.selected){const kids=explorerChildren(el);if(kids.length){const childBtn=document.createElement('button');childBtn.type='button';childBtn.id='__vwb_child_toggle';childBtn.title='Explorer les '+kids.length+' enfant'+(kids.length>1?'s':'')+' de '+crumbLabel(el);childBtn.textContent='▾ '+kids.length;childBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(childExplorer.classList.contains('open')&&STATE.childExplorerTarget===el)hideChildExplorer();else openChildExplorer(el,childBtn);});host.appendChild(childBtn);}}
    });
    if(STATE.selection&&STATE.selection.length>1){const badge=document.createElement('span');badge.className='__vwb_multi_badge';badge.textContent=STATE.selection.length+' sélectionnés';badge.title='Les propriétés CSS modifiées sont appliquées à toute la sélection. ⇧ clic pour ajouter ou retirer un élément.';host.appendChild(badge);}
    requestAnimationFrame(function(){host.scrollLeft=host.scrollWidth;});
  }
  function hideCrumbMenu(){crumbMenu.style.display='none';crumbMenu.innerHTML='';STATE.crumbTarget=null;}
  function openCrumbMenu(el,x,y){
    if(!canInspect()||!el||!document.contains(el)||INSPECT_ONLY)return;clearCrumbPreview();hideSmartTooltip();STATE.crumbTarget=el;crumbMenu.innerHTML='';
    const title=document.createElement('div');title.className='title';title.textContent=crumbLabel(el)+' · '+uniqueSelector(el);crumbMenu.appendChild(title);
    function add(label,action,cls){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();hideCrumbMenu();action();};crumbMenu.appendChild(b);}
    function sep(){const d=document.createElement('div');d.className='sep';crumbMenu.appendChild(d);}
    const protectedElement=/^(HTML|HEAD|BODY)$/i.test(el.tagName);
    // Le fil d'Ariane permet déjà de sélectionner au clic et de centrer au double-clic.
    // Son clic droit ne doit proposer que des commandes utiles pour la cible.
    add('Ouvrir dans la catégorie HTML',function(){select(el);setTab('HTML');});
    if(explorerChildren(el).length)add('Explorer les enfants',function(){select(el);requestAnimationFrame(function(){const btn=root.querySelector('#__vwb_child_toggle');if(btn)openChildExplorer(el,btn);});});
    const textCapable=canMutate()&&!protectedElement&&el.hasAttribute('data-vwb-node')&&!hasNonSourceDescendant(el)&&!/^(IMG|INPUT|TEXTAREA|SELECT|VIDEO|AUDIO|CANVAS|SVG)$/i.test(el.tagName);
    if(textCapable)add('Éditer le texte',function(){select(el);startTextEdit(el);});
    // Pas de toast flottant pour cette seule copie : pas de bulle qui saute près du clic droit.
    add('Copier le sélecteur CSS',function(){copyPageValue(uniqueSelector(el),'Sélecteur CSS',null,{silentFlash:true});});
    if(canMutate()&&!protectedElement){
      sep();
      if(!(el.hasAttribute('data-vwb-node')&&hasNonSourceDescendant(el)))
        add('Dupliquer l’élément',function(){select(el);htmlAction('duplicate',{},true);});
      add('Supprimer l’élément',function(){select(el);requestDeleteSelected('menu');},'danger');
    }
    crumbMenu.style.display='block';const r=crumbMenu.getBoundingClientRect();crumbMenu.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x))+'px';crumbMenu.style.top=Math.max(8,Math.min(innerHeight-r.height-8,y))+'px';
  }
  document.addEventListener('pointerdown',function(e){if(crumbMenu.style.display!=='none'&&!vwbEventInside(e,crumbMenu))hideCrumbMenu();if(childExplorer.classList.contains('open')&&!vwbEventInside(e,childExplorer)&&!(e.target&&e.target.closest&&e.target.closest('#__vwb_child_toggle')))hideChildExplorer();if(STATE.searchOpen&&!vwbEventInside(e,searchControl)&&!vwbEventInside(e,searchPanel))closeSearch();},true);
  addEventListener('scroll',function(e){
    hideCrumbMenu();
    const target=e&&e.target;
    const scrollingChildExplorer=!!(target&&childExplorer.classList.contains('open')&&(target===childExplorer||childExplorer.contains(target)));
    clearCrumbPreview();hideSmartTooltip();
    // Un scroll interne appartient au panneau : ne surtout pas recalculer sa hauteur
    // pendant le geste, sinon Chromium interrompt le scroll et donne l'impression
    // que le panneau disparaît / se recrée.
    if(childExplorer.classList.contains('open')&&!scrollingChildExplorer){
      const anchor=root.querySelector('#__vwb_child_toggle');
      if(anchor)requestAnimationFrame(function(){placeChildExplorer(anchor);});
      else hideChildExplorer();
    }
    if(STATE.searchOpen)placeSearchPanel();
    updateBox();
  },true);
  addEventListener('resize',function(){hideCrumbMenu();if(childExplorer.classList.contains('open')){const anchor=root.querySelector('#__vwb_child_toggle');if(anchor)requestAnimationFrame(function(){placeChildExplorer(anchor);});else hideChildExplorer();}clearCrumbPreview();hideSmartTooltip();if(STATE.searchOpen)placeSearchPanel();updateBox();});

  function isPageCanvasTarget(el){return el===document.documentElement||el===document.body;}
  const VWB_STRUCTURAL_TAGS=new Set(['body','main','section','article','aside','nav','header','footer','div','ul','ol','dl','form','fieldset']);
  const VWB_INTRINSIC_TAGS=new Set(['img','picture','video','audio','canvas','svg','iframe','input','textarea','select','button','meter','progress','hr','table']);
  function pointInsideRect(x,y,r,pad){pad=pad||0;return !!r&&x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad;}
  function directTextHit(el,x,y){
    if(!el||!el.childNodes)return false;
    for(const n of Array.from(el.childNodes)){
      if(n.nodeType!==Node.TEXT_NODE||!String(n.nodeValue||'').trim())continue;
      try{const range=document.createRange();range.selectNodeContents(n);for(const r of Array.from(range.getClientRects())){if(r.width>0&&r.height>0&&pointInsideRect(x,y,r,1))return true;}}catch(err){}
    }
    return false;
  }
  function hasVisibleBorder(el,cs){try{return ['Top','Right','Bottom','Left'].some(function(side){return parseFloat(cs['border'+side+'Width'])>0&&cs['border'+side+'Style']!=='none'&&cs['border'+side+'Style']!=='hidden';});}catch(err){return false;}}
  function hasVisibleOwnPaint(el){
    let cs;try{cs=getComputedStyle(el);}catch(err){return false;}
    const bg=String(cs.backgroundColor||'').replace(/\s+/g,'').toLowerCase();
    const paintedBg=cs.backgroundImage!=='none'||(bg&&bg!=='transparent'&&bg!=='rgba(0,0,0,0)'&&bg!=='rgb(0 0 0/0)'&&bg!=='rgba(0 0 0 / 0)');
    return paintedBg||hasVisibleBorder(el,cs)||(cs.boxShadow&&cs.boxShadow!=='none')||(cs.outlineStyle&&cs.outlineStyle!=='none'&&parseFloat(cs.outlineWidth)>0);
  }
  function selectablePageElement(el,x,y){
    if(!el||el.nodeType!==1||isBuilder(el)||el===document.documentElement)return false;
    const tag=String(el.tagName||'').toLowerCase();if(/^(script|style|link|meta|title|template|noscript|head)$/i.test(tag))return false;
    let r;try{r=pageOverlayRect(el);}catch(_){return false;}if(!r||r.width<=0||r.height<=0)return false;
    if(Number.isFinite(x)&&Number.isFinite(y)&&!pointInsideRect(x,y,r,0))return false;
    let cs;try{cs=getComputedStyle(el);}catch(_){return false;}if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)return false;
    return true;
  }
  function meaningfulClickTarget(el,x,y){
    if(!selectablePageElement(el,x,y)||el===document.body)return null;
    const tag=el.tagName.toLowerCase();
    if(VWB_INTRINSIC_TAGS.has(tag)||directTextHit(el,x,y)||hasVisibleOwnPaint(el))return el;
    // V0.6.1 : les conteneurs structurels ne sont plus exclus. Un clic dans
    // l'espace propre d'une section/div/main peut donc sélectionner le parent.
    if(VWB_STRUCTURAL_TAGS.has(tag))return el;
    return el;
  }
  // The native pointer target is the browser's authoritative hit-test. CSS zoom,
  // scrolling between pointerdown and click, and fragmented inline text can make
  // a second elementsFromPoint(clientX,clientY) disagree with that actual target.
  // Prefer the real event target, then use the geometric stack for ancestor cycling.
  function pageCandidatesAt(x,y,nativeTarget){
    let stack=[];try{stack=document.elementsFromPoint(x,y)||[];}catch(err){}
    const out=[],seen=new Set();
    function add(el,fromNative){
      if(!el||el.nodeType!==1||seen.has(el)||el===document.body||el===document.documentElement||isBuilder(el))return;
      if(!selectablePageElement(el,fromNative?undefined:x,fromNative?undefined:y))return;
      seen.add(el);out.push(el);
    }
    if(nativeTarget&&nativeTarget.nodeType===3)nativeTarget=nativeTarget.parentElement;
    if(nativeTarget&&nativeTarget.nodeType===1&&!isBuilder(nativeTarget))add(nativeTarget,true);
    stack.forEach(el=>add(el,false));
    // Certains moteurs ne renvoient pas tous les ancêtres dans elementsFromPoint.
    // On complète donc explicitement la chaîne pour permettre le clic répété enfant → parent.
    if(out[0]){let p=out[0].parentElement;while(p&&p!==document.body&&p!==document.documentElement){add(p);p=p.parentElement;}}
    return out;
  }
  function bodyCanvasHit(x,y){
    const body=document.body;if(!body||!selectablePageElement(body,x,y))return null;
    // Ne pas confondre le fond du viewport avec une zone réellement occupée par body.
    // Dans ce cas le bouton Body des fils d'Ariane reste disponible explicitement.
    const children=Array.from(body.children).filter(el=>!isBuilder(el));
    const regions=[];
    for(const el of children){let r;try{r=pageOverlayRect(el);}catch(_){}if(r&&r.width>0&&r.height>0)regions.push(r);}
    for(const node of Array.from(body.childNodes)){
      if(node.nodeType!==Node.TEXT_NODE||!node.textContent.trim())continue;
      try{const range=document.createRange();range.selectNodeContents(node);regions.push(...Array.from(range.getClientRects()));}catch(_){}
    }
    if(regions.some(r=>x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8))return body;
    // Un body volontairement coloré / encadré peut être choisi sur sa propre surface.
    if(hasVisibleOwnPaint(body))return body;
    return null;
  }
  function pageTargetAt(x,y,nativeTarget,frozenCandidates){
    const candidates=Array.isArray(frozenCandidates)&&frozenCandidates.length
      ?frozenCandidates.filter(el=>el&&document.contains(el)&&!isBuilder(el))
      :pageCandidatesAt(x,y,nativeTarget);
    if(!candidates.length)return bodyCanvasHit(x,y);
    // A pointerdown snapshot already represents the exact target before any
    // focus/scroll/zoom reflow. Never re-hit-test shifted text for this click.
    if(Array.isArray(frozenCandidates)&&frozenCandidates.length)return candidates[0];
    if(nativeTarget&&/^(BUTTON|INPUT|TEXTAREA|SELECT|A|IMG|VIDEO|CANVAS|SVG)$/.test(nativeTarget.tagName||'')&&candidates[0]===nativeTarget)return nativeTarget;
    // Cherche prioritairement le noeud de texte sous la souris pour éviter
    // qu'un panneau parent recouvre le choix d'un titre ou d'un span.
    try{
      const range=document.caretRangeFromPoint?.(x,y);
      const textNode=range?.startContainer;
      const textElement=textNode?.nodeType===Node.TEXT_NODE?textNode.parentElement:null;
      if(textElement&&candidates.includes(textElement)&&directTextHit(textElement,x,y)&&selectablePageElement(textElement,x,y))return textElement;
    }catch(_){}
    for(const el of candidates){const candidate=meaningfulClickTarget(el,x,y);if(candidate)return candidate;}
    return candidates[0]||null;
  }
  function clickTargetAt(x,y,nativeTarget,frozenCandidates){
    const candidates=Array.isArray(frozenCandidates)&&frozenCandidates.length
      ?frozenCandidates.filter(el=>el&&document.contains(el)&&!isBuilder(el))
      :pageCandidatesAt(x,y,nativeTarget);
    if(!candidates.length)return bodyCanvasHit(x,y);
    const now=Date.now(),prev=STATE.clickCycle;let index=0;
    if(prev&&now-prev.at<900&&Math.abs(prev.x-x)<7&&Math.abs(prev.y-y)<7){const same=prev.candidates&&prev.candidates.length===candidates.length&&prev.candidates.every(function(el,i){return el===candidates[i];});if(same)index=(prev.index+1)%candidates.length;}
    STATE.clickCycle={x:x,y:y,at:now,candidates:candidates,index:index};return candidates[index]||candidates[0];
  }
  function hideHoverInfo(){if(STATE.hoverInfoTimer){clearTimeout(STATE.hoverInfoTimer);STATE.hoverInfoTimer=null;}STATE.hoverInfoTarget=null;hoverInfo.classList.remove('show');hoverInfo.style.display='none';hoverInfo.setAttribute('aria-hidden','true');}
  function hoverInfoLabel(el){let label=String(el.tagName||'element').toLowerCase();if(el.id)label+='#'+el.id;const cls=Array.from(el.classList||[]).filter(function(c){return !String(c).startsWith('__vwb_');}).slice(0,3);if(cls.length)label+='.'+cls.join('.');return label;}
  function positionHoverBox(el){
    if(!el||!document.contains(el)){hoverBox.style.display='none';return;}
    const r=pageOverlayRect(el);
    hoverBox.style.display='block';
    hoverBox.style.left=r.left+'px';
    hoverBox.style.top=r.top+'px';
    hoverBox.style.width=r.width+'px';
    hoverBox.style.height=r.height+'px';
  }
  function hideHoverBox(){hoverBox.style.display='none';}
  function renderHoverInfo(el,x,y){
    if(!el||!document.contains(el)||isBuilder(el)||!canInspect()||STATE.menuResizing){hideHoverInfo();return;}
    let r,cs;try{r=pageOverlayRect(el);cs=getComputedStyle(el);}catch(_){hideHoverInfo();return;}
    const pageX=Math.round(r.left+scrollX),pageY=Math.round(r.top+scrollY),vx=Math.round(r.left),vy=Math.round(r.top),w=Math.round(r.width),h=Math.round(r.height);const direct=explorerChildren(el).length;
    let badges=[];const display=String(cs.display||'');if(display.includes('flex'))badges.push('Flex');if(display.includes('grid'))badges.push('Grid');if(cs.position&&cs.position!=='static')badges.push(cs.position);
    let context='';const tag=String(el.tagName||'').toLowerCase();if(tag==='a'){try{const u=new URL(el.href,location.href);context='Lien · '+u.host+(u.pathname&&u.pathname!=='/'?u.pathname:'');}catch(_){context='Lien';}}else if(tag==='img'){context='Image · '+(el.naturalWidth||0)+'×'+(el.naturalHeight||0);}else if(tag==='input'){context='Input · '+(el.type||'text')+(el.name?' · '+el.name:'');}else if(tag==='button'){context='Bouton · '+(el.type||'button');}
    hoverInfo.innerHTML='<div class="title">'+escapeUi(hoverInfoLabel(el))+'</div><div class="line"><b>'+w+' × '+h+' px</b><span>·</span><span>X '+pageX+' · Y '+pageY+'</span></div><div class="line"><span>Viewport '+vx+' · '+vy+'</span><span>·</span><span>'+escapeUi(display||'—')+'</span>'+(direct?'<span>· '+direct+' enfant'+(direct>1?'s':'')+'</span>':'')+'</div>'+(badges.length?'<div class="line">'+badges.map(function(b){return '<span class="badge">'+escapeUi(b)+'</span>';}).join('')+'</div>':'')+(context?'<div class="line">'+escapeUi(context)+'</div>':'');
    hoverInfo.style.display='block';hoverInfo.classList.add('show');hoverInfo.setAttribute('aria-hidden','false');
    const hr=hoverInfo.getBoundingClientRect(),pad=8,gap=12;let left=x+gap,top=y+gap;if(left+hr.width>innerWidth-pad)left=x-hr.width-gap;if(top+hr.height>innerHeight-pad)top=y-hr.height-gap;left=Math.max(pad,Math.min(innerWidth-hr.width-pad,left));top=Math.max(pad,Math.min(innerHeight-hr.height-pad,top));hoverInfo.style.left=left+'px';hoverInfo.style.top=top+'px';
  }
  function scheduleHoverInfo(target,x,y){
    if(STATE.altHeld||STATE.shiftHeld||STATE.dragging||STATE.resizing||STATE.menuResizing){hideHoverInfo();return;}
    STATE.hoverInfoX=x;STATE.hoverInfoY=y;if(!target){hideHoverInfo();return;}if(STATE.hoverInfoTarget===target){if(hoverInfo.classList.contains('show'))renderHoverInfo(target,x,y);return;}
    if(STATE.hoverInfoTimer)clearTimeout(STATE.hoverInfoTimer);STATE.hoverInfoTarget=target;hoverInfo.classList.remove('show');hoverInfo.style.display='none';STATE.hoverInfoTimer=setTimeout(function(){STATE.hoverInfoTimer=null;if(STATE.hoverInfoTarget===target)renderHoverInfo(target,STATE.hoverInfoX,STATE.hoverInfoY);},280);
  }
  function syncHoverAt(x,y,nativeTarget){
    if(!canInspect()||STATE.textEditing||STATE.lassoActive||STATE.menuResizing){clearHover();hideHoverInfo();return;}
    const target=pageTargetAt(x,y,nativeTarget);
    clearHover();
    if(target){
      target.classList.add('__vwb_hover');
      STATE.liveHoverTarget=target;
      positionHoverBox(target);
    }else{
      STATE.liveHoverTarget=null;
      hideHoverBox();
    }
    scheduleHoverInfo(target,x,y);
    STATE.hoveredSelected=!!(target&&selectionTargets().some(function(el){return el===target||el.contains(target)||target.contains(el);}));syncGestureAffordance();
  }
  // V0.8.28 : sélection géométrique uniforme, quelle que soit la direction.
  // Shift = exhaustif (parents ET descendants) ; sinon prioriser des blocs
  // significatifs (cartes, boutons, titres) sans emporter les grands wrappers.
  function marqueeRect(x,y){const left=Math.min(STATE.lassoStartX,x),top=Math.min(STATE.lassoStartY,y),right=Math.max(STATE.lassoStartX,x),bottom=Math.max(STATE.lassoStartY,y);return{left:left,top:top,right:right,bottom:bottom,width:right-left,height:bottom-top};}
  function lassoIntersects(r,er){return er.right>r.left&&er.left<r.right&&er.bottom>r.top&&er.top<r.bottom;}
  function marqueeOverlap(r,er){return Math.max(0,Math.min(r.right,er.right)-Math.max(r.left,er.left))*Math.max(0,Math.min(r.bottom,er.bottom)-Math.max(r.top,er.top));}
  const LASSO_SEMANTIC=/^(BUTTON|A|INPUT|SELECT|TEXTAREA|IMG|VIDEO|AUDIO|CANVAS|SVG|H[1-6]|P|LABEL|LI|ARTICLE|FIGURE|TD|TH)$/;
  function elementsInMarquee(r,includeAll){
    if(r.width<2||r.height<2)return [];
    const candidates=[],eligible=new Set(),coverage=new Map();let scanned=0;
    // Le filtre se base toujours sur l'intersection, jamais sur le sens de la souris.
    const all=document.body?document.body.querySelectorAll('*'):[];
    for(const el of all){
      if(++scanned>25000||candidates.length>=1800)break;
      if(el===document.body||el===document.documentElement||isBuilder(el))continue;
      if(/^(SCRIPT|STYLE|LINK|META|TEMPLATE|NOSCRIPT|HEAD|BR|SOURCE|PATH|TITLE)$/.test(el.tagName))continue;
      let er;try{er=pageOverlayRect(el);}catch(_){continue;}
      if(!er||er.width<1||er.height<1||er.right<=0||er.bottom<=0||er.left>=innerWidth||er.top>=innerHeight||!lassoIntersects(r,er))continue;
      if(!selectablePageElement(el))continue;
      const overlap=marqueeOverlap(r,er);
      if(overlap<1)continue;
      candidates.push(el);eligible.add(el);coverage.set(el,overlap/Math.max(1,er.width*er.height));
    }
    // Shift : sélection exhaustive de tous les éléments inspectables touchés,
    // même quand un parent ET ses enfants appartiennent à la même zone.
    if(includeAll)return candidates.slice(0,1500);
    const descendantCount=new Map();
    for(const el of candidates){let a=el.parentElement;while(a&&a!==document.body){if(eligible.has(a))descendantCount.set(a,(descendantCount.get(a)||0)+1);a=a.parentElement;}}
    const accepted=[],acceptedSet=new Set();
    for(const el of candidates){
      const er=pageOverlayRect(el),fraction=coverage.get(el)||0;
      const semantic=LASSO_SEMANTIC.test(el.tagName);
      const descendants=descendantCount.get(el)||0;
      // Les conteneurs gigantesques qui contiennent toute l'application ne
      // constituent pas un bon choix par défaut pour un petit rectangle.
      const viewportFraction=(er.width*er.height)/Math.max(1,innerWidth*innerHeight);
      if(!semantic&&viewportFraction>.52&&fraction<.78)continue;
      if(!semantic&&fraction<.055)continue;
      // Un conteneur générique qui englobe plusieurs cartes ne doit pas voler
      // leur sélection ; on privilégie les unités interactives.
      if(!semantic&&descendants>=2&&/^(DIV|SECTION|MAIN|HEADER|FOOTER|NAV|ASIDE|FORM|UL|OL)$/.test(el.tagName))continue;
      // Dans un petit rectangle précisément posé sur un texte, conserver
      // la possibilité de choisir ce texte plutôt que sa carte entière.
      if(semantic&&descendants>0&&fraction<.4&&er.width*er.height>r.width*r.height*2.6){
        const isolatedChild=candidates.some(function(child){
          if(child===el||!el.contains(child))return false;
          const cr=pageOverlayRect(child);
          return cr.left>=r.left&&cr.right<=r.right&&cr.top>=r.top&&cr.bottom<=r.bottom;
        });
        if(isolatedChild)continue;
      }
      let selectedAncestor=null;
      for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){if(acceptedSet.has(a)){selectedAncestor=a;break;}}
      if(selectedAncestor){
        // Les enfants sont plutôt secondaires : un bouton/cadre suffisamment
        // visé garde la priorité. Un petit rectangle permet cependant d'isoler
        // un enfant sans sélectionner toute sa carte.
        if(LASSO_SEMANTIC.test(selectedAncestor.tagName)||((coverage.get(selectedAncestor)||0)>.45))continue;
        const parentRect=pageOverlayRect(selectedAncestor);
        if((parentRect.width*parentRect.height)/(er.width*er.height)<2.5)continue;
        acceptedSet.delete(selectedAncestor);
        const ix=accepted.indexOf(selectedAncestor);if(ix>=0)accepted.splice(ix,1);
      }
      accepted.push(el);acceptedSet.add(el);
    }
    return accepted.slice(0,400);
  }
  function drawMarquee(r,includeAll,count){
    marquee.style.display='block';marquee.dataset.mode=includeAll?'all':'balanced';
    marquee.style.left=r.left+'px';marquee.style.top=r.top+'px';marquee.style.width=r.width+'px';marquee.style.height=r.height+'px';
    if(r.top<32)marquee.setAttribute('data-label-below','');else marquee.removeAttribute('data-label-below');
    marquee.firstElementChild.textContent=(includeAll?'SHIFT · TOUS LES NIVEAUX':'SÉLECTION GUIDÉE')+' · '+count+' élément'+(count===1?'':'s');
  }
  function renderLassoPreview(elements){
    const fragment=document.createDocumentFragment();
    for(const el of elements.slice(0,120)){
      let r;try{r=pageOverlayRect(el);}catch(_){continue;}
      const frame=document.createElement('div');frame.className='__vwb_lasso_target';
      frame.style.left=r.left+'px';frame.style.top=r.top+'px';frame.style.width=r.width+'px';frame.style.height=r.height+'px';fragment.appendChild(frame);
    }
    lassoPreview.replaceChildren(fragment);
  }
  function updateLasso(x,y){
    if(!STATE.lassoActive)return;
    STATE.lassoX=x;STATE.lassoY=y;
    const r=marqueeRect(x,y),includeAll=!!STATE.lassoAllLevels;
    const picked=elementsInMarquee(r,includeAll);
    STATE.lassoPreview=picked;drawMarquee(r,includeAll,picked.length);renderLassoPreview(picked);
  }
  function scheduleLasso(x,y){
    STATE.lassoX=x;STATE.lassoY=y;
    if(STATE.lassoPreviewFrame)return;
    STATE.lassoPreviewFrame=requestAnimationFrame(function(){STATE.lassoPreviewFrame=0;updateLasso(STATE.lassoX,STATE.lassoY);});
  }
  function hideMarquee(){
    marquee.style.display='none';lassoPreview.replaceChildren();STATE.lassoPreview=[];
    if(STATE.lassoPreviewFrame){cancelAnimationFrame(STATE.lassoPreviewFrame);STATE.lassoPreviewFrame=0;}
  }
  function cancelLasso(){if(STATE.lassoActive)STATE.suppressNextClick=true;STATE.lassoPending=false;STATE.lassoActive=false;STATE.lassoPointerId=null;document.documentElement.classList.remove('__vwb_lasso_dragging');hideMarquee();}
  let pendingExternalUrl='';
  function closeExternalNavDialog(){pendingExternalUrl='';externalNavDialog.classList.remove('open');externalNavDialog.setAttribute('aria-hidden','true');}
  function openExternalNavDialog(url){
    pendingExternalUrl=String(url||'');externalNavDialog.querySelector('.url').textContent=pendingExternalUrl;externalNavDialog.querySelector('.url').title=pendingExternalUrl;externalNavDialog.classList.add('open');externalNavDialog.setAttribute('aria-hidden','false');
  }
  externalNavDialog.querySelector('[data-action=cancel]').onclick=function(e){e.preventDefault();e.stopPropagation();closeExternalNavDialog();};
  externalNavDialog.querySelector('[data-action=inspect]').onclick=function(e){e.preventDefault();e.stopPropagation();const url=pendingExternalUrl;if(!url)return;closeExternalNavDialog();try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}setVwbLoading(true,'Inspecteur web');location.assign(localNavHref(externalModeUrl('inspect',url)));};
  externalNavDialog.querySelector('[data-action=browse]').onclick=function(e){e.preventDefault();e.stopPropagation();const url=pendingExternalUrl;if(!url)return;closeExternalNavDialog();try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}setVwbLoading(true,'Navigateur web');location.assign(localNavHref(externalModeUrl('browser',url)));};
  externalNavDialog.querySelector('[data-action=browser]').onclick=async function(e){e.preventDefault();e.stopPropagation();const url=pendingExternalUrl;if(!url)return;const result=await postJson(location.origin+'/__vwb/open-external',{url:url});if(result&&result.ok){closeExternalNavDialog();notice.textContent='✓ Site externe ouvert dans le navigateur système';}else{notice.textContent='Impossible d’ouvrir le site externe · '+((result&&result.error)||'erreur inconnue');}};
  externalNavDialog.addEventListener('pointerdown',function(e){if(e.target===externalNavDialog)closeExternalNavDialog();});

  // Les points de redimensionnement recouvrent parfois le contenu à faible
  // zoom. Ils ne doivent pas interrompre le survol du VRAI élément HTML.
  function isOverlayResizeHandle(el){return !!(el&&el.closest&&el.closest('#__vwb_box .h,#__vwb_box .edge'));}
  document.addEventListener('mouseover',function(e){if(!canInspect()||STATE.textEditing||STATE.dragging||STATE.resizing||STATE.menuResizing||(isBuilder(e.target)&&!isOverlayResizeHandle(vwbEventTarget(e))))return;STATE.gestureX=e.clientX;STATE.gestureY=e.clientY;syncHoverAt(e.clientX,e.clientY,isBuilder(e.target)?null:e.target);},true);
  document.addEventListener('mousemove',function(e){STATE.gestureX=e.clientX;STATE.gestureY=e.clientY;if(!canInspect()||STATE.menuResizing){clearHover();hideHoverInfo();return;}if(STATE.lassoPending&&!STATE.dragging&&!STATE.resizing){const dx=e.clientX-STATE.lassoStartX,dy=e.clientY-STATE.lassoStartY;if(!STATE.lassoActive&&Math.hypot(dx,dy)>=6){STATE.lassoActive=true;clearHover();hideGestureHint();}if(STATE.lassoActive){e.preventDefault();scheduleLasso(e.clientX,e.clientY);return;}}if(!STATE.dragging&&!STATE.resizing&&(!isBuilder(e.target)||isOverlayResizeHandle(vwbEventTarget(e))))syncHoverAt(e.clientX,e.clientY,isBuilder(e.target)?null:e.target);if((STATE.altHeld||STATE.shiftHeld)&&!STATE.dragging&&!STATE.resizing&&gestureHint.style.display!=='none')placeGestureHint(e.clientX,e.clientY);},true);
  document.addEventListener('mouseout',function(e){if(!isBuilder(e.target)&&e.target&&e.target.classList)e.target.classList.remove('__vwb_hover');if(!e.relatedTarget||(isBuilder(e.relatedTarget)&&!isOverlayResizeHandle(e.relatedTarget))){hideHoverInfo();clearHover();}},true);
  // Après défilement la souris ne bouge pas : recalculer la cible SOUS le curseur,
  // et non déplacer le contour bleu avec son ancien élément.
  let hoverScrollRaf=0;
  document.addEventListener('scroll',function(){
    if(hoverScrollRaf||!canInspect()||STATE.dragging||STATE.resizing||STATE.menuResizing||STATE.textEditing)return;
    hoverScrollRaf=requestAnimationFrame(function(){
      hoverScrollRaf=0;
      const x=STATE.gestureX,y=STATE.gestureY;
      if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=innerWidth||y<0||y>=innerHeight){clearHover();hideHoverInfo();return;}
      const top=document.elementFromPoint(x,y);
      if(isBuilder(top)&&!isOverlayResizeHandle(top)){clearHover();hideHoverInfo();return;}
      syncHoverAt(x,y,isBuilder(top)?null:top);
    });
  },true);
  // Freeze the native hit-test BEFORE focus, scroll anchoring or a zoom-driven
  // layout update can move the underlying form. A click uses this initial target
  // as long as the pointer itself has not moved significantly.
  let inspectPointerDown=null;
  document.addEventListener('pointerdown',function(e){
    inspectPointerDown=null;
    if(e.button!==0||!canInspect()||STATE.textEditing||STATE.menuResizing||isBuilder(e.target))return;
    const nativeTarget=e.composedPath?e.composedPath().find(node=>node&&node.nodeType===1&&!isBuilder(node)):e.target;
    inspectPointerDown={x:e.clientX,y:e.clientY,at:performance.now(),nativeTarget,
      candidates:pageCandidatesAt(e.clientX,e.clientY,nativeTarget)};
  },true);
  document.addEventListener('pointerdown',function(e){
    if(!canInspect()||STATE.textEditing||STATE.menuResizing||e.altKey||isBuilder(e.target)||e.button!==0||STATE.dragging||STATE.resizing)return;
    cancelLasso();STATE.lassoPending=true;STATE.lassoActive=false;STATE.lassoAllLevels=!!e.shiftKey;STATE.lassoAdditive=!!(e.ctrlKey||e.metaKey);
    STATE.lassoPointerId=e.pointerId;STATE.lassoStartX=e.clientX;STATE.lassoStartY=e.clientY;
  },true);
  document.addEventListener('pointermove',function(e){
    if(!STATE.lassoPending||STATE.lassoPointerId!==e.pointerId||STATE.dragging||STATE.resizing)return;
    const dx=e.clientX-STATE.lassoStartX,dy=e.clientY-STATE.lassoStartY;
    if(!STATE.lassoActive&&Math.hypot(dx,dy)>=6){
      STATE.lassoActive=true;document.documentElement.classList.add('__vwb_lasso_dragging');try{getSelection()?.removeAllRanges();}catch(_){}clearHover();hideHoverInfo();hideGestureHint();
      // Continuer de recevoir pointerup même si la souris quitte l'élément de départ.
      try{document.documentElement.setPointerCapture(e.pointerId);}catch(_){}
    }
    if(STATE.lassoActive){e.preventDefault();STATE.lassoAllLevels=!!e.shiftKey;STATE.lassoAdditive=!!(e.ctrlKey||e.metaKey);scheduleLasso(e.clientX,e.clientY);}
  },true);
  document.addEventListener('pointerup',function(e){
    if(!STATE.lassoPending||STATE.lassoPointerId!==e.pointerId)return;
    const wasActive=STATE.lassoActive,additive=!!(e.ctrlKey||e.metaKey);
    const r=marqueeRect(e.clientX,e.clientY),includeAll=!!e.shiftKey;
    // Calcul final synchrone : le RAF de prévisualisation peut être en retard.
    const picked=wasActive?elementsInMarquee(r,includeAll):[];
    cancelLasso();
    try{if(document.documentElement.hasPointerCapture(e.pointerId))document.documentElement.releasePointerCapture(e.pointerId);}catch(_){}
    if(!wasActive)return;
    e.preventDefault();e.stopPropagation();STATE.suppressNextClick=true;
    if(!picked.length){if(!additive)clearSelection('canvas');notice.textContent='Zone de sélection vide';return;}
    setSelectionElements(picked,{append:additive,primary:picked[picked.length-1]});
    notice.textContent=selectionTargets().length+' élément(s) sélectionné(s) · '+(includeAll?'Shift : parents + enfants':'priorité aux blocs parents')+(INSPECT_ONLY?' · lecture seule':' · édition CSS groupée');
  },true);
  document.addEventListener('pointercancel',function(e){if(STATE.lassoPending&&STATE.lassoPointerId===e.pointerId)cancelLasso();},true);
  addEventListener('blur',cancelLasso);
  // La prévisualisation change immédiatement si Shift est pressé/relâché
  // pendant le geste, même si la souris ne bouge pas.
  document.addEventListener('keydown',function(e){if(STATE.lassoActive&&e.key==='Shift'&&!e.repeat){STATE.lassoAllLevels=true;scheduleLasso(STATE.lassoX,STATE.lassoY);}},true);
  document.addEventListener('keyup',function(e){if(STATE.lassoActive&&e.key==='Shift'){STATE.lassoAllLevels=false;scheduleLasso(STATE.lassoX,STATE.lassoY);}},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&STATE.lassoActive){e.preventDefault();e.stopImmediatePropagation();cancelLasso();}},true);
  document.addEventListener('click',function(e){
    if(STATE.edit||INSPECT_ONLY||isBuilder(e.target)||e.defaultPrevented)return;
    const anchor=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!anchor)return;
    const raw=String(anchor.getAttribute('href')||'').trim();if(!raw||/^javascript:/i.test(raw))return;
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    let targetUrl='';try{targetUrl=new URL(raw,location.href).href;}catch(_){targetUrl=raw;}
    if(/^(mailto:|tel:)/i.test(raw))return;
    let parsed=null;try{parsed=new URL(targetUrl);}catch(_){}
    e.preventDefault();e.stopPropagation();
    if(parsed&&/^https?:$/.test(parsed.protocol)&&parsed.origin!==location.origin){openExternalNavDialog(parsed.href);return;}
    try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}
    setVwbLoading(true,'Chargement');location.assign(targetUrl);
  },true);
  document.addEventListener('click',function(e){
    // DEV.3 : priorité stricte au geste sur les contours, même si Chromium
    // recible le clic natif vers l'élément HTML sous le bord orange.
    if(isGuardedResizeClick(e)){
      STATE.suppressNextClick=false;
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    // V0.8.35: Alt sert exclusivement au déplacement, jamais à changer de cible.
    // Le clic peut encore arriver si le déplacement a été refusé ou interrompu.
    if(STATE.suppressNextClick||(STATE.edit&&e.altKey&&!isBuilder(e.target))||STATE.dragging||STATE.resizing){
      STATE.suppressNextClick=false;e.preventDefault();e.stopPropagation();return;
    }
    if(!canInspect()||STATE.menuResizing||isBuilder(e.target))return;if(STATE.textEditing&&STATE.selected&&STATE.selected.contains(e.target))return;
    const frozen=inspectPointerDown;
    inspectPointerDown=null;
    const stable=!!(frozen&&performance.now()-frozen.at<2200&&
      Math.hypot(e.clientX-frozen.x,e.clientY-frozen.y)<8);
    e.preventDefault();e.stopPropagation();
    const target=e.shiftKey
      ?pageTargetAt(stable?frozen.x:e.clientX,stable?frozen.y:e.clientY,
        stable?frozen.nativeTarget:e.target,stable?frozen.candidates:null)
      :clickTargetAt(stable?frozen.x:e.clientX,stable?frozen.y:e.clientY,
        stable?frozen.nativeTarget:e.target,stable?frozen.candidates:null);
    if(!target){if(!e.shiftKey)clearSelection('canvas');notice.textContent='Canevas de page · aucune sélection. Glisse pour sélectionner dans toutes les directions · Shift + glissement : parents et enfants · Ctrl/Cmd + glissement : ajouter.';return;}
    select(target,{additive:e.shiftKey,toggle:e.shiftKey});
    if(INSPECT_ONLY)notice.textContent='🌐 Lecture seule · '+labelFor(target)+' sélectionné · inspection uniquement, aucune modification possible.';
    else if(STATE.selection.length>1)notice.textContent=STATE.selection.length+' éléments sélectionnés · ⇧ clic ajoute/retire · clic répété au même endroit remonte vers les parents.';
  },true);
  document.addEventListener('submit',function(e){if(!canInspect())return;e.preventDefault();e.stopPropagation();notice.textContent=INSPECT_ONLY?'Snapshot externe · formulaire neutralisé en lecture seule.':'Mode édition strict · envoi du formulaire bloqué. Désactive Édition pour tester la page normalement.';},true);
  document.addEventListener('focusin',function(e){if(!canInspect()||STATE.textEditing||isBuilder(e.target))return;const t=e.target;if(t&&t.matches&&t.matches('input,textarea,select,button,a,[contenteditable]')){try{t.blur();}catch(_){}}},true);
  document.addEventListener('dragstart',function(e){if(!canInspect()||isBuilder(e.target))return;e.preventDefault();},true);
  document.addEventListener('auxclick',function(e){if(!canInspect()||isBuilder(e.target))return;e.preventDefault();e.stopPropagation();},true);
  document.addEventListener('dblclick',function(e){
    if(!STATE.edit||isBuilder(e.target)||CONFIG.textEditOnDoubleClick===false)return;
    const hit=pageTargetAt(e.clientX,e.clientY,isBuilder(e.target)?null:e.target);
    const target=hit;
    if(!target || /^(img|input|textarea|select|video|audio|canvas|svg)$/i.test(target.tagName)) return;
    e.preventDefault();e.stopPropagation();STATE.clickCycle=null;select(target);startTextEdit(target);
  },true);

  function showBeforeGhost(kind){
    if(!STATE.selected)return;const r=pageOverlayRect(STATE.selected);STATE.beforeRect={left:r.left,top:r.top,width:r.width,height:r.height};beforeBox.classList.remove('fade');beforeBox.style.display='block';beforeBox.style.left=r.left+'px';beforeBox.style.top=r.top+'px';beforeBox.style.width=r.width+'px';beforeBox.style.height=r.height+'px';const tag=beforeBox.querySelector('.tag');tag.textContent='AVANT · '+Math.round(r.width)+' × '+Math.round(r.height)+' px'+(kind==='move'?' · position d’origine':' · taille d’origine');
  }
  function hideBeforeGhost(){if(beforeBox.style.display==='none')return;beforeBox.classList.add('fade');setTimeout(function(){beforeBox.style.display='none';beforeBox.classList.remove('fade');STATE.beforeRect=null;},150);}
  let groupMove=null,resizeGestureState=null,gesturePointerId=null,gestureCommitting=false;
  // Garde le point actif allumé pendant tout le drag, même lorsque le pointeur
  // quitte physiquement la poignée. Un bord plein illumine son point médian.
  let activeResizeHandle=null;
  // Une poignée latérale est un segment transparent : son point central doit
  // bénéficier du même feedback que les poignées d'angle, même loin du point.
  function resizeHandleDot(handle){
    const corner=handle?.dataset?.corner;
    return corner?box.querySelector('.h[data-corner="'+corner+'"]'):null;
  }
  function clearActiveResizeHandle(){
    box.querySelectorAll('.h.__vwb_handle_hot').forEach(function(dot){dot.classList.remove('__vwb_handle_hot');});
    activeResizeHandle=null;
  }
  function setActiveResizeHandle(sourceHandle){
    clearActiveResizeHandle();
    activeResizeHandle=resizeHandleDot(sourceHandle);
    if(activeResizeHandle)activeResizeHandle.classList.add('__vwb_handle_hot');
  }
  // DEV.3 : une poignée ou un bord orange est EXCLUSIVEMENT une zone de resize.
  // Même un clic immobile ne doit plus traverser vers l'élément HTML dessous.
  let resizeClickGuard=null;
  function guardElementResizeClick(x,y){
    resizeClickGuard={x,y,until:performance.now()+650};
  }
  // Le gestionnaire de sélection du document (chargé AVANT ce fragment)
  // consulte cette garde AVANT son propre hit-test. Le click ne peut donc pas
  // sélectionner une cible HTML avant d'être neutralisé.
  function isGuardedResizeClick(e){
    const g=resizeClickGuard;
    if(!g||performance.now()>g.until){resizeClickGuard=null;return false;}
    if(e.detail===0||isBuilder(e.target)||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return false;
    return Math.hypot(e.clientX-g.x,e.clientY-g.y)<=14;
  }
  // V0.8.33: capture une géométrie de référence immuable. On ne relit jamais
  // la taille finale depuis getComputedStyle pendant l'application du geste.
  function snapshotGesture(el){
    const cs=getComputedStyle(el),r=pageOverlayRect(el),zoom=pageZoom/100;
    const original={};['position','left','top','width','height','transition'].forEach(function(prop){original[prop]={value:el.style.getPropertyValue(prop),priority:el.style.getPropertyPriority(prop)};});
    const dimension=function(prop,fallback){const n=parseFloat(typeof cs.getPropertyValue==='function'?cs.getPropertyValue(prop):cs[prop]);return Number.isFinite(n)&&n>0?n:fallback;};
    return {el,position:cs.position||'static',left:parseFloat(cs.left)||0,top:parseFloat(cs.top)||0,
      width:dimension('width',r.width/zoom),height:dimension('height',r.height/zoom),
      minWidth:Math.max(12,parseFloat(cs.minWidth)||0),minHeight:Math.max(12,parseFloat(cs.minHeight)||0),
      rect:{left:r.left,top:r.top,width:r.width,height:r.height},
      // Les images, SVG et vidéos peuvent recalculer automatiquement l'autre axe.
      // L'axe orthogonal doit rester fixe lorsqu'une poignée latérale est utilisée.
      replaced:/^(IMG|VIDEO|CANVAS|SVG|IFRAME)$/.test(el.tagName),styleOriginallyAbsent:!el.hasAttribute('style'),original};
  }
  function restoreGestureEntries(entries){
    (entries||[]).forEach(function(item){
      Object.keys(item.original).forEach(function(prop){const old=item.original[prop];if(old.value)item.el.style.setProperty(prop,old.value,old.priority);else item.el.style.removeProperty(prop);});
      // Le preview ne doit pas laisser un attribut style="" sur un élément qui
      // n'en avait pas avant le geste, sans effacer les autres styles du site.
      if(item.styleOriginallyAbsent&&item.el.style.length===0)item.el.removeAttribute('style');
    });
  }
  // Calcul pur des dimensions. Un seul axe est modifié par une poignée latérale.
  function gestureResizeGeometry(item,corner,dx,dy,zoom){
    const factor=zoom/100||1,left=corner.includes('l'),top=corner.includes('t');
    const horizontal=/[lr]/.test(corner),vertical=/[tb]/.test(corner);
    // Ne jamais laisser le côté manipulé traverser le côté opposé.
    // Une borne dans les unités CSS conserve le même résultat à tout zoom.
    const minWidth=Math.max(12,Number(item.minWidth)||0);
    const minHeight=Math.max(12,Number(item.minHeight)||0);
    const width=horizontal?Math.max(minWidth,item.width+(left?-dx:dx)/factor):item.width;
    const height=vertical?Math.max(minHeight,item.height+(top?-dy:dy)/factor):item.height;
    return {width,height,horizontal,vertical,left: left?item.left+(item.width-width):item.left,
      top:top?item.top+(item.height-height):item.top,fromLeft:left,fromTop:top};
  }
  function gestureResizeChanges(item,corner,g){
    const changes=[];
    if(g.horizontal)changes.push({property:'width',value:g.width+'px'});
    if(g.vertical)changes.push({property:'height',value:g.height+'px'});
    // Une dimension auto sur un élément remplacé dépend de l'autre dimension.
    // La figer uniquement si l'utilisateur tire une poignée sur UN axe.
    if(item.replaced&&g.horizontal&&!g.vertical)changes.push({property:'height',value:item.height+'px'});
    if(item.replaced&&g.vertical&&!g.horizontal)changes.push({property:'width',value:item.width+'px'});
    if(g.fromLeft||g.fromTop){
      changes.push({property:'position',value:item.position==='static'?'relative':item.position});
      if(g.fromLeft)changes.push({property:'left',value:g.left+'px'});
      if(g.fromTop)changes.push({property:'top',value:g.top+'px'});
    }
    return changes;
  }
  function applyGesturePreview(item,changes){
    // Aucune transition animée du site pendant le drag. La transition
    // d'origine est restaurée après le rafraîchissement CSS atomique.
    item.el.style.setProperty('transition','none','important');
    changes.forEach(function(change){item.el.style.setProperty(change.property,change.value,'important');});
  }
  function gestureSelectionRoots(){
    const all=selectionTargets().filter(el=>document.contains(el)&&el!==document.body&&el!==document.documentElement);
    return all.filter(el=>!all.some(other=>other!==el&&other.contains(el)));
  }
  function makeGestureGhosts(kind){
    groupBefore.replaceChildren();groupBefore.classList.remove('fade');
    const elements=(kind==='move'?selectionTargets():[STATE.selected]);
    elements.forEach(function(el){if(!el||!document.contains(el))return;const r=pageOverlayRect(el);const ghost=document.createElement('div');ghost.className='ghost';
      ghost.style.left=r.left+'px';ghost.style.top=r.top+'px';ghost.style.width=r.width+'px';ghost.style.height=r.height+'px';groupBefore.appendChild(ghost);
    });
    groupBefore.classList.add('show');
    beforeBox.style.display='none';
  }
  function hideGestureGhosts(){
    if(!groupBefore.classList.contains('show'))return;
    groupBefore.classList.add('fade');setTimeout(function(){groupBefore.classList.remove('show','fade');groupBefore.replaceChildren();},165);
  }
  function gestureSource(){
    const sheets=collectStyleCandidates('__vwb_gesture__').sheets||[];
    const css=sheets.filter(function(s){return s.kind==='external'&&s.href;});
    return css.length?{kind:'external',href:css[css.length-1].href}:{kind:'html-style'};
  }
  function gestureUniqueSelector(el){
    if(!el||!document.contains(el))return '';
    // La sélection JS possède désormais un sélecteur de classe positionnel sûr
    // (V0.8.49). Les gestes doivent employer exactement la même stratégie.
    const candidates=el.hasAttribute('data-vwb-node')
      ? [uniqueSelector(el),stableDynamicSelector(el)]
      : [stableDynamicSelector(el),groupedDynamicSelector(el)];
    for(const selector of candidates){
      if(!selector)continue;
      try{if(document.querySelectorAll(selector).length===1&&document.querySelector(selector)===el)return selector;}
      catch(_){}
    }
    return '';
  }
  function rejectGesture(entries,message){
    // Même en cas de refus AVANT la requête /__vwb/gesture, les styles inline
    // temporaires doivent revenir à leur état exact (valeur ET priorité).
    restoreGestureEntries(entries);
    if(message)notice.textContent=message;
    refreshFields();updateBox();
    return false;
  }
  async function commitGesture(entries,label,previews){
    if(gestureCommitting)return rejectGesture(previews,'⚠ Un autre geste est encore en cours.');
    const items=[];
    for(const entry of entries){
      const selector=gestureUniqueSelector(entry.el);
      if(!selector)return rejectGesture(previews,'⚠ '+labelFor(entry.el)+' : sélecteur CSS non unique ; geste annulé.');
      items.push({selector,changes:entry.changes});
    }
    if(!items.length)return rejectGesture(previews);
    gestureCommitting=true;
    let saved=false,styleSynchronized=false,sourceKind='external';
    try{
      const source=gestureSource();sourceKind=source.kind;
      const result=await postJson('/__vwb/gesture',{items,source,label});
      markSelfVersion(result);syncHistoryButtons(result);
      if(!result.ok){notice.textContent='⚠ '+(result.error||'Impossible d’enregistrer le geste.');return false;}
      saved=true;
      notice.textContent='✓ '+label+' · '+items.length+' cible(s) · 1 étape Annuler';
      if(source.kind==='external'){
        // IMPORTANT : on garde la prévisualisation jusqu'à ce que la nouvelle
        // feuille CSS soit effectivement chargée. Jamais de retour avant save.
        await refreshExternalSheet(source.href,result.version);
      }else{
        // Le serveur retourne le texte exact du bloc CSS APRES l'écriture
        // (y compris formatOnSave). Le mettre à jour dans le document actif :
        // aucun reload de l'iframe, aucun console.clear(), état JS préservé.
        if(typeof result.gestureCssText==='string'){
          let style=document.head.querySelector('style[data-vwb-gesture-rules="1"]');
          if(!style){style=document.createElement('style');style.setAttribute('data-vwb-gesture-rules','1');document.head.appendChild(style);}
          style.textContent=result.gestureCssText;
          styleSynchronized=true;
        }else{
          notice.textContent='⚠ Geste enregistré ; synchronisation CSS indisponible (rafraîchissement manuel possible).';
        }
      }
      return true;
    }catch(error){
      notice.textContent='⚠ Geste non enregistré : '+String(error&&error.message||error);
      return false;
    }finally{
      // Désormais, le CSS externe ET le CSS intégré sont synchronisés dans
      // l'aperçu avant d'enlever les propriétés inline transitoires du geste.
      if(!saved||sourceKind==='external'||styleSynchronized){
        restoreGestureEntries(previews||[]);
        refreshFields();updateBox();
      }else if(previews&&previews.length){
        // Réponse inattendue : conserver temporairement la prévisualisation.
        // Pas de reload automatique pouvant vider la console du projet.
        setTimeout(function(){restoreGestureEntries(previews);refreshFields();updateBox();},1100);
      }
      gestureCommitting=false;
    }
  }
  function movePreview(dx,dy){
    if(!groupMove)return;
    groupMove.dx=dx;groupMove.dy=dy;
    const factor=pageZoom/100;
    groupMove.entries.forEach(function(item){
      applyGesturePreview(item,[{property:'position',value:item.position==='static'?'relative':item.position},{property:'left',value:(item.left+dx/factor)+'px'},{property:'top',value:(item.top+dy/factor)+'px'}]);
    });
    updateBox();
  }
  function startGestureBase(e,kind){
    const cs=getComputedStyle(STATE.selected),r=pageOverlayRect(STATE.selected);
    STATE.sx=e.clientX;STATE.sy=e.clientY;STATE.startLeft=parseFloat(cs.left)||0;STATE.startTop=parseFloat(cs.top)||0;
    STATE.startWidth=parseFloat(cs.width)||r.width/(pageZoom/100);STATE.startHeight=parseFloat(cs.height)||r.height/(pageZoom/100);
    STATE.startPosition=cs.position||'static';STATE.suppressNextClick=true;STATE.clickCycle=null;gesturePointerId=e.pointerId;makeGestureGhosts(kind);
  }
  box.querySelectorAll('.h,.edge').forEach(function(handle){
    handle.addEventListener('pointerenter',function(e){
      if(!box.classList.contains('__vwb_resize_interactive')||!STATE.selected)return;
      const dot=resizeHandleDot(handle);
      if(!STATE.resizing&&dot)dot.classList.add('__vwb_handle_hot');
      showGestureHint('↔','Redimensionner depuis le '+cornerName(handle.dataset.corner),e.clientX,e.clientY);
    });
    handle.addEventListener('pointerleave',function(){
      // Pendant un redimensionnement, la poignée active reste éclairée
      // même si le pointeur quitte son segment ou son point d'origine.
      if(STATE.resizing)return;
      const dot=resizeHandleDot(handle);if(dot)dot.classList.remove('__vwb_handle_hot');
      hideGestureHint();
    });
    handle.addEventListener('pointerdown',function(e){
      if(e.button!==0||!STATE.edit||STATE.textEditing||!STATE.selected||!canMutate()||gestureCommitting)return;
      e.preventDefault();e.stopPropagation();
      if(selectionTargets().length>1){notice.textContent='Redimensionnement réservé à un seul élément.';return;}
      if(gestureRootBlocked()){notice.textContent='Le canevas ne peut pas être redimensionné.';return;}
      if(!gestureUniqueSelector(STATE.selected)){
        notice.textContent='⚠ '+labelFor(STATE.selected)+' : sélecteur CSS non unique ; redimensionnement non démarré.';
        return;
      }
      guardElementResizeClick(e.clientX,e.clientY);
      startGestureBase(e,'resize');resizeGestureState=snapshotGesture(STATE.selected);STATE.resizing=true;STATE.resizeCorner=handle.dataset.corner||'br';
      box.classList.add('__vwb_resize_ready');setActiveResizeHandle(handle);try{handle.setPointerCapture(e.pointerId);}catch(_){}
      showGestureHint('↔','Redimensionnement · '+cornerName(STATE.resizeCorner),e.clientX,e.clientY);
    });
  });
  document.addEventListener('pointerdown',function(e){
    if(e.button!==0||!STATE.edit||STATE.textEditing||!e.altKey||e.shiftKey||!STATE.selected||gestureCommitting)return;
    // L'overlay orange peut recouvrir un élément très fin. Utiliser le vrai
    // hit-test de la page, sans accepter un clic sur les commandes VWB.
    if(isBuilder(e.target)&&!box.contains(e.target))return;
    // Ne JAMAIS recalculer la cible au pointage pour initier un déplacement.
    // Une zone recouverte, un titre très fin ou le calque orange peuvent donner
    // une cible différente de celle explicitement sélectionnée par l'utilisateur.
    const selectedHere=selectionTargets().some(function(el){
      if(!el||!document.contains(el))return false;
      const r=pageOverlayRect(el);
      return r.width>0&&r.height>0&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    });
    if(!selectedHere){
      // Alt+clic hors sélection ne doit pas cycler vers un autre élément.
      notice.textContent='Pour déplacer, commence le geste dans le cadre orange de la sélection.';
      return;
    }
    if(gestureRootBlocked()){e.preventDefault();e.stopPropagation();notice.textContent='Impossible de déplacer le canevas racine.';return;}
    const roots=gestureSelectionRoots();
    const unsupported=roots.find(el=>!gestureUniqueSelector(el));
    if(unsupported||!roots.length){
      e.preventDefault();e.stopPropagation();
      notice.textContent='⚠ '+(unsupported?labelFor(unsupported)+' : ':'')+'sélecteur CSS non unique ; déplacement non démarré.';
      return;
    }
    e.preventDefault();e.stopPropagation();STATE.altHeld=true;STATE.gestureX=e.clientX;STATE.gestureY=e.clientY;
    startGestureBase(e,'move');
    groupMove={entries:roots.map(snapshotGesture),dx:0,dy:0};STATE.dragging=true;
    document.documentElement.classList.remove('__vwb_alt_grab');
    document.documentElement.classList.add('__vwb_alt_dragging','__vwb_alt_move');
    STATE.selected.classList.add('__vwb_move_dragging');
    // La cible du geste est STATE.selected, pas le nouveau hit-test au pointeur.
    try{(e.target.setPointerCapture?e.target:STATE.selected).setPointerCapture(e.pointerId);}catch(_){}
    showGestureHint(IS_MAC?'⌥':'Alt','Déplacement · 0 × 0 px',e.clientX,e.clientY);
  },true);
  document.addEventListener('pointermove',function(e){
    if(!STATE.selected||gesturePointerId!==e.pointerId)return;
    if(e.pointerType==='mouse'&&e.buttons===0){void finishElementGesture(e);return;}
    STATE.gestureX=e.clientX;STATE.gestureY=e.clientY;
    const dx=e.clientX-STATE.sx,dy=e.clientY-STATE.sy;
    if(STATE.dragging){movePreview(dx,dy);showGestureHint(IS_MAC?'⌥':'Alt','Déplacement de '+selectionTargets().length+' élément(s) · '+Math.round(dx)+' × '+Math.round(dy)+' px',e.clientX,e.clientY);}
    if(STATE.resizing&&resizeGestureState){
      const item=resizeGestureState,c=STATE.resizeCorner||'br';
      const g=gestureResizeGeometry(item,c,dx,dy,pageZoom);
      item.previewGeometry=g;
      applyGesturePreview(item,gestureResizeChanges(item,c,g));
      const r=pageOverlayRect(item.el);
      updateBox();showGestureHint('↔',cornerName(c)+' · '+Math.round(r.width)+' × '+Math.round(r.height)+' px',e.clientX,e.clientY);
    }
  },true);
  async function finishElementGesture(e){
    if(gesturePointerId!==e.pointerId)return;
    gesturePointerId=null;
    document.documentElement.classList.remove('__vwb_alt_dragging');
    if(STATE.dragging){
      STATE.dragging=false;if(STATE.selected)STATE.selected.classList.remove('__vwb_move_dragging');
      const move=groupMove;groupMove=null;
      if(move){
        const entries=move.entries.map(function(item){return{el:item.el,changes:[{property:'position',value:item.position==='static'?'relative':item.position},{property:'left',value:(item.left+move.dx/(pageZoom/100))+'px'},{property:'top',value:(item.top+move.dy/(pageZoom/100))+'px'}]};});
        hideGestureGhosts();
        if(Math.hypot(move.dx,move.dy)>=2)await commitGesture(entries,entries.length>1?'Déplacement multiple':'Déplacement visuel',move.entries);
        else restoreGestureEntries(move.entries);
      }
      hideGestureHint();refreshFields();updateBox();syncGestureAffordance();
    }
    if(STATE.resizing&&resizeGestureState){
      const item=resizeGestureState,c=STATE.resizeCorner||'br';
      const g=item.previewGeometry;
      const changes=g?gestureResizeChanges(item,c,g):[];
      const changed=!!g&&(Math.abs(g.width-item.width)>=1||Math.abs(g.height-item.height)>=1||Math.abs(g.left-item.left)>=1||Math.abs(g.top-item.top)>=1);
      // Garder la zone protégée jusqu'au clic natif de pointerup, même si le
      // cadre a changé de position sous le pointeur.
      guardElementResizeClick(e.clientX,e.clientY);
      STATE.resizing=false;STATE.resizeCorner='';resizeGestureState=null;clearActiveResizeHandle();hideGestureGhosts();
      if(changed)await commitGesture([{el:item.el,changes}], 'Redimensionnement visuel',[item]);
      else restoreGestureEntries([item]);
      hideGestureHint();refreshFields();updateBox();syncGestureAffordance();
    }
  }
  document.addEventListener('pointerup',finishElementGesture,true);
  window.addEventListener('pointerup',finishElementGesture,true);
  document.addEventListener('pointercancel',function(e){if(gesturePointerId!==e.pointerId)return;gesturePointerId=null;if(groupMove)restoreGestureEntries(groupMove.entries);if(resizeGestureState)restoreGestureEntries([resizeGestureState]);groupMove=null;resizeGestureState=null;STATE.dragging=false;STATE.resizing=false;STATE.resizeCorner='';clearActiveResizeHandle();document.documentElement.classList.remove('__vwb_alt_dragging','__vwb_alt_grab');hideGestureGhosts();hideGestureHint();updateBox();},true);
  addEventListener('blur',function(){if(!STATE.dragging&&!STATE.resizing)return;if(groupMove)restoreGestureEntries(groupMove.entries);if(resizeGestureState)restoreGestureEntries([resizeGestureState]);groupMove=null;resizeGestureState=null;gesturePointerId=null;STATE.dragging=false;STATE.resizing=false;clearActiveResizeHandle();document.documentElement.classList.remove('__vwb_alt_dragging','__vwb_alt_grab');hideGestureGhosts();updateBox();});
  addEventListener('scroll',updateBox,true);addEventListener('resize',function(){updateBox();updateTextbar();});

  document.addEventListener('selectionchange',function(){if(STATE.textEditing&&!linkPanel.classList.contains('open')){captureTextRange();updateTextbar();syncTextFormatButtons();}});
  document.addEventListener('keyup',function(e){if(STATE.textEditing&&!isBuilder(e.target))syncTextFormatButtons();},true);
  document.addEventListener('input',function(e){if(STATE.textEditing&&STATE.selected&&STATE.selected.contains(e.target))syncTextFormatButtons();},true);

  // DEV.9 — Réapparition discrète des options à chaque changement réel d'onglet.
  // L'animation du cadre de sélection (DEV.8) reste entièrement indépendante :
  // aucune animation quand un champ est simplement rafraîchi ou modifié.
  function animateCategoryFields(previousTab,nextTab){
    const forward='__vwb_tab_fields_in_forward';
    const backward='__vwb_tab_fields_in_backward';
    fields.classList.remove(forward,backward);
    if(!fields.children.length||root.classList.contains('collapsed')||root.classList.contains('__vwb_narrow'))return;
    if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const order=Array.from(tabs.querySelectorAll('button[data-tab]')).map(function(b){return b.dataset.tab;});
    const before=order.indexOf(previousTab),after=order.indexOf(nextTab);
    // Redémarrage propre en cas de clics rapides, même sur la même timeline CSS.
    void fields.offsetWidth;
    fields.classList.add(before>=0&&after>=0&&after<before?backward:forward);
  }
  fields.addEventListener('animationend',function(e){
    if(e.target===fields&&e.animationName.indexOf('__vwb_tab_fields_in_')===0){
      fields.classList.remove('__vwb_tab_fields_in_forward','__vwb_tab_fields_in_backward');
    }
  });
  function setTab(name,options){
    options=options||{};
    if(STATE.tab===name&&!options.force&&fields.children.length)return;
    const previousTab=STATE.tab;
    const changed=previousTab!==name;
    fields.classList.remove('__vwb_tab_fields_in_forward','__vwb_tab_fields_in_backward');
    STATE.tab=name;
    try{sessionStorage.setItem('__vwb_tab',name);}catch(_){}
    tabs.querySelectorAll('button[data-tab]').forEach(function(b){
      b.classList.toggle('active',b.dataset.tab===name);
    });
    // Animation du contour bleu maintenue, sans modifier l'ordre des catégories.
    positionCategorySelectionIndicator(changed);
    renderFields();
    if(changed)animateCategoryFields(previousTab,name);
  }

  const SEARCH_ALIASES = {
    'width':'largeur taille horizontal redimensionner', 'height':'hauteur taille vertical redimensionner', 'min-width':'largeur minimum', 'max-width':'largeur maximum', 'min-height':'hauteur minimum', 'max-height':'hauteur maximum',
    'background':'fond arriere plan', 'background-color':'fond couleur arriere plan', 'background-image':'image gradient degrade fond', 'color':'couleur texte',
    'margin':'marge exterieure espace', 'padding':'marge interieure espace', 'gap':'espacement espace ecart', 'border-radius':'arrondi coins radius', 'border':'bordure contour',
    'box-shadow':'ombre boite effet', 'text-shadow':'ombre texte', 'font-family':'police typo typographie', 'font-size':'taille texte typo', 'font-weight':'gras graisse texte',
    'justify-content':'centrer horizontal repartition axe principal', 'align-items':'centrer vertical aligner axe transversal', 'place-items':'centrer grid aligner',
    'position':'placement positionnement', 'top':'haut position', 'right':'droite position', 'bottom':'bas position', 'left':'gauche position', 'z-index':'profondeur dessus dessous calque',
    'transform':'transformation deplacer rotation echelle', 'translate':'deplacer translation', 'rotate':'rotation tourner', 'scale':'echelle zoom taille',
    'transition':'transition animation fluide', 'animation':'animation mouvement', 'opacity':'opacite transparence', 'display':'affichage flex grid bloc inline',
    'overflow':'debordement scroll masquer', 'cursor':'curseur souris pointer', 'grid-template-columns':'colonnes grid grille', 'grid-template-rows':'lignes grid grille',
    'text-align':'alignement texte centrer gauche droite', 'text-decoration':'souligner barre decoration texte', 'text-transform':'majuscule minuscule casse',
    'object-fit':'image video ajuster contenu', 'object-position':'image video position contenu', 'aspect-ratio':'ratio proportion format',
    'pointer-events':'clic interaction pointeur', 'user-select':'selection texte interaction', 'scroll-snap-type':'scroll aimantation snap', 'touch-action':'tactile geste interaction'
  };
  const SEARCH_HTML_ITEMS = [
    ['tag','Balise','Changer le type de balise HTML.','tag element html'],['text','Texte simple','Modifier directement le texte de l’élément.','texte contenu ecrire'],['id','ID','Identifiant HTML de l’élément.','identifiant selecteur'],['class','Classes','Classes CSS de l’élément.','classe selecteur'],
    ['title','title','Attribut title.','infobulle html'],['href','href','Destination d’un lien.','lien url'],['src','src','Source d’une image, vidéo ou ressource.','source url image'],['alt','alt','Texte alternatif.','accessibilite image'],['name','name','Nom de contrôle ou donnée.','formulaire'],['value','value','Valeur HTML.','formulaire'],['type','type','Type de contrôle ou bouton.','input formulaire'],['placeholder','placeholder','Texte indicatif d’un champ.','input formulaire'],
    ['target','Target','Cible d’ouverture d’un lien.','lien nouvel onglet blank'],['rel','Rel','Relation du lien ou de la ressource.','lien securite noopener'],['role','Role','Rôle ARIA de l’élément.','aria accessibilite'],['aria-label','aria-label','Nom accessible de l’élément.','aria accessibilite'],['tabindex','tabindex','Ordre de navigation clavier.','clavier focus accessibilite'],['contenteditable','contenteditable','Autorise l’édition du contenu.','edition texte'],['draggable','draggable','Autorise le glisser-déposer HTML.','drag glisser'],['loading','loading','Stratégie de chargement.','lazy eager image'],['decoding','decoding','Décodage des images.','image async'],['dir','dir','Direction du texte.','rtl ltr'],['spellcheck','spellcheck','Correction orthographique.','orthographe'],['autocomplete','Autocomplete','Autocomplétion des formulaires.','formulaire suggestion'],['referrerpolicy','referrerpolicy','Politique de référent HTTP.','securite lien'],
    ['__custom_attr','Attribut personnalisé','Ajouter ou supprimer n’importe quel attribut HTML.','data aria attribut libre'],['__duplicate','Dupliquer l’élément','Créer une copie de l’élément sélectionné.','copier clone'],['__delete','Supprimer l’élément','Supprimer l’élément sélectionné.','effacer delete retirer']
  ];
  // Attributs HTML supplémentaires présents dans le panneau, indexés sans doublon.
  ['accesskey','autocapitalize','autocorrect','autofocus','enterkeyhint','hidden','inert','inputmode','lang','translate','itemprop','itemid','itemscope','itemtype','itemref','popover','popovertarget','popovertargetaction','virtualkeyboardpolicy','writingsuggestions','aria-hidden','aria-expanded','aria-controls','aria-describedby','aria-labelledby','aria-live','aria-current','aria-selected','aria-checked','aria-required','aria-invalid','aria-pressed','aria-haspopup','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','download','hreflang','media','crossorigin','fetchpriority','sizes','srcset','width','height','min','max','step','minlength','maxlength','pattern','required','readonly','disabled','multiple','accept','capture','form','for','rows','cols','rowspan','colspan','scope','open','controls','loop','muted','autoplay','poster','preload','playsinline','datetime','cite','start','reversed','wrap','enctype','method','action','novalidate','sandbox','allow','allowfullscreen'].forEach(function(key){if(!SEARCH_HTML_ITEMS.some(function(row){return row[0]===key;}))SEARCH_HTML_ITEMS.push([key,key,'Attribut HTML '+key+'.','html attribut '+key]);});
  const SEARCH_SPECIAL_ITEMS = [
    {category:'Avancé',key:'raw',label:'CSS libre',description:'Écrire n’importe quelle propriété et valeur CSS.',aliases:'propriete personnalisee custom css avance'},
    {category:'Avancé',key:'selector',label:'Sélecteur ciblé',description:'Voir le sélecteur CSS actuellement ciblé.',aliases:'selecteur css'},
    {category:'Avancé',key:'source',label:'Source automatique',description:'Voir le fichier source choisi pour les modifications.',aliases:'fichier ligne source'},
    {category:'Avancé',key:'inner',label:'HTML interne — édition code',description:'Modifier le HTML interne de l’élément.',aliases:'innerhtml code contenu'},
    {category:'Modifs',key:'undo',label:'Annuler',description:'Annuler la dernière modification VWB.',aliases:'undo retour arriere historique'},
    {category:'Modifs',key:'redo',label:'Rétablir',description:'Rétablir la modification suivante.',aliases:'redo retour avant historique'},
    {category:'Modifs',key:'source-last',label:'Voir la dernière modification',description:'Ouvrir la dernière zone modifiée dans le code.',aliases:'source fichier historique'},
    {category:'Modifs',key:'history',label:'Historique des modifications',description:'Lister toutes les modifications VWB de la session.',aliases:'modifs changements historique journal'}
  ];
  let SEARCH_INDEX_CACHE=null;
  function normalizeSearchText(value){return String(value==null?'':value).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[_-]+/g,' ').replace(/[^a-z0-9.%#]+/g,' ').trim();}
  function searchInitial(category){const c=normalizeSearchText(category);return c?(c==='listes table'?'LT':c.slice(0,2).toUpperCase()):'CSS';}
  function buildSearchIndex(){
    if(SEARCH_INDEX_CACHE)return SEARCH_INDEX_CACHE;
    const out=[];
    Object.keys(GROUPS).forEach(function(category){if(category==='Favoris')return;(GROUPS[category]||[]).forEach(function(def){
      const prop=def[0],label=def[1],desc=FIELD_DESCRIPTIONS[prop]||('Propriété CSS '+prop+'.');
      const options=[].concat(SUGGESTIONS[prop]||[],STRICT_ENUMS[prop]||[],NUMERIC[prop]&&NUMERIC[prop].keywords||[]).slice(0,24).join(' ');
      out.push({kind:'css',category:category,prop:prop,key:category+'|'+prop,label:label,description:desc,aliases:(SEARCH_ALIASES[prop]||'')+' '+options});
    });});
    SEARCH_HTML_ITEMS.forEach(function(x){out.push({kind:'html',category:'HTML',key:'HTML|'+x[0],htmlKey:x[0],label:x[1],description:x[2],aliases:x[3]||''});});
    SEARCH_SPECIAL_ITEMS.forEach(function(x){out.push({kind:'special',category:x.category,key:x.category+'|'+x.key,specialKey:x.key,label:x.label,description:x.description,aliases:x.aliases||''});});
    out.forEach(function(item){item.normLabel=normalizeSearchText(item.label);item.normProp=normalizeSearchText(item.prop||item.htmlKey||item.specialKey||'');item.normCategory=normalizeSearchText(item.category);item.normDescription=normalizeSearchText(item.description);item.normAliases=normalizeSearchText(item.aliases);item.haystack=[item.normLabel,item.normProp,item.normCategory,item.normDescription,item.normAliases].join(' ');});
    SEARCH_INDEX_CACHE=out;return out;
  }
  function fuzzyTokenScore(token,text){
    if(!token||!text)return 0;if(text.indexOf(token)>=0)return 18;
    const words=text.split(' ');let best=0;
    words.forEach(function(word){if(!word)return;if(word.indexOf(token)===0)best=Math.max(best,15);let qi=0,gaps=0;for(let i=0;i<word.length&&qi<token.length;i++){if(word[i]===token[qi])qi++;else if(qi>0)gaps++;}if(qi===token.length)best=Math.max(best,Math.max(4,12-gaps));});return best;
  }
  function scoreSearchItem(item,query){
    const q=normalizeSearchText(query);if(!q)return 1;
    const tokens=q.split(' ').filter(Boolean);let score=0,matchedTokens=0;
    if(item.normLabel===q)score+=220;else if(item.normLabel.indexOf(q)===0)score+=130;else if(item.normLabel.indexOf(q)>=0)score+=92;
    if(item.normProp===q)score+=210;else if(item.normProp.indexOf(q)===0)score+=124;else if(item.normProp.indexOf(q)>=0)score+=88;
    if(item.normCategory===q)score+=96;else if(item.normCategory.indexOf(q)===0)score+=48;else if(item.normCategory.indexOf(q)>=0)score+=30;
    if(item.haystack.indexOf(q)>=0)score+=34;
    for(let i=0;i<tokens.length;i++){
      const t=tokens[i];let ts=0;
      if(item.normLabel.indexOf(t)>=0)ts=Math.max(ts,52);
      if(item.normProp.indexOf(t)>=0)ts=Math.max(ts,50);
      if(item.normCategory.indexOf(t)>=0)ts=Math.max(ts,30);
      if(item.normAliases.indexOf(t)>=0)ts=Math.max(ts,40);
      if(item.normDescription.indexOf(t)>=0)ts=Math.max(ts,24);
      if(!ts)ts=fuzzyTokenScore(t,item.haystack);
      if(ts){matchedTokens++;score+=ts;}
    }
    if(tokens.length>1&&matchedTokens<tokens.length)return -1;
    if(tokens.length===1&&matchedTokens===0&&score<=0)return -1;
    if(item.category===STATE.tab)score+=8;
    if(item.kind==='css'&&STATE.selected){const a=propertyApplicability(item.prop);score+=a.active?4:-3;}
    return score>0?score:-1;
  }
  function recentSearchKeys(){try{const a=JSON.parse(localStorage.getItem('__vwb_search_recent')||'[]');return Array.isArray(a)?a.slice(0,10):[];}catch(_){return[];}}
  function rememberSearchItem(item){try{const a=recentSearchKeys().filter(function(k){return k!==item.key;});a.unshift(item.key);localStorage.setItem('__vwb_search_recent',JSON.stringify(a.slice(0,10)));}catch(_){}}
  function currentSearchValue(item){
    if(!STATE.selected)return'';
    if(item.kind==='css'){const preview=STATE.preview[item.prop];if(preview!==undefined)return preview;const cached=cachedAuthoredValue(item.prop);if(cached&&cached.value)return cached.value;return safeComputed(STATE.selected,item.prop);}
    if(item.kind==='html'){
      if(item.htmlKey==='tag')return STATE.selected.tagName.toLowerCase();if(item.htmlKey==='text')return directText(STATE.selected);if(item.htmlKey==='class')return [].slice.call(STATE.selected.classList).filter(function(c){return !c.startsWith('__vwb_');}).join(' ');if(item.htmlKey==='__custom_attr'||item.htmlKey==='__duplicate'||item.htmlKey==='__delete')return'';return STATE.selected.getAttribute(item.htmlKey)||'';
    }
    return'';
  }
  function searchItemState(item){
    if(item.kind==='css'){const a=propertyApplicability(item.prop);return a;}
    if(item.kind==='html'&&!STATE.selected)return{active:false,reason:'Sélectionne d’abord un élément.'};
    if(item.kind==='html'&&STATE.selected&&HTML_SCOPED_ATTRIBUTES[item.htmlKey]&&!HTML_SCOPED_ATTRIBUTES[item.htmlKey].split(',').includes(STATE.selected.tagName.toLowerCase()))return{active:false,reason:'Attribut HTML non applicable à cette balise. Types : '+HTML_SCOPED_ATTRIBUTES[item.htmlKey].replace(/,/g,', ')+'.'};
    if(item.kind==='special'&&item.category==='Avancé'&&!STATE.selected&&item.specialKey==='inner')return{active:false,reason:'Sélectionne d’abord un élément.'};
    return{active:true,reason:''};
  }
  function collectSearchMatches(){
    const q=searchInput.value.trim(),all=buildSearchIndex(),filters=STATE.searchCategories;let scored=[];
    if(!q){
      const categoryOrder=new Map(Object.keys(GROUPS).map(function(cat,idx){return[cat,idx];}));
      all.forEach(function(item){scored.push({item:item,score:1});});
      scored.sort(function(a,b){
        const ca=categoryOrder.has(a.item.category)?categoryOrder.get(a.item.category):999;
        const cb=categoryOrder.has(b.item.category)?categoryOrder.get(b.item.category):999;
        return ca-cb||a.item.label.localeCompare(b.item.label)||String(a.item.prop||a.item.htmlKey||'').localeCompare(String(b.item.prop||b.item.htmlKey||''));
      });
    }else{
      all.forEach(function(item){const score=scoreSearchItem(item,q);if(score>=0)scored.push({item:item,score:score});});
      scored.sort(function(a,b){return b.score-a.score||a.item.category.localeCompare(b.item.category)||a.item.label.localeCompare(b.item.label);});
    }
    const excluded=STATE.searchExcludedCategories;if(filters.size)scored=scored.filter(function(x){return filters.has(x.item.category)&&!excluded.has(x.item.category);});else if(excluded.size)scored=scored.filter(function(x){return !excluded.has(x.item.category);});
    return scored;
  }
  function saveSearchCategoryFilters(){try{sessionStorage.setItem('__vwb_search_included',JSON.stringify(Array.from(STATE.searchCategories)));sessionStorage.setItem('__vwb_search_excluded',JSON.stringify(Array.from(STATE.searchExcludedCategories)));}catch(_){}}
  function renderSearchFilters(scored){
    const counts=new Map(),q=searchInput.value.trim();buildSearchIndex().forEach(function(item){if(!q||scoreSearchItem(item,q)>=0)counts.set(item.category,(counts.get(item.category)||0)+1);});searchFilters.innerHTML='';
    const allBtn=document.createElement('button');allBtn.textContent='Toutes'+(STATE.searchExcludedCategories.size?' · −'+STATE.searchExcludedCategories.size:'');allBtn.classList.toggle('active',STATE.searchCategories.size===0&&STATE.searchExcludedCategories.size===0);allBtn.title='Réinitialiser les filtres de catégories';allBtn.onclick=function(){STATE.searchCategories.clear();STATE.searchExcludedCategories.clear();saveSearchCategoryFilters();STATE.searchActiveIndex=0;renderSearch();};searchFilters.appendChild(allBtn);
    Object.keys(GROUPS).forEach(function(cat){const count=counts.get(cat)||0;const b=document.createElement('button');const included=STATE.searchCategories.has(cat),excluded=STATE.searchExcludedCategories.has(cat);b.textContent=(excluded?'− ':included?'✓ ':'')+cat+(count?' · '+count:'');b.classList.toggle('active',included);b.classList.toggle('excluded',excluded);b.title=excluded?'Exclue des résultats · clic : neutre':included?'Incluse explicitement · clic : exclure':'Neutre · clic : inclure';b.onclick=function(){if(!included&&!excluded){STATE.searchCategories.add(cat);STATE.searchExcludedCategories.delete(cat);}else if(included){STATE.searchCategories.delete(cat);STATE.searchExcludedCategories.add(cat);}else{STATE.searchExcludedCategories.delete(cat);STATE.searchCategories.delete(cat);}saveSearchCategoryFilters();STATE.searchActiveIndex=0;renderSearch();};searchFilters.appendChild(b);});
  }
  function searchGhostLabel(item){if(!item)return'';return item.kind==='css'?(item.label+' · '+item.prop):item.label;}
  function updateSearchGhost(){
    if(!searchGhost)return;const q=searchInput.value||'';const item=STATE.searchMatches[STATE.searchActiveIndex];
    if(!STATE.searchOpen||!q.trim()||!item){searchGhost.textContent='';return;}
    searchGhost.innerHTML='';const prefix=document.createElement('span');prefix.className='prefix';prefix.textContent=q;const hint=document.createElement('span');hint.className='hint';hint.textContent='  → '+searchGhostLabel(item);searchGhost.appendChild(prefix);searchGhost.appendChild(hint);
  }
  function animateSearchMorph(){
    searchList.classList.remove('morphing');void searchList.offsetWidth;searchList.classList.add('morphing');setTimeout(function(){searchList.classList.remove('morphing');},190);
    searchSummary.classList.remove('bump');void searchSummary.offsetWidth;searchSummary.classList.add('bump');setTimeout(function(){searchSummary.classList.remove('bump');},190);
  }
  function renderSearch(){
    if(!STATE.searchOpen){updateSearchGhost();return;}placeSearchPanel();const allScored=collectSearchMatches();const query=searchInput.value.trim();
    const preFilter=(function(){const saved=new Set(STATE.searchCategories);STATE.searchCategories.clear();const v=collectSearchMatches();STATE.searchCategories=saved;return v;})();
    renderSearchFilters(preFilter);
    const matches=allScored.map(function(x){return x.item;});STATE.searchMatches=matches;if(STATE.searchActiveIndex>=matches.length)STATE.searchActiveIndex=Math.max(0,matches.length-1);
    searchSummary.textContent=(query?'« '+query+' » · ':'')+allScored.length+' résultat'+(allScored.length>1?'s':'')+(query?'':' · toutes les options');searchList.innerHTML='';
    if(!matches.length){const empty=document.createElement('div');empty.id='__vwb_search_empty';empty.innerHTML='<b>Aucun résultat</b>Essaie un nom CSS, un terme français, une catégorie ou une action HTML.';searchList.appendChild(empty);updateSearchGhost();animateSearchMorph();return;}
    matches.forEach(function(item,index){const a=searchItemState(item),row=document.createElement('div');row.className='__vwb_search_result'+(index===STATE.searchActiveIndex?' active':'')+(a.active?'':' inactive');row.dataset.index=String(index);row.style.animationDelay=Math.min(index,10)*12+'ms';
      const icon=document.createElement('div');icon.className='__vwb_search_icon';icon.textContent=searchInitial(item.category);row.appendChild(icon);
      const main=document.createElement('div');main.className='__vwb_search_main';const line=document.createElement('div');line.className='__vwb_search_line';const label=document.createElement('span');label.className='__vwb_search_label';label.textContent=item.label;line.appendChild(label);if(item.kind==='css'){const prop=document.createElement('span');prop.className='__vwb_search_prop';prop.textContent=item.prop;line.appendChild(prop);}main.appendChild(line);const desc=document.createElement('div');desc.className='__vwb_search_desc';desc.textContent=a.active?item.description:(a.reason||item.description);main.appendChild(desc);row.appendChild(main);
      const meta=document.createElement('div');meta.className='__vwb_search_meta';const cat=document.createElement('span');cat.className='__vwb_search_cat';cat.textContent=item.category;meta.appendChild(cat);const value=currentSearchValue(item);if(value){const v=document.createElement('span');v.className='__vwb_search_value';v.textContent=value;v.title=value;meta.appendChild(v);}if(!a.active){const st=document.createElement('span');st.className='__vwb_search_state';st.textContent='indisponible';meta.appendChild(st);}row.appendChild(meta);
      row.onmouseenter=function(){STATE.searchActiveIndex=index;syncSearchActiveRow();};
      row.onclick=function(e){e.preventDefault();e.stopPropagation();STATE.searchActiveIndex=index;syncSearchActiveRow();activateSearchMatch(index);};
      searchList.appendChild(row);
    });
    updateSearchGhost();animateSearchMorph();
  }
  function syncSearchActiveRow(){searchList.querySelectorAll('.__vwb_search_result').forEach(function(r){r.classList.toggle('active',Number(r.dataset.index)===STATE.searchActiveIndex);});const row=searchList.querySelector('.__vwb_search_result.active');if(row)row.scrollIntoView({block:'nearest'});updateSearchGhost();}
  function moveSearchSelection(delta){if(!STATE.searchMatches.length)return;STATE.searchActiveIndex=(STATE.searchActiveIndex+delta+STATE.searchMatches.length)%STATE.searchMatches.length;syncSearchActiveRow();}
  function focusSearchTarget(item){
    let target=null;
    if(item.kind==='css')target=fields.querySelector('label[data-field-prop="'+item.prop+'"]');
    else if(item.kind==='html'){
      if(item.htmlKey==='__custom_attr')target=fields.querySelector('#__vwb_attr_name');else if(item.htmlKey==='__duplicate')target=fields.querySelector('#__vwb_dup');else if(item.htmlKey==='__delete')target=fields.querySelector('#__vwb_del');else target=fields.querySelector('[data-html="'+item.htmlKey+'"]');if(target&&target.closest)target=target.closest('label')||target;
    }else if(item.kind==='special'){
      if(item.specialKey==='raw')target=fields.querySelector('#__vwb_raw_prop');else if(item.specialKey==='selector')target=fields.querySelector('label input[readonly]');else if(item.specialKey==='source')target=fields.querySelectorAll('label input[readonly]')[1]||null;else if(item.specialKey==='inner')target=fields.querySelector('textarea[data-html="inner"]');else if(item.specialKey==='undo')target=fields.querySelector('#__vwb_hist_undo');else if(item.specialKey==='redo')target=fields.querySelector('#__vwb_hist_redo');else if(item.specialKey==='source-last')target=fields.querySelector('#__vwb_hist_source');else if(item.specialKey==='history')target=fields.querySelector('#__vwb_history_list');
    }
    if(!target)return;const hi=target.closest&&target.closest('label')||target;hi.classList.add('__vwb_search_focus');try{hi.scrollIntoView({behavior:'smooth',block:'center'});}catch(_){hi.scrollIntoView();}setTimeout(function(){hi.classList.remove('__vwb_search_focus');},3250);const control=hi.matches&&hi.matches('input,select,textarea,button')?hi:hi.querySelector&&hi.querySelector('input:not(:disabled),select:not(:disabled),textarea:not(:disabled),button:not(:disabled)');if(control)try{control.focus({preventScroll:true});}catch(_){control.focus();}
  }
  let searchReadOnlyTimer=0;
  function showReadOnlySearchHint(anchor,message){
    if(!anchor)return;
    const text=message||'Mode édition OFF · active Édition ON pour accéder à cette option.';
    // Une infobulle ancrée au résultat ; pas de sélection ni de clic transmis.
    const tooltip=actionTooltip;hideActionTooltip();
    tooltip.textContent=text;tooltip.classList.add('show');
    const r=anchor.getBoundingClientRect(),tw=tooltip.offsetWidth||270,th=tooltip.offsetHeight||35;
    tooltip.style.left=Math.round(Math.max(8,Math.min(innerWidth-tw-8,r.left+(r.width-tw)/2)))+'px';
    tooltip.style.top=Math.round(r.top>th+12?r.top-th-7:Math.min(innerHeight-th-8,r.bottom+7))+'px';
    clearTimeout(searchReadOnlyTimer);searchReadOnlyTimer=setTimeout(function(){if(actionTooltip.textContent===text)hideActionTooltip();},1900);
  }
  function activateSearchMatch(index){const item=STATE.searchMatches[index];if(!item)return;
    if(!STATE.edit&&!INSPECT_ONLY){
      // Mode OFF : la recherche est consultative. Garder le résultat et la sélection en place.
      showReadOnlySearchHint(searchList.querySelector('.__vwb_search_result[data-index="'+index+'"]'));return;
    }
    const applicable=searchItemState(item);
    if(item.kind==='html'&&!applicable.active){showReadOnlySearchHint(searchList.querySelector('.__vwb_search_result[data-index="'+index+'"]'),applicable.reason);return;}rememberSearchItem(item);if(root.classList.contains('collapsed'))setCollapsed(false,true);setTab(item.category);closeSearch(false);setTimeout(function(){focusSearchTarget(item);},item.category==='Modifs'?260:120);}
  function placeSearchPanel(){if(!STATE.searchOpen)return;const r=searchControl.getBoundingClientRect(),w=Math.min(620,innerWidth-16);const left=Math.max(8,Math.min(innerWidth-w-8,r.right-w));const bottom=Math.max(8,innerHeight-r.top+8);const available=Math.max(210,r.top-16);searchPanel.style.width=w+'px';searchPanel.style.left=left+'px';searchPanel.style.bottom=bottom+'px';searchPanel.style.height=Math.min(520,available)+'px';searchPanel.style.maxHeight=Math.min(520,available)+'px';}
  function openSearch(options){options=options||{};hideActionTooltip();if(STATE.searchOpen){if(options.select!==false){searchInput.focus();}return;}STATE.searchOpen=true;searchControl.classList.add('open');searchToggle.classList.add('active');searchPanel.classList.add('open');if(!searchInput.value.trim())STATE.searchActiveIndex=0;placeSearchPanel();renderSearch();requestAnimationFrame(function(){searchInput.focus();if(options.select!==false&&!searchInput.value.trim())searchInput.select();});}
  function closeSearch(clearQuery){STATE.searchOpen=false;searchControl.classList.remove('open');searchToggle.classList.remove('active');searchPanel.classList.remove('open');searchGhost.textContent='';restoreActionTipIfHovered(searchToggle);if(clearQuery){searchInput.value='';try{sessionStorage.setItem('__vwb_search_query','');}catch(_){}searchControl.classList.remove('has-query');STATE.searchCategories.clear();STATE.searchMatches=[];STATE.searchActiveIndex=0;}else{searchControl.classList.toggle('has-query',!!searchInput.value.trim());}}
  function toggleSearch(){if(EXTERNAL_BROWSER)return;if(STATE.searchOpen)closeSearch(false);else openSearch({select:false});}
  function scheduleSearchRender(){if(STATE.searchFrame)cancelAnimationFrame(STATE.searchFrame);STATE.searchFrame=requestAnimationFrame(function(){STATE.searchFrame=0;renderSearch();});}

  function lockReadOnlyFields(){
    if(!INSPECT_ONLY)return;
    const banner=document.createElement('div');banner.className='full __vwb_read_mode';banner.innerHTML='<b>🌐 Snapshot externe · lecture seule</b><div style="margin-top:5px;color:var(--vwb-muted)">Inspection DOM et styles calculés uniquement. Les contrôles ci-dessous sont informatifs et ne peuvent pas modifier le site.</div>';fields.prepend(banner);
    fields.querySelectorAll('input,select,textarea,button').forEach(function(el){el.disabled=true;el.title=el.title||'Lecture seule · modification interdite sur un site externe';});
  }
  function renderFields(){
    syncCssContextControls();
    root.classList.toggle('__vwb_advanced_compact',STATE.tab==='Avancé'&&!!STATE.selected);
    // 0.8.9 : garder le DOM de Modifs intact pendant les sélections / clics du canevas.
    // L'historique est explicitement rechargé uniquement après une vraie modification.
    if(STATE.tab==='Modifs' && STATE.edit && !EXTERNAL_READONLY && (fields.querySelector('#__vwb_history_list')||fields.querySelector('.__vwb_history_loading')))return;
    fields.innerHTML='';notice.textContent='';
    if(EXTERNAL_BROWSER){fields.innerHTML='<div class="full __vwb_read_mode"><b>🌐 Site externe · navigateur en lecture seule</b><div style="margin-top:5px;color:var(--vwb-muted)">La page reste interactive dans un bac à sable séparé et VWB reste visible. Les outils d’édition et la sélection DOM sont désactivés dans ce mode. Clique sur <b>🌐 Navigateur</b> en haut pour passer au mode <b>🔎 Inspecteur</b>.</div></div>';return;}
    if(!STATE.edit&&!INSPECT_ONLY){fields.innerHTML='<div class="full __vwb_read_mode __vwb_read_hero"><div class="__vwb_read_icon">◉</div><h3>Mode lecture</h3><p>Tu peux utiliser ton site normalement. L’inspection visuelle et les modifications sont en pause.</p><button id="__vwb_read_resume" type="button">Activer l’édition</button></div>';fields.querySelector('#__vwb_read_resume').onclick=function(){setEditMode(true);};return;}
    if(INSPECT_ONLY&&!STATE.selected){fields.innerHTML='<div class="full __vwb_read_mode"><b>🔎 Site externe · inspecteur en lecture seule</b><div style="margin-top:5px;color:var(--vwb-muted)">Clique un élément de la page pour inspecter sa balise, ses parents/enfants, ses attributs, ses dimensions et ses styles calculés. Clique sur <b>🔎 Inspecteur</b> en haut pour revenir au mode navigateur.</div></div>';return;}
    // Group deletion must be visible in the CURRENT inspector tab, not hidden
    // behind an HTML tab switch. Keyboard Delete can be intercepted by an
    // actively focused CSS input, so provide a persistent explicit action.
    if(!INSPECT_ONLY&&STATE.selection&&STATE.selection.length>1&&STATE.tab!=='HTML'&&STATE.tab!=='Modifs'){
      const groupDelete=document.createElement('button');groupDelete.type='button';
      groupDelete.id='__vwb_multi_delete';groupDelete.className='__vwb_multi_delete_button full';
      groupDelete.textContent='Supprimer les '+STATE.selection.length+' éléments sélectionnés…';
      groupDelete.title='Demander confirmation avant de supprimer la sélection (une seule opération annulable)';
      groupDelete.onclick=function(e){e.preventDefault();e.stopPropagation();requestDeleteSelected('multi-panel');};
      fields.appendChild(groupDelete);
    }
    if(STATE.tab==='HTML'){renderHtmlFields();lockReadOnlyFields();return;}
    if(STATE.tab==='Avancé'){renderAdvancedFields();lockReadOnlyFields();return;}
    if(STATE.tab==='Modifs'){if(INSPECT_ONLY){fields.innerHTML='<div class="full __vwb_read_mode"><b>Historique indisponible</b><div style="margin-top:5px;color:var(--vwb-muted)">Un snapshot externe ne crée aucune modification VWB.</div></div>';return;}return renderHistoryFields();}
    if(STATE.selection&&STATE.selection.length>1){const multi=document.createElement('div');multi.className='__vwb_context_banner';multi.innerHTML='<div class="text"><b>'+STATE.selection.length+' éléments sélectionnés</b><div style="color:var(--vwb-muted);margin-top:2px">Toute propriété CSS modifiée dans ce panneau est appliquée à chacun des éléments sélectionnés. Tous les éléments sélectionnés sont encadrés en orange ; le principal reste légèrement plus marqué.</div></div>';fields.appendChild(multi);}
    renderContextBanner();
    const defs=GROUPS[STATE.tab]||[];
    if(STATE.tab==='Favoris'){renderCssFavoriteFields(defs);}
    else defs.forEach(function(def){fields.appendChild(cssField(def[0],def[1]));});
    refreshFields();
    lockReadOnlyFields();
  }

  function renderCssFavoriteFields(defs){
    if(!defs.length){
      const empty=document.createElement('div');
      empty.className='__vwb_favorites_empty full';
      empty.innerHTML='<span class="__vwb_favorites_empty_star" aria-hidden="true">☆</span><strong>Aucun favori CSS</strong><span>Clique sur l’étoile à côté de !important dans une catégorie pour retrouver la propriété ici.</span>';
      fields.appendChild(empty);return;
    }
    // Les poignées et les flèches ne modifient que l'ordre GLOBAL des raccourcis CSS.
    // Aucune valeur CSS, règle source, sélection ni priorité !important n'est copiée.
    defs.forEach(function(def,index){
      const prop=def[0],lab=cssField(prop,def[1]);
      lab.classList.add('__vwb_favorite_item');lab.dataset.favoriteRow=prop;
      const sort=document.createElement('div');sort.className='__vwb_favorite_sort';
      const grip=document.createElement('button');grip.type='button';grip.className='__vwb_favorite_grip';
      grip.textContent='⠿';grip.title='Glisser pour réorganiser '+prop+' · flèches clavier pour déplacer';
      grip.setAttribute('aria-label','Réorganiser '+prop);grip.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');
      const up=document.createElement('button');up.type='button';up.className='__vwb_favorite_move';up.textContent='↑';
      up.title='Monter '+prop;up.setAttribute('aria-label',up.title);up.disabled=index===0;
      up.onclick=function(e){e.preventDefault();e.stopPropagation();moveCssFavorite(prop,CSS_FAVORITES.indexOf(prop)-1);};
      const down=document.createElement('button');down.type='button';down.className='__vwb_favorite_move';down.textContent='↓';
      down.title='Descendre '+prop;down.setAttribute('aria-label',down.title);down.disabled=index===defs.length-1;
      down.onclick=function(e){e.preventDefault();e.stopPropagation();moveCssFavorite(prop,CSS_FAVORITES.indexOf(prop)+1);};
      sort.appendChild(grip);sort.appendChild(up);sort.appendChild(down);lab.appendChild(sort);
      grip.addEventListener('keydown',function(e){
        if(e.key==='ArrowUp'||e.key==='ArrowDown'){
          e.preventDefault();e.stopPropagation();const next=Math.max(0,Math.min(CSS_FAVORITES.length-1,CSS_FAVORITES.indexOf(prop)+(e.key==='ArrowUp'?-1:1)));
          moveCssFavorite(prop,next);
          const focus=Array.from(fields.querySelectorAll('label[data-favorite-row]')).find(function(el){return el.dataset.favoriteRow===prop;});
          if(focus)focus.querySelector('.__vwb_favorite_grip')?.focus();
        }
      });
      grip.addEventListener('pointerdown',function(e){
        if(e.button!==0||e.isPrimary===false)return;
        e.preventDefault();e.stopPropagation();
        let hover=null,dragged=false,finished=false;
        const id=e.pointerId,startX=e.clientX,startY=e.clientY;
        function clear(){
          fields.querySelectorAll('.__vwb_favorite_drop_target,.__vwb_favorite_dragging').forEach(function(el){el.classList.remove('__vwb_favorite_drop_target','__vwb_favorite_dragging');});
        }
        function move(event){
          if(event.pointerId!==id||finished)return;
          if(!dragged&&Math.hypot(event.clientX-startX,event.clientY-startY)<5)return;
          dragged=true;lab.classList.add('__vwb_favorite_dragging');
          const under=document.elementFromPoint(event.clientX,event.clientY);
          const found=under&&under.closest?under.closest('label[data-favorite-row]'):null;
          if(hover)hover.classList.remove('__vwb_favorite_drop_target');
          hover=found&&fields.contains(found)&&found!==lab?found:null;
          if(hover)hover.classList.add('__vwb_favorite_drop_target');
        }
        function done(event,cancel){
          if(finished||event.pointerId!==id)return;finished=true;
          grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',end);grip.removeEventListener('pointercancel',abort);
          window.removeEventListener('keydown',escape,true);clear();
          try{grip.releasePointerCapture(id);}catch(_){}
          if(!cancel&&dragged&&hover){moveCssFavorite(prop,CSS_FAVORITES.indexOf(hover.dataset.favoriteRow));}
        }
        function end(event){event.preventDefault();event.stopPropagation();done(event,false);}
        function abort(event){done(event,true);}
        function escape(event){if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();done({pointerId:id},true);}}
        grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',abort);
        window.addEventListener('keydown',escape,true);
        try{grip.setPointerCapture(id);}catch(_){}
      });
      fields.appendChild(lab);
    });
  }

  // DEV.38 — Le bandeau Flex/Grid reflète aussi les changements de display
  // effectués sans changer d'onglet. Aucun champ n'est reconstruit ici : un
  // sélecteur ouvert, le focus et les modifications en cours sont préservés.
  function renderContextBanner(){
    const previous=fields.querySelector('[data-vwb-layout-banner]');
    if(!STATE.selected||(STATE.tab!=='Flex'&&STATE.tab!=='Grid')){
      if(previous)previous.remove();return;
    }
    const computed=safeComputed(STATE.selected,'display');
    const pending=Object.prototype.hasOwnProperty.call(STATE.preview,'display')
      ?stripImportant(STATE.preview.display).trim():'';
    const display=pending||computed;
    const flex=STATE.tab==='Flex';
    const applicable=flex?isFlexDisplay(display):isGridDisplay(display);
    if(applicable){if(previous)previous.remove();return;}
    const banner=previous||document.createElement('div');
    banner.className='__vwb_context_banner';
    banner.dataset.vwbLayoutBanner='1';
    const name=flex?'Flex':'Grid',value=flex?'flex':'grid';
    const text=flex?'Les propriétés de conteneur Flex sont grisées tant qu’il n’est pas Flex.':'Les propriétés de conteneur Grid sont grisées tant qu’il n’est pas Grid.';
    // Refaire le contenu uniquement quand le display change ; cela évite un
    // flash au rafraîchissement et conserve les contrôles du panneau.
    if(banner.dataset.display!==display||banner.dataset.layout!==name){
      banner.innerHTML='<div class="text"><b>'+name+' inactif</b><div style="color:var(--vwb-muted);margin-top:2px">Cet élément est actuellement <code>display: '+escapeUi(display||'block')+'</code>. '+text+'</div></div><button type="button">Passer en '+name+'</button>';
      banner.dataset.display=display;banner.dataset.layout=name;
      banner.querySelector('button').onclick=function(){if(previewCss('display',value))void commitCss('display',value);};
    }
    if(!previous){
      const firstField=fields.querySelector('label[data-field-prop]');
      if(firstField)fields.insertBefore(banner,firstField);else fields.appendChild(banner);
    }
  }

  function controlSpec(prop){
    if(COLOR_PROPS.has(prop))return{kind:'color'};
    if(NUMERIC[prop])return Object.assign({kind:'number'},NUMERIC[prop]);
    if(CHOICE_CUSTOM.has(prop))return{kind:'choice',options:(SUGGESTIONS[prop]||STRICT_ENUMS[prop]||[])};
    if(STRICT_ENUMS[prop])return{kind:'enum',options:STRICT_ENUMS[prop]};
    if(SUGGESTIONS[prop])return{kind:'choice',options:SUGGESTIONS[prop]};
    return{kind:'text'};
  }

  function cssField(prop,labelText){
    const spec=controlSpec(prop);
    const lab=document.createElement('label');lab.dataset.fieldProp=prop;lab.dataset.fieldKind=spec.kind;
    const title=document.createElement('span');title.className='__vwb_label_text';title.textContent=labelText;title.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();});title.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();});lab.appendChild(title);

    if(spec.kind==='enum')renderEnumControl(lab,prop,spec);
    else if(spec.kind==='choice')renderChoiceControl(lab,prop,spec);
    else if(spec.kind==='number')renderNumberControl(lab,prop,spec);
    else if(spec.kind==='color')renderColorControl(lab,prop,spec);
    else renderTextControl(lab,prop,spec);
    const priorityButton=document.createElement('button');
    priorityButton.type='button';priorityButton.className='__vwb_priority_btn';
    priorityButton.dataset.priorityProp=prop;priorityButton.textContent='!';
    priorityButton.setAttribute('aria-pressed','false');
    priorityButton.setAttribute('aria-label','Activer !important pour '+labelText);
    priorityButton.title='Activer ou désactiver !important sur cette propriété CSS (enregistré immédiatement dans le CSS).';
    priorityButton.addEventListener('pointerdown',function(e){e.stopPropagation();});
    priorityButton.addEventListener('click',async function(e){
      e.preventDefault();e.stopPropagation();
      if(priorityButton.disabled||!canMutate()||!STATE.selected)return;
      const info=authoredStyleInfo(prop);
      const nextPriority=info&&info.priority==='important'?'normal':'important';
      const value=info&&info.value!==''?info.value:safeComputed(STATE.selected,prop);
      if(!value||!cssValueSupported(prop,value)){
        notice.textContent='⚠ Impossible de définir !important sans valeur CSS valide pour '+prop;return;
      }
      priorityButton.disabled=true;
      try{await commitCss(prop,value,nextPriority);}finally{if(priorityButton.isConnected)refreshPropertyPriorityButton(lab,prop);}
    });
    lab.appendChild(priorityButton);
    const favoriteButton=document.createElement('button');
    favoriteButton.type='button';favoriteButton.className='__vwb_favorite_btn';
    favoriteButton.dataset.favoriteProp=prop;
    favoriteButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.36L12 16.47l-5.70 3 1.09-6.36-4.62-4.5 6.38-.93z"/></svg>';
    favoriteButton.addEventListener('pointerdown',function(e){e.stopPropagation();});
    favoriteButton.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();toggleCssFavorite(prop);});
    lab.appendChild(favoriteButton);
    const isFavorite=CSS_FAVORITES.includes(prop);
    favoriteButton.classList.toggle('active',isFavorite);
    favoriteButton.setAttribute('aria-pressed',isFavorite?'true':'false');
    favoriteButton.setAttribute('aria-label',(isFavorite?'Retirer ':'Ajouter ')+prop+(isFavorite?' des favoris':' aux favoris'));
    favoriteButton.title=(isFavorite?'Retirer':'Ajouter')+' '+prop+(isFavorite?' des favoris CSS':' aux favoris CSS');
    // Une propriété Flex/Grid inapplicable reste enregistrable dans les favoris.
    applyApplicability(lab,prop);
    return lab;
  }

  function escapeUi(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
  function safeComputed(el,prop){try{return getComputedStyle(el).getPropertyValue(prop).trim();}catch(e){return'';}}
  function isFlexDisplay(v){return v==='flex'||v==='inline-flex';}
  function isGridDisplay(v){return v==='grid'||v==='inline-grid';}
  function parentLayout(el){const p=el&&el.parentElement;if(!p)return{display:'',flex:false,grid:false};const d=safeComputed(p,'display');return{display:d,flex:isFlexDisplay(d),grid:isGridDisplay(d)};}
  function isReplacedElement(el){if(!el)return false;const tag=el.tagName.toLowerCase();if(REPLACED_TAGS.has(tag))return true;return tag==='input'&&String(el.type||'').toLowerCase()==='image';}
  function propertyApplicability(prop){
    if(!STATE.selected)return{active:false,reason:'Sélectionne d’abord un élément.'};
    if(prop==='display'||prop==='visibility'||prop==='opacity')return{active:true};
    // Les propositions expérimentales non reconnues par le navigateur sont affichées
    // mais explicitement désactivées, sans proposer une écriture CSS invalide.
    try{if(window.CSS&&CSS.supports&&!CSS.supports(prop,'initial'))return{active:false,reason:'Propriété CSS non prise en charge par ce moteur Chromium.'};}catch(_){}
    const el=STATE.selected,tag=el.tagName.toLowerCase(),display=safeComputed(el,'display'),parent=parentLayout(el);
    const flex=isFlexDisplay(display),grid=isGridDisplay(display);
    if(FLEX_CONTAINER_ONLY.has(prop)&&!flex)return{active:false,reason:'Actif seulement sur un conteneur Flex (display: flex / inline-flex).'};
    if(GRID_CONTAINER_ONLY.has(prop)&&!grid)return{active:false,reason:'Actif seulement sur un conteneur Grid (display: grid / inline-grid).'};
    if(FLEX_OR_GRID_CONTAINER.has(prop)&&!(flex||grid))return{active:false,reason:'Cette propriété agit sur un conteneur Flex ou Grid.'};
    if(FLEX_ITEM_ONLY.has(prop)&&!parent.flex)return{active:false,reason:'Cet élément doit être un enfant direct d’un conteneur Flex.'};
    if(GRID_ITEM_ONLY.has(prop)&&!parent.grid)return{active:false,reason:'Cet élément doit être un enfant direct d’un conteneur Grid.'};
    if(FLEX_OR_GRID_ITEM.has(prop)&&!(parent.flex||parent.grid))return{active:false,reason:'Cet élément doit être un item Flex ou Grid (son parent doit être Flex/Grid).'};
    if(REPLACED_ELEMENT_PROPS.has(prop)&&!isReplacedElement(el))return{active:false,reason:'Cette propriété vise surtout les éléments remplacés comme <img>, <video>, <iframe> ou <object>.'};
    if(LIST_PROPS.has(prop)&&!(LIST_TAGS.has(tag)||display==='list-item'))return{active:false,reason:'Cette propriété concerne les listes et éléments list-item.'};
    if(TABLE_PROPS.has(prop)&&!TABLE_TAGS.has(tag))return{active:false,reason:'Cette propriété est spécifique aux éléments de tableau.'};
    if(POSITION_OFFSET_PROPS.has(prop)&&safeComputed(el,'position')==='static')return{active:false,reason:'Top/right/bottom/left/inset n’ont d’effet qu’avec une position non statique.'};
    if(prop==='z-index'&&safeComputed(el,'position')==='static'&&!(parent.flex||parent.grid))return{active:false,reason:'z-index nécessite un élément positionné, ou un item Flex/Grid.'};
    if(prop==='vertical-align'&&!(/^(inline|inline-block|inline-flex|inline-grid|table-cell)$/.test(display)||tag==='td'||tag==='th'))return{active:false,reason:'vertical-align agit surtout sur les boîtes inline et les cellules de tableau.'};
    if(prop==='float'&&(parent.flex||parent.grid))return{active:false,reason:'float est ignoré sur un item Flex ou Grid.'};
    if(prop==='resize'){const ov=safeComputed(el,'overflow');if(ov==='visible'||ov==='clip')return{active:false,reason:'resize nécessite généralement un overflow différent de visible/clip.'};}
    if(prop==='scroll-snap-align'){const p=el.parentElement,st=p?safeComputed(p,'scroll-snap-type'):'';if(!st||st==='none')return{active:false,reason:'Le parent doit définir scroll-snap-type pour que cet alignement ait un effet.'};}
    return{active:true};
  }
  function applyApplicability(lab,prop){
    const a=propertyApplicability(prop);lab.classList.toggle('__vwb_field_inactive',!a.active);lab.dataset.applicable=a.active?'1':'0';
    lab.querySelectorAll('input,select,textarea,button').forEach(function(el){if(el.classList.contains('__vwb_favorite_btn')||el.closest('.__vwb_favorite_sort'))return;el.disabled=!a.active;});
    let note=lab.querySelector('.__vwb_applicability');
    if(!a.active){if(!note){note=document.createElement('span');note.className='__vwb_applicability';note.innerHTML='<span class="dot"></span><span class="why"></span>';lab.appendChild(note);}note.querySelector('.why').textContent=a.reason||'Sans effet dans le contexte actuel.';note.title=a.reason||'';lab.title=a.reason||'';}
    else{if(note)note.remove();lab.removeAttribute('title');}
  }
  function refreshApplicability(){fields.querySelectorAll('label[data-field-prop]').forEach(function(lab){applyApplicability(lab,lab.dataset.fieldProp);refreshPropertyPriorityButton(lab,lab.dataset.fieldProp);});}
  function refreshPropertyPriorityButton(lab,prop,authored){
    const button=lab.querySelector('.__vwb_priority_btn');if(!button)return;
    const info=authored===undefined?authoredStyleInfo(prop):authored;
    const active=!!(info&&info.priority==='important');
    const enabled=lab.dataset.applicable!=='0'&&canMutate()&&!!STATE.selected;
    button.disabled=!enabled;
    button.setAttribute('aria-pressed',active?'true':'false');
    button.setAttribute('aria-label',(active?'Désactiver':'Activer')+' !important pour '+prop);
    button.title=enabled
      ?(active?'Retirer !important de '+prop+' (enregistrer dans le CSS)':'Ajouter !important à '+prop+' (enregistrer dans le CSS)')
      :'Sélectionne un élément et une propriété CSS applicable.';
  }


  function stripImportant(value){return String(value==null?'':value).replace(/\s*!important\s*$/i,'').trim();}
  function cssValueSupported(prop,value){
    const v=stripImportant(value);
    if(v==='')return true;
    if(String(prop||'').startsWith('--'))return true;
    try{return !!(window.CSS&&CSS.supports&&CSS.supports(prop,v));}catch(e){return true;}
  }
  function supportedValues(prop,values){
    const out=[];const seen=new Set();
    (values||[]).forEach(function(v){v=String(v);if(seen.has(v))return;if(cssValueSupported(prop,v)){seen.add(v);out.push(v);}});
    return out;
  }
  function supportedUnits(prop,units){
    const out=[];const seen=new Set();
    (units||['']).forEach(function(unit){unit=String(unit);if(seen.has(unit))return;const probe=unit?('1'+unit):'1';if(cssValueSupported(prop,probe)){seen.add(unit);out.push(unit);}});
    return out.length?out:(units||['']);
  }
  function fieldLabelForProp(prop){return fields.querySelector('label[data-field-prop="'+String(prop)+'"]');}
  function setFieldValidation(prop,valid,message){
    const lab=fieldLabelForProp(prop);if(!lab)return;lab.classList.toggle('__vwb_field_invalid',!valid);
    let note=lab.querySelector('.__vwb_invalid_note');
    if(!valid){if(!note){note=document.createElement('span');note.className='__vwb_invalid_note';lab.appendChild(note);}note.textContent=message||'Valeur CSS invalide pour cette propriété.';note.title=note.textContent;}
    else if(note)note.remove();
  }
  function validateFieldValue(prop,value){
    const valid=cssValueSupported(prop,value);
    if(valid){STATE.invalidValues.delete(prop);setFieldValidation(prop,true,'');return true;}
    STATE.invalidValues.set(prop,String(value));setFieldValidation(prop,false,'« '+String(value)+' » n’est pas une valeur valide pour '+prop+'.');return false;
  }
  function elementScopeKey(){return [STATE.nodeId||('css:'+STATE.selector),STATE.pseudo||'',STATE.media||''].join('||');}
  function authoredCacheKey(prop){return elementScopeKey()+'||'+prop;}
  function rememberAuthoredValue(prop,value,source){
    const key=authoredCacheKey(prop);if(!key)return;
    const clean=stripImportant(value);
    if(clean===''){STATE.authoredCache.delete(key);return;}
    STATE.authoredCache.set(key,{value:clean,priority:/!important\s*$/i.test(String(value))?'important':'',source:source||null});
    if(source&&source.kind&&source.kind!=='inline'&&source.kind!=='html-style'&&(!source.sourceSelector||!selectorTouchesVwbUi(source.sourceSelector)))STATE.ruleSourceCache.set(elementScopeKey(),Object.assign({},source,{existing:true}));
  }
  function cachedAuthoredValue(prop){return STATE.authoredCache.get(authoredCacheKey(prop))||null;}
  function cachedRuleSource(){const source=STATE.ruleSourceCache.get(elementScopeKey())||null;if(source&&source.sourceSelector&&selectorTouchesVwbUi(source.sourceSelector))return null;return source;}


  let SMART_SELECT_ACTIVE=null;
  function smartUiRoots(){return [root,smartTooltip,actionTooltip,loadingTooltip,historyPopup,hoverInfo,vwbFab,consoleFab,consolePanel,searchPanel,crumbMenu,childExplorer,confirmDialog,externalNavDialog,textbar,linkShield,linkPanel,smartMenu,noticeBar].filter(Boolean);}
  function isVwbEditableTextTarget(target){return !!(target&&target.closest&&target.closest('input,textarea,[contenteditable="true"]'));}
  document.addEventListener('selectstart',function(e){if(isBuilder(e.target)&&!isVwbEditableTextTarget(vwbEventTarget(e))){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener('dragstart',function(e){if(isBuilder(e.target)){e.preventDefault();e.stopPropagation();}},true);
  window.addEventListener('resize',function(){if(childExplorer.classList.contains('open')){const anchor=root.querySelector('#__vwb_child_toggle');if(anchor)requestAnimationFrame(function(){placeChildExplorer(anchor);});else hideChildExplorer();}});
  function closeSmartMenu(refocus){
    if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.wrap)SMART_SELECT_ACTIVE.wrap.classList.remove('open');
    const btn=SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button;SMART_SELECT_ACTIVE=null;smartMenu.classList.remove('open');smartMenu.innerHTML='';smartMenu.style.left='';smartMenu.style.top='';smartMenu.style.bottom='';smartMenu.style.width='';smartMenu.style.maxHeight='';smartMenu.style.height='';
    if(refocus&&btn)try{btn.focus({preventScroll:true});}catch(_){try{btn.focus();}catch(__){}}
  }
  function positionSmartMenu(anchorEl){
    if(!anchorEl||!smartMenu.classList.contains('open'))return;
    const r=anchorEl.getBoundingClientRect(),pad=8,gap=6,active=SMART_SELECT_ACTIVE;
    const width=Math.max(190,Math.min(460,Math.max(r.width,smartMenu.scrollWidth||0)));
    const left=Math.max(pad,Math.min(innerWidth-width-pad,r.left));
    const below=Math.max(0,innerHeight-r.bottom-gap-pad),above=Math.max(0,r.top-gap-pad);
    const preferBelow=below>=170||below>=above;
    const available=Math.max(92,preferBelow?below:above),maxH=Math.min(360,available);
    const rows=active&&active.visible?active.visible.length:0;const searchH=active&&active.hideSearch?10:43;const desired=Math.min(maxH,Math.max(active&&active.hideSearch?46:82,searchH+Math.max(1,rows)*35+8));
    smartMenu.style.width=width+'px';smartMenu.style.left=left+'px';smartMenu.style.height=desired+'px';smartMenu.style.maxHeight=desired+'px';
    if(preferBelow){smartMenu.style.bottom='';smartMenu.style.top=Math.max(pad,Math.min(innerHeight-desired-pad,r.bottom+gap))+'px';}
    else{smartMenu.style.top='';smartMenu.style.bottom=Math.max(pad,Math.min(innerHeight-desired-pad,innerHeight-r.top+gap))+'px';}
  }
  function smartSearchText(value){return String(value==null?'':value).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();}
  function renderSmartMenuOptions(query){
    const active=SMART_SELECT_ACTIVE;if(!active||!active.listHost)return;
    const q=smartSearchText(query);active.query=String(query||'');active.listHost.innerHTML='';
    const filtered=active.items.filter(function(item){if(!q)return true;return smartSearchText(item.label).includes(q)||smartSearchText(item.value).includes(q);});
    if(!filtered.length){const empty=document.createElement('div');empty.className='__vwb_smart_empty';empty.textContent=active.emptyText||'Aucune option correspondante.';active.listHost.appendChild(empty);active.visible=[];active.activeIndex=-1;return;}
    active.visible=filtered;active.activeIndex=-1;
    filtered.forEach(function(item,index){const b=document.createElement('button');b.type='button';b.className='__vwb_smart_option'+(String(item.value)===String(active.current)?' selected':'');b.setAttribute('role','option');b.dataset.smartIndex=String(index);b.innerHTML='<span>'+escapeUi(item.label===''?'—':item.label)+'</span><span class="check">'+(String(item.value)===String(active.current)?'✓':'')+'</span>';b.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();});b.onclick=function(e){e.preventDefault();e.stopPropagation();active.onChoose(item.value);closeSmartMenu(true);};active.listHost.appendChild(b);});
  }
  function setSmartMenuActiveIndex(next){const active=SMART_SELECT_ACTIVE;if(!active||!active.visible||!active.visible.length)return;const max=active.visible.length-1;active.activeIndex=Math.max(0,Math.min(max,next));active.listHost.querySelectorAll('.__vwb_smart_option').forEach(function(b,i){b.classList.toggle('active',i===active.activeIndex);});const hit=active.listHost.querySelector('.__vwb_smart_option.active');if(hit)hit.scrollIntoView({block:'nearest'});}
  function filterActiveSmartMenu(query){const active=SMART_SELECT_ACTIVE;if(!active)return;if(active.searchInput&&document.activeElement!==active.searchInput)active.searchInput.value=String(query||'');renderSmartMenuOptions(query);requestAnimationFrame(function(){positionSmartMenu(active.button);});}
  function openSmartMenu(anchorEl,items,current,onChoose,owner,options){
    if(!anchorEl||anchorEl.disabled)return;options=options||{};closeSmartMenu(false);smartMenu.innerHTML='';
    const list=(items||[]).map(function(item){return typeof item==='object'?{value:String(item.value),label:String(item.label==null?item.value:item.label)}:{value:String(item),label:String(item)};});
    let search=null;if(!options.hideSearch){const searchWrap=document.createElement('div');searchWrap.className='__vwb_smart_search';search=document.createElement('input');search.type='text';search.autocomplete='off';search.spellcheck=false;search.placeholder=options.placeholder||'Rechercher une valeur…';search.setAttribute('aria-label','Rechercher dans les valeurs');searchWrap.appendChild(search);smartMenu.appendChild(searchWrap);}
    const listHost=document.createElement('div');listHost.className='__vwb_smart_list';listHost.setAttribute('role','listbox');smartMenu.appendChild(listHost);
    SMART_SELECT_ACTIVE={anchor:anchorEl,button:anchorEl,wrap:owner||null,items:list,current:String(current==null?'':current),onChoose:onChoose,listHost:listHost,searchInput:search,visible:[],activeIndex:-1,hideSearch:!!options.hideSearch,emptyText:options.emptyText||'Aucune valeur reconnue. Tu peux fermer la liste et saisir une valeur CSS personnalisée si la propriété l’accepte.'};
    if(owner)owner.classList.add('open');smartMenu.classList.add('open');
    const initialQuery=options.query==null?'':String(options.query);if(search)search.value=initialQuery;renderSmartMenuOptions(initialQuery);
    if(search){search.addEventListener('input',function(){renderSmartMenuOptions(search.value);requestAnimationFrame(function(){positionSmartMenu(anchorEl);});});
    search.addEventListener('keydown',function(e){const active=SMART_SELECT_ACTIVE;if(!active)return;if(e.key==='ArrowDown'){e.preventDefault();setSmartMenuActiveIndex(active.activeIndex<0?0:active.activeIndex+1);}else if(e.key==='ArrowUp'){e.preventDefault();setSmartMenuActiveIndex(active.activeIndex<0?Math.max(0,active.visible.length-1):active.activeIndex-1);}else if(e.key==='Enter'){if(active.activeIndex>=0&&active.visible[active.activeIndex]){e.preventDefault();active.onChoose(active.visible[active.activeIndex].value);closeSmartMenu(true);}}else if(e.key==='Escape'){e.preventDefault();closeSmartMenu(true);}});}
    requestAnimationFrame(function(){positionSmartMenu(anchorEl);if(search&&options.focusSearch!==false){try{search.focus({preventScroll:true});search.select();}catch(_){search.focus();}}});
  }
  function selectItems(select){return [].slice.call(select.options).filter(function(o){return !o.disabled;}).map(function(o){return{value:o.value,label:o.textContent||o.value};});}
  function syncSmartSelect(select){
    if(!select||!select.__vwbSmartButton)return;const btn=select.__vwbSmartButton,opt=select.options[select.selectedIndex];const val=btn.querySelector('.value');if(val)val.textContent=opt?(opt.textContent||opt.value):'—';btn.disabled=!!select.disabled;btn.title=select.title||'';
  }
  function upgradeSmartSelect(select){
    if(!select||select.dataset.vwbSmart==='1'||select.closest('#__vwb_smart_menu'))return;select.dataset.vwbSmart='1';
    const wrap=document.createElement('span');wrap.className='__vwb_smart_select'+(select.dataset.role==='unit'?' unit':'');
    const parent=select.parentNode;if(!parent)return;parent.insertBefore(wrap,select);wrap.appendChild(select);select.classList.add('__vwb_native_select_hidden');
    const btn=document.createElement('button');btn.type='button';btn.className='__vwb_smart_select_btn';btn.innerHTML='<span class="value"></span><span class="chev">▾</span>';wrap.appendChild(btn);select.__vwbSmartButton=btn;select.__vwbSmartWrap=wrap;
    btn.onclick=function(e){e.preventDefault();e.stopPropagation();if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===btn){closeSmartMenu(true);return;}openSmartMenu(btn,selectItems(select),select.value,function(v){select.value=String(v);syncSmartSelect(select);select.dispatchEvent(new Event('change',{bubbles:true}));},wrap);};
    select.addEventListener('change',function(){syncSmartSelect(select);});syncSmartSelect(select);
  }
  function upgradeAllSmartSelects(){root.querySelectorAll('select').forEach(upgradeSmartSelect);[linkPanel,childExplorer,confirmDialog,externalNavDialog].forEach(function(host){if(host)host.querySelectorAll('select').forEach(upgradeSmartSelect);});}
  function navHistoryItems(direction){const items=[];if(direction<0){for(let i=NAV.index-1;i>=0;i--){const entry=normalizedNavEntry(NAV.items[i]);if(!entry)continue;items.push({value:String(i),label:(entry.kind==='external'?(entry.mode==='browser'?'🌐 ':'🔎 '):'⌂ ')+(entry.label||entry.sourceHost||entry.url||'Page')});}}else{for(let i=NAV.index+1;i<NAV.items.length;i++){const entry=normalizedNavEntry(NAV.items[i]);if(!entry)continue;items.push({value:String(i),label:(entry.kind==='external'?(entry.mode==='browser'?'🌐 ':'🔎 '):'⌂ ')+(entry.label||entry.sourceHost||entry.url||'Page')});}}return items;}
  function openNavHistoryMenu(button,direction){if(!button||button.disabled)return;const items=navHistoryItems(direction);if(!items.length)return;openSmartMenu(button,items,'',function(v){const index=Number(v);if(Number.isInteger(index))goNavTo(index);},null,{hideSearch:true,focusSearch:false,emptyText:'Aucune destination.'});}
  function syncAllSmartSelects(){root.querySelectorAll('select[data-vwb-smart="1"]').forEach(syncSmartSelect);}
  const smartSelectObserver=new MutationObserver(function(mutations){let needsUpgrade=false;mutations.forEach(function(m){if(m.type==='childList')needsUpgrade=true;else if(m.type==='attributes'&&m.target&&m.target.tagName==='SELECT')syncSmartSelect(m.target);});if(needsUpgrade)requestAnimationFrame(upgradeAllSmartSelects);});
  smartSelectObserver.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
  upgradeAllSmartSelects();
  window.addEventListener('resize',function(){if(SMART_SELECT_ACTIVE)positionSmartMenu(SMART_SELECT_ACTIVE.button);});
  window.addEventListener('scroll',function(e){if(SMART_SELECT_ACTIVE&&!(e.target&&smartMenu.contains(e.target)))positionSmartMenu(SMART_SELECT_ACTIVE.button);},true);
  document.addEventListener('pointerdown',function(e){if(SMART_SELECT_ACTIVE&&!vwbEventInside(e,smartMenu)&&!(SMART_SELECT_ACTIVE.button&&vwbEventInside(e,SMART_SELECT_ACTIVE.button)))closeSmartMenu(false);},true);

  function selectorTouchesVwbUi(selector){
    let raw=String(selector||'').trim();if(!raw)return false;
    const roots=smartUiRoots();
    return raw.split(',').some(function(part){
      let probe=part.trim().replace(/::(before|after)/g,'').replace(/:(hover|focus|focus-visible|active|disabled)/g,'');if(!probe)return false;
      try{if(roots.some(function(host){return !!host&&(host.matches&&host.matches(probe)||host.querySelector&&host.querySelector(probe));}))return true;}catch(_){}
      // Les sélecteurs purement structurels/génériques (p, div span, *, [type=text]...)
      // peuvent toucher VWB aujourd'hui ou après l'ouverture d'un panneau. On ne les
      // modifie donc jamais directement : VWB écrit une règle canonique ciblée sur la page.
      if(/(^|[\s>+~])body(?=$|[\s>+~.#[:])/i.test(probe))return false;
      if(/#[w-]+|.[w-]+/.test(probe))return false;
      return true;
    });
  }

  function renderEnumControl(lab,prop,spec){
    const select=document.createElement('select');select.dataset.prop=prop;select.dataset.role='value';
    appendOptions(select,supportedValues(prop,spec.options.concat(GLOBAL_VALUES)),false);
    select.addEventListener('change',function(){previewCss(prop,select.value);commitCss(prop,select.value);});
    lab.appendChild(select);
    addHint(lab,'Choix CSS · liste fermée');
  }

  function renderChoiceControl(lab,prop,spec){
    const wrap=document.createElement('div');wrap.className='__vwb_control __vwb_choice_control';
    const select=document.createElement('select');select.dataset.prop=prop;select.dataset.role='choice';
    appendOptions(select,supportedValues(prop,[].concat(spec.options||[],GLOBAL_VALUES)),false);
    const customOpt=document.createElement('option');customOpt.value='__vwb_custom__';customOpt.textContent='Personnalisé…';select.appendChild(customOpt);
    const input=document.createElement('input');input.type='text';input.dataset.prop=prop;input.dataset.role='value';input.placeholder='Valeur CSS personnalisée';input.autocomplete='off';input.spellcheck=false;
    function setCustom(on){wrap.classList.toggle('custom',on);if(on)input.style.display='block';else input.style.display='none';}
    select.addEventListener('change',function(){if(select.value==='__vwb_custom__'){setCustom(true);input.focus();input.select();return;}setCustom(false);previewCss(prop,select.value);commitCss(prop,select.value);});
    input.addEventListener('input',function(){previewCss(prop,input.value);});
    input.addEventListener('change',function(){cancelScheduled(prop);commitCss(prop,input.value);});
    input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();input.blur();}});
    wrap.appendChild(select);wrap.appendChild(input);lab.appendChild(wrap);
    addHint(lab,'Choix guidés + mode Personnalisé pour conserver toute la syntaxe CSS.');
  }

  function renderTextControl(lab,prop,spec){
    const wrap=document.createElement('div');wrap.className='__vwb_control';
    const input=document.createElement('input');input.type='text';input.dataset.prop=prop;input.dataset.role='value';input.placeholder=prop;input.autocomplete='off';input.spellcheck=false;
    const suggestions=spec.kind==='suggest'&&spec.options&&spec.options.length?supportedValues(prop,spec.options.concat(GLOBAL_VALUES)):[];
    function openSuggestions(){if(!suggestions.length)return;if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===input)return;openSmartMenu(input,suggestions,input.value,function(v){input.value=String(v);previewCss(prop,input.value);commitCss(prop,input.value);},null,{focusSearch:false,query:'',placeholder:'Rechercher une valeur CSS…'});}
    if(suggestions.length){input.title='Saisie libre ou valeur proposée · clique pour parcourir/rechercher';input.addEventListener('focus',openSuggestions);input.addEventListener('click',function(e){e.stopPropagation();openSuggestions();});}
    input.addEventListener('input',function(){previewCss(prop,input.value);if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===input)filterActiveSmartMenu(input.value);});
    input.addEventListener('change',function(){cancelScheduled(prop);commitCss(prop,input.value);});
    input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();input.blur();}});
    wrap.appendChild(input);lab.appendChild(wrap);
    addHint(lab,spec.kind==='suggest'?'Suggestions VWB recherchables + saisie CSS libre validée':'Valeur CSS libre · calc(), var(), fonctions et valeurs multiples acceptées');
  }

  function renderColorControl(lab,prop){
    const wrap=document.createElement('div');wrap.className='__vwb_control __vwb_color_control';
    const text=document.createElement('input');text.type='text';text.dataset.prop=prop;text.dataset.role='value';text.placeholder='Couleur CSS';text.autocomplete='off';text.spellcheck=false;
    const picker=document.createElement('input');picker.type='color';picker.dataset.role='color-picker';picker.title='Sélecteur de couleur';
    text.addEventListener('input',function(){previewCss(prop,text.value);syncColorPicker(picker,text.value);});
    text.addEventListener('change',function(){cancelScheduled(prop);commitCss(prop,text.value);});
    picker.addEventListener('input',function(){text.value=picker.value;previewCss(prop,text.value);scheduleCommit(prop,text.value);});
    picker.addEventListener('change',function(){cancelScheduled(prop);commitCss(prop,text.value);});
    wrap.appendChild(text);wrap.appendChild(picker);lab.appendChild(wrap);
    addHint(lab,'HEX, RGB, HSL, HWB, LAB, LCH, OKLAB, OKLCH, var()…');
  }

  const HTML_SCOPED_ATTRIBUTES={
      href:'a,area,link,base',hreflang:'a,area,link',download:'a,area',target:'a,area,form,base',rel:'a,area,link,form',
      media:'link,source,style',crossorigin:'img,video,audio,script,link',fetchpriority:'img,script,link',
      sizes:'img,source,link',srcset:'img,source',width:'img,video,canvas,iframe,object,embed,input',height:'img,video,canvas,iframe,object,embed,input',
      min:'input,meter,progress',max:'input,meter,progress',step:'input',minlength:'input,textarea',maxlength:'input,textarea',
      pattern:'input',accept:'input',capture:'input',form:'button,fieldset,input,label,meter,object,output,progress,select,textarea',
      for:'label,output',rows:'textarea',cols:'textarea',rowspan:'td,th',colspan:'td,th',scope:'th',
      poster:'video',preload:'audio,video',datetime:'time,ins,del',cite:'blockquote,q,ins,del',start:'ol',
      enctype:'form',method:'form',action:'form',wrap:'textarea',sandbox:'iframe',allow:'iframe',
      popovertarget:'button,input',popovertargetaction:'button,input',inputmode:'input,textarea',enterkeyhint:'input,textarea',
      autocomplete:'input,textarea,form,select',virtualkeyboardpolicy:'input,textarea',writingsuggestions:'input,textarea'
    };

  function renderNumberControl(lab,prop,spec){
    const wrap=document.createElement('div');wrap.className='__vwb_control __vwb_numeric_control';
    const number=document.createElement('input');number.type='text';number.dataset.prop=prop;number.dataset.role='number';number.inputMode='decimal';number.autocomplete='off';number.spellcheck=false;number.placeholder='0, auto, calc(…)';

    const keywords=supportedValues(prop,[].concat(spec.keywords||[],GLOBAL_VALUES));
    if(keywords.length){
      number.title='Nombre libre ou valeur CSS spéciale · clique pour rechercher dans les propositions';
      const openKeywordMenu=function(){if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===number)return;openSmartMenu(number,keywords,number.value,function(v){number.value=String(v);syncUnitAvailability();previewCss(prop,standardValue());commitStandard();},null,{focusSearch:false,query:'',placeholder:'Rechercher : normal, auto, inherit…'});};
      number.addEventListener('focus',openKeywordMenu);
      number.addEventListener('click',function(e){e.stopPropagation();openKeywordMenu();});
    }

    const units=document.createElement('select');units.dataset.role='unit';units.title='Unité (utilisée seulement pour une valeur numérique)';
    appendOptions(units,supportedUnits(prop,spec.units||['']),true);if([].slice.call(units.options).some(function(o){return o.value===String(spec.unit||'');}))units.value=String(spec.unit||'');

    const raw=document.createElement('input');raw.type='text';raw.dataset.role='raw';raw.dataset.prop=prop;raw.placeholder='Valeur CSS avancée : calc(), var(), clamp()…';raw.autocomplete='off';raw.spellcheck=false;raw.style.display='none';
    const fx=document.createElement('button');fx.type='button';fx.className='__vwb_fx';fx.textContent='ƒx';fx.title='Mode CSS avancé : calc(), var(), clamp(), plusieurs valeurs…';

    const step=document.createElement('div');step.className='__vwb_step';
    const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.title='Décrémenter';
    const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.title='Incrémenter';step.appendChild(minus);step.appendChild(plus);

    function isSimpleNumber(v){return /^-?(?:\d+\.?\d*|\.\d+)$/.test(String(v||'').trim());}
    function standardValue(){const typed=String(number.value||'').trim();if(!typed)return'';return isSimpleNumber(typed)?typed+(units.value||''):typed;}
    function syncUnitAvailability(){const numeric=!number.value.trim()||isSimpleNumber(number.value);units.disabled=!numeric||lab.dataset.applicable==='0';step.classList.toggle('disabled',!numeric);minus.disabled=!numeric||lab.dataset.applicable==='0';plus.disabled=!numeric||lab.dataset.applicable==='0';}
    function previewStandard(){syncUnitAvailability();previewCss(prop,standardValue());if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===number)filterActiveSmartMenu(number.value);}
    function commitStandard(){const v=standardValue();if(v!=='')commitCss(prop,v);}

    number.addEventListener('input',previewStandard);
    number.addEventListener('change',function(){cancelScheduled(prop);commitStandard();});
    number.addEventListener('keydown',function(e){
      if((e.key==='ArrowUp'||e.key==='ArrowDown')&&isSimpleNumber(number.value)){e.preventDefault();adjustNumberControl(lab,prop,e.key==='ArrowUp'?1:-1,e);}
      if(e.key==='Enter'){e.preventDefault();number.blur();}
    });
    number.addEventListener('wheel',function(e){if(CONFIG.enableWheelAdjust!==false&&document.activeElement===number&&isSimpleNumber(number.value)){e.preventDefault();adjustNumberControl(lab,prop,e.deltaY<0?1:-1,e);}}, {passive:false});
    units.addEventListener('change',function(){if(number.value!==''&&isSimpleNumber(number.value)){previewStandard();commitStandard();}});
    minus.onclick=function(e){adjustNumberControl(lab,prop,-1,e);};plus.onclick=function(e){adjustNumberControl(lab,prop,1,e);};
    fx.onclick=function(){const rawMode=lab.dataset.rawMode!=='1';setNumericRawMode(lab,rawMode);if(rawMode){raw.value=currentFieldValue(lab);raw.focus();raw.select();}};
    raw.addEventListener('input',function(){previewCss(prop,raw.value);});
    raw.addEventListener('change',function(){cancelScheduled(prop);commitCss(prop,raw.value);});
    raw.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();raw.blur();}});

    wrap.appendChild(number);wrap.appendChild(units);wrap.appendChild(raw);wrap.appendChild(fx);wrap.appendChild(step);lab.appendChild(wrap);
    syncUnitAvailability();
    addHint(lab,'Valeur intelligente · nombre + unité ou auto/none/inherit… · ↑↓ / roulette / ± · ⇧ = ×10 · ⌥ = ÷10 · ƒx = CSS avancé');
  }

  function addHint(lab,text){const hint=document.createElement('span');hint.className='__vwb_hint';const p=lab.dataset.fieldProp;hint.textContent=(p&&FIELD_DESCRIPTIONS[p])||text;lab.appendChild(hint);}

  function appendOptions(select,values,unitMode){
    const seen=new Set();values.forEach(function(v){v=String(v);if(seen.has(v))return;seen.add(v);const o=document.createElement('option');o.value=v;o.textContent=unitMode&&v===''?'sans unité':v;select.appendChild(o);});
  }

  function setNumericRawMode(lab,on){
    lab.dataset.rawMode=on?'1':'0';
    const wrap=lab.querySelector('.__vwb_numeric_control');if(!wrap)return;
    ['number','unit'].forEach(function(role){const el=wrap.querySelector('[data-role="'+role+'"]');if(el)el.style.display=on?'none':'';});
    const step=wrap.querySelector('.__vwb_step');if(step)step.style.display=on?'none':'';
    const raw=wrap.querySelector('[data-role="raw"]');if(raw)raw.style.display=on?'':'none';
    const fx=wrap.querySelector('.__vwb_fx');if(fx)fx.classList.toggle('active',on);
  }

  function currentFieldValue(lab){
    if(lab.dataset.rawMode==='1'){const raw=lab.querySelector('[data-role="raw"]');return raw?raw.value:'';}
    const number=lab.querySelector('[data-role="number"]'),unit=lab.querySelector('[data-role="unit"]');
    if(number&&number.value!==''){const typed=number.value.trim();return /^-?(?:\d+\.?\d*|\.\d+)$/.test(typed)?typed+(unit?unit.value:''):typed;}
    const value=lab.querySelector('[data-role="value"]');return value?value.value:'';
  }

  function adjustNumberControl(lab,prop,direction,event){
    const spec=NUMERIC[prop];if(!spec)return;
    if(lab.dataset.rawMode==='1')setNumericRawMode(lab,false);
    const input=lab.querySelector('[data-role="number"]');if(!input)return;
    let num=parseFloat(input.value);if(!Number.isFinite(num))num=0;let mult=1;
    if(event&&event.shiftKey)mult=10;if(event&&event.altKey)mult=.1;
    num+=direction*(spec.step||1)*mult;if(Number.isFinite(spec.min))num=Math.max(spec.min,num);if(Number.isFinite(spec.max))num=Math.min(spec.max,num);
    const precision=Number.isFinite(spec.precision)?spec.precision:2;const factor=Math.pow(10,precision);num=Math.round(num*factor)/factor;
    input.value=String(num);const unit=lab.querySelector('[data-role="unit"]');const value=input.value+(unit?unit.value:'');previewCss(prop,value);scheduleCommit(prop,value);
  }

  function setFieldValue(lab,prop,value){
    value=String(value==null?'':value).trim();const kind=lab.dataset.fieldKind;
    if(kind==='enum'){
      const select=lab.querySelector('[data-role="value"]');if(!select)return;
      let opt=[].slice.call(select.options).find(function(o){return o.value===value;});
      const old=select.querySelector('option[data-current="1"]');if(old&&old.value!==value)old.remove();
      if(!opt&&value){opt=document.createElement('option');opt.value=value;opt.textContent=value;opt.dataset.current='1';select.appendChild(opt);}select.value=value;return;
    }
    if(kind==='choice'){
      const select=lab.querySelector('[data-role="choice"]'),input=lab.querySelector('[data-role="value"]'),wrap=lab.querySelector('.__vwb_choice_control');if(!select)return;
      const found=[].slice.call(select.options).some(function(o){return o.value===value&&o.value!=='__vwb_custom__';});
      if(found){select.value=value;if(wrap)wrap.classList.remove('custom');if(input){input.value=value;input.style.display='none';}}
      else{select.value='__vwb_custom__';if(wrap)wrap.classList.add('custom');if(input){input.value=value;input.style.display='block';}}
      return;
    }
    if(kind==='color'){
      const input=lab.querySelector('[data-role="value"]');if(input)input.value=value;const picker=lab.querySelector('[data-role="color-picker"]');if(picker)syncColorPicker(picker,value);return;
    }
    if(kind==='number'){
      const number=lab.querySelector('[data-role="number"]'),unit=lab.querySelector('[data-role="unit"]'),raw=lab.querySelector('[data-role="raw"]');
      const simple=value.match(/^(-?\d*\.?\d+)([a-z%]*)$/i);
      const sourceUnit=simple?(simple[2]||''):'';const unitAllowed=!unit||[].slice.call(unit.options).some(function(o){return o.value===sourceUnit;});
      if(simple&&cssValueSupported(prop,value)&&unitAllowed){
        setNumericRawMode(lab,false);number.value=simple[1];if(unit){unit.value=sourceUnit;unit.disabled=lab.dataset.applicable==='0';}lab.querySelectorAll('.__vwb_step button').forEach(function(b){b.disabled=lab.dataset.applicable==='0';});if(raw)raw.value=value;return;
      }
      if(value===''){setNumericRawMode(lab,false);number.value='';if(unit)unit.disabled=lab.dataset.applicable==='0';lab.querySelectorAll('.__vwb_step button').forEach(function(b){b.disabled=lab.dataset.applicable==='0';});if(raw)raw.value='';return;}
      if(!/[(),\s]/.test(value)&&cssValueSupported(prop,value)){
        setNumericRawMode(lab,false);number.value=value;if(unit)unit.disabled=true;lab.querySelectorAll('.__vwb_step button').forEach(function(b){b.disabled=true;});if(raw)raw.value=value;return;
      }
      setNumericRawMode(lab,true);if(raw)raw.value=value;return;
    }

    const input=lab.querySelector('[data-role="value"]');if(input)input.value=value;
  }

  function syncColorPicker(picker,value){
    const hex=colorToHex(value);if(hex)picker.value=hex;
  }
  function colorToHex(value){
    if(!value)return null;const direct=String(value).trim();if(/^#[0-9a-f]{6}$/i.test(direct))return direct.toLowerCase();if(/^#[0-9a-f]{3}$/i.test(direct))return '#'+direct.slice(1).split('').map(function(c){return c+c;}).join('').toLowerCase();
    const probe=document.createElement('span');probe.style.position='fixed';probe.style.left='-99999px';probe.style.color='';probe.style.color=direct;if(!probe.style.color)return null;document.documentElement.appendChild(probe);const rgb=getComputedStyle(probe).color;probe.remove();const m=rgb.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);if(!m)return null;return '#'+[1,2,3].map(function(i){return Math.max(0,Math.min(255,Math.round(parseFloat(m[i])))).toString(16).padStart(2,'0');}).join('');
  }

  function scheduleCommit(prop,value){cancelScheduled(prop);const t=setTimeout(function(){STATE.commitTimers.delete(prop);commitCss(prop,value);},220);STATE.commitTimers.set(prop,t);}
  function cancelScheduled(prop){const t=STATE.commitTimers.get(prop);if(t){clearTimeout(t);STATE.commitTimers.delete(prop);}}

  function renderMultiTargetHeader(kind){
    const targets=selectionTargets();
    const header=document.createElement('div');header.className='full __vwb_context_banner __vwb_multi_target_mode';
    header.innerHTML='<div class="text"><b>Mode plusieurs cibles · '+targets.length+' éléments</b><div style="color:var(--vwb-muted);margin-top:3px">Les opérations structurelles HTML ne doivent pas affecter accidentellement tout le groupe. Choisis un élément précis, ou travaille sur les styles CSS du groupe.</div></div>';
    fields.appendChild(header);
    const group=document.createElement('div');group.className='full __vwb_target_picker';
    const heading=document.createElement('div');heading.className='title';heading.textContent='Cibles sélectionnées · '+kind;group.appendChild(heading);
    targets.slice(0,80).forEach(function(el,index){const btn=document.createElement('button');btn.type='button';btn.textContent=(index+1)+'. '+labelFor(el)+(el===STATE.selected?' · principale':'');btn.title='Passer au mode cible unique pour cet élément';btn.addEventListener('click',function(){select(el);setTab(kind);});group.appendChild(btn);});
    fields.appendChild(group);
  }
  function renderMultiHtmlFields(){
    renderMultiTargetHeader('HTML');
    const info=document.createElement('div');info.className='full __vwb_multi_safe_note';info.textContent='Pour éditer le texte, dupliquer ou modifier les attributs, choisis une cible ci-dessus. Une suppression groupée exige une confirmation avant toute modification.';fields.appendChild(info);
    const groupDelete=document.createElement('button');groupDelete.type='button';groupDelete.id='__vwb_multi_delete';groupDelete.className='__vwb_multi_delete_button';groupDelete.textContent='Supprimer les '+selectionTargets().length+' éléments sélectionnés…';groupDelete.title='Demander confirmation et supprimer le groupe en une seule opération annulable';
    groupDelete.onclick=function(){requestDeleteSelected('multi-panel');};fields.appendChild(groupDelete);
    const css=document.createElement('button');css.type='button';css.className='__vwb_multi_css_button';css.textContent='Modifier les propriétés CSS du groupe';css.onclick=function(){setTab('Essentiel');};fields.appendChild(css);
  }
  function renderMultiAdvancedFields(){
    renderMultiTargetHeader('Avancé');
    const info=document.createElement('div');info.className='full __vwb_multi_safe_note';info.textContent='Mode groupe : les propriétés CSS suivantes sont appliquées à toutes les cibles. Le HTML interne et les sélecteurs individuels restent accessibles en choisissant une cible au-dessus.';fields.appendChild(info);
    const raw=document.createElement('div');raw.className='full';raw.innerHTML='<div class="__vwb_raw_group"><label>Propriété CSS<input id="__vwb_raw_prop" placeholder="ex. opacity"></label><label>Valeur CSS<input id="__vwb_raw_value" placeholder="ex. 0.8"></label><button id="__vwb_raw_apply">Appliquer au groupe</button></div>';fields.appendChild(raw);
    raw.querySelector('#__vwb_raw_apply').onclick=function(){const prop=raw.querySelector('#__vwb_raw_prop').value.trim(),value=raw.querySelector('#__vwb_raw_value').value;if(prop)commitCss(prop,value);};
  }
  function renderHtmlFields(){
    if(selectionTargets().length>1){renderMultiHtmlFields();return;}
    if(!STATE.selected){
      fields.innerHTML='<div class="__vwb_empty_state"><div><div class="icon">&lt;/&gt;</div><h3>Aucun élément HTML sélectionné</h3><p>Clique directement sur un contenu visible dans la page, ou utilise le fil d’Ariane pour choisir volontairement un conteneur parent. VWB n’impose aucune sélection quand tu travailles dans le canevas.</p><div class="features"><span class="feature">Balise</span><span class="feature">Texte</span><span class="feature">ID & classes</span><span class="feature">Attributs</span><span class="feature">Dupliquer</span><span class="feature">Supprimer</span></div><div class="actions"><button type="button" id="__vwb_html_pick_body">Sélectionner &lt;body&gt;</button><button type="button" id="__vwb_html_go_page">Retour au canevas</button></div></div></div>';
      const pick=fields.querySelector('#__vwb_html_pick_body');if(pick)pick.onclick=function(){select(document.body);};const canvas=fields.querySelector('#__vwb_html_go_page');if(canvas)canvas.onclick=function(){clearSelection('canvas');notice.textContent='Canevas de page · aucune sélection. Clique sur un contenu visible pour commencer.';};return;
    }
    if(STATE.selection&&STATE.selection.length>1){const multi=document.createElement('div');multi.className='full __vwb_context_banner';multi.innerHTML='<div class="text"><b>'+STATE.selection.length+' éléments sélectionnés</b><div style="color:var(--vwb-muted);margin-top:2px">Les onglets CSS agissent sur tout le groupe. Les actions HTML structurelles restent ciblées sur l’élément principal orange pour éviter les modifications ambiguës.</div></div>';fields.appendChild(multi);}
    const selectedTag=STATE.selected.tagName.toLowerCase();
    // DEV.6 : l’édition directe reste disponible via le double-clic et les menus existants.

    const tag=htmlChoice('Balise',selectedTag,'tag',HTML_TAGS,'wide',true);tag.querySelector('[data-html=tag]').addEventListener('change',function(e){const value=e.target.value.trim().toLowerCase();if(value)htmlAction('renameTag',{value:value},true);});fields.appendChild(tag);
    const text=htmlTextarea('Texte simple',directText(STATE.selected),'text','wide');text.querySelector('textarea').addEventListener('change',function(e){STATE.selected.textContent=e.target.value;htmlAction('setText',{value:e.target.value},false);});fields.appendChild(text);
    const id=htmlInput('ID',STATE.selected.id||'','id');id.querySelector('input').addEventListener('change',function(e){setAttr('id',e.target.value);});fields.appendChild(id);
    const cls=htmlInput('Classes',[].slice.call(STATE.selected.classList).filter(function(c){return !c.startsWith('__vwb_');}).join(' '),'class');cls.querySelector('input').addEventListener('change',function(e){setAttr('class',e.target.value);});fields.appendChild(cls);

    const attrs=['title','href','src','alt','name','value','type','placeholder','target','rel','role','aria-label','tabindex','contenteditable','draggable','loading','decoding','dir','spellcheck','autocomplete','referrerpolicy','accesskey','autocapitalize','autocorrect','enterkeyhint','inputmode','lang','translate','itemprop','itemid','itemtype','itemref','popover','popovertarget','popovertargetaction','virtualkeyboardpolicy','writingsuggestions','aria-hidden','aria-expanded','aria-controls','aria-describedby','aria-labelledby','aria-live','aria-current','aria-selected','aria-checked','aria-required','aria-invalid','aria-pressed','aria-haspopup','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext','download','hreflang','media','crossorigin','fetchpriority','sizes','srcset','width','height','min','max','step','minlength','maxlength','pattern','accept','capture','form','for','rows','cols','rowspan','colspan','scope','poster','preload','datetime','cite','start','wrap','enctype','method','action','sandbox','allow'];
    // Les attributs restent tous disponibles via la recherche ou les champs génériques,
    // mais ceux qui sont spécifiques à une balise ne surchargent pas les autres pages.
    const relevantAttrs=attrs.filter(function(name){const tags=HTML_SCOPED_ATTRIBUTES[name];return !tags||tags.split(',').includes(selectedTag);});
    relevantAttrs.forEach(function(name){
      let f;const value=STATE.selected.getAttribute(name)||'';
      if(name==='type'&&selectedTag==='input')f=htmlSelect(name,value,name,[''].concat(HTML_INPUT_TYPES));
      else if(name==='type'&&selectedTag==='button')f=htmlSelect(name,value,name,['','submit','reset','button']);
      else if(name==='contenteditable')f=htmlSelect(name,value,name,['','true','false','plaintext-only']);
      else if(name==='draggable'||name==='spellcheck')f=htmlSelect(name,value,name,['','true','false']);
      else if(['autocapitalize','autocorrect','aria-hidden','aria-expanded','aria-current','aria-checked','aria-required','aria-invalid','aria-pressed','aria-haspopup','aria-selected','fetchpriority','inputmode','enterkeyhint','crossorigin','preload','method','enctype','scope','translate','popover','popovertargetaction'].includes(name))f=htmlChoice(name,value,name,({autocapitalize:['on','off','none','sentences','words','characters'],autocorrect:['on','off'],fetchpriority:['high','low','auto'],inputmode:['none','text','decimal','numeric','tel','search','email','url'],enterkeyhint:['enter','done','go','next','previous','search','send'],crossorigin:['anonymous','use-credentials'],preload:['none','metadata','auto'],method:['get','post','dialog'],enctype:['application/x-www-form-urlencoded','multipart/form-data','text/plain'],scope:['row','col','rowgroup','colgroup'],translate:['yes','no'],popover:['auto','manual','hint'],popovertargetaction:['toggle','show','hide']})[name]||['true','false'],null,true);
      else if(name==='loading')f=htmlSelect(name,value,name,['','eager','lazy']);
      else if(name==='decoding')f=htmlSelect(name,value,name,['','auto','sync','async']);
      else if(name==='dir')f=htmlSelect(name,value,name,['','ltr','rtl','auto']);
      else if(name==='tabindex')f=htmlNumber(name,value,name,1);
      else if(name==='target')f=htmlChoice(name,value,name,['_self','_blank','_parent','_top'],null,true);
      else if(name==='role')f=htmlSelect(name,value,name,[''].concat(HTML_ROLES));
      else if(name==='rel')f=htmlChoice(name,value,name,['noopener','noreferrer','noopener noreferrer','nofollow','author','bookmark','external','help','license','next','prev','search','tag'],null,true);
      else if(name==='autocomplete')f=htmlChoice(name,value,name,['on','off','name','honorific-prefix','given-name','additional-name','family-name','email','username','new-password','current-password','one-time-code','organization','street-address','postal-code','country','tel','url'],null,true);
      else if(name==='referrerpolicy')f=htmlSelect(name,value,name,['','no-referrer','no-referrer-when-downgrade','origin','origin-when-cross-origin','same-origin','strict-origin','strict-origin-when-cross-origin','unsafe-url']);
      else f=htmlInput(name,value,name);
      const control=f.querySelector('[data-html="'+name+'"]')||f.querySelector('input,select');control.addEventListener('change',function(e){setAttr(name,e.target.value);});fields.appendChild(f);
    });

    const bools=booleanAttrsForTag(selectedTag);if(bools.length){
      const boolBox=document.createElement('div');boolBox.className='full __vwb_bool_group';const label=document.createElement('div');label.className='__vwb_section_label';label.textContent='Attributs booléens';boolBox.appendChild(label);
      const row=document.createElement('div');row.className='__vwb_bool_row';bools.forEach(function(name){const item=htmlBoolean(name,STATE.selected.hasAttribute(name));item.querySelector('input').addEventListener('change',function(e){setBooleanAttr(name,e.target.checked);});row.appendChild(item);});boolBox.appendChild(row);fields.appendChild(boolBox);
    }

    const attr=document.createElement('div');attr.className='full';attr.innerHTML='<div style="display:grid;grid-template-columns:1fr 2fr auto auto;gap:6px"><input id="__vwb_attr_name" placeholder="Attribut : data-*, aria-*, etc."><input id="__vwb_attr_value" placeholder="Valeur"><button id="__vwb_attr_set">Appliquer</button><button id="__vwb_attr_del">Supprimer</button></div>';fields.appendChild(attr);
    attr.querySelector('#__vwb_attr_set').onclick=function(){const n=attr.querySelector('#__vwb_attr_name').value.trim(),v=attr.querySelector('#__vwb_attr_value').value;if(n)setAttr(n,v);};
    attr.querySelector('#__vwb_attr_del').onclick=function(){const n=attr.querySelector('#__vwb_attr_name').value.trim();if(n){STATE.selected.removeAttribute(n);htmlAction('removeAttribute',{name:n},false);}};
    const actions=document.createElement('div');actions.className='full';actions.innerHTML='<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="__vwb_dup">Dupliquer l’élément</button><button id="__vwb_del" class="danger">Supprimer l’élément</button></div>';fields.appendChild(actions);
    actions.querySelector('#__vwb_dup').onclick=function(){htmlAction('duplicate',{},true);};actions.querySelector('#__vwb_del').onclick=function(){requestDeleteSelected('panel');};
  }

  function booleanAttrsForTag(tag){
    const out=['hidden','inert','itemscope'];
    if(['input','select','textarea','button','fieldset','optgroup','option'].includes(tag))out.push('disabled');
    if(['input','select','textarea'].includes(tag))out.push('required');
    if(['input','textarea'].includes(tag))out.push('readonly');
    if(['input','select','textarea','button'].includes(tag))out.push('autofocus');
    if(['input','select'].includes(tag))out.push('multiple');
    if(tag==='input')out.push('checked');if(tag==='option')out.push('selected');
    if(['audio','video'].includes(tag))out.push('controls','loop','muted','autoplay');
    if(tag==='video')out.push('playsinline');
    if(tag==='ol')out.push('reversed');
    if(tag==='form')out.push('novalidate');
    if(tag==='iframe')out.push('allowfullscreen');
    if(['details','dialog'].includes(tag))out.push('open');
    if(tag==='script')out.push('async','defer','nomodule');
    return Array.from(new Set(out));
  }

  function renderAdvancedFields(){
    root.classList.toggle('__vwb_advanced_compact',!!STATE.selected);
    if(selectionTargets().length>1){renderMultiAdvancedFields();return;}
    if(!STATE.selected){fields.innerHTML='<div class="__vwb_empty_state"><div><div class="icon">⚙</div><h3>Aucun élément sélectionné</h3><p>Les outils avancés agissent directement sur l’élément actif. Sélectionne un élément de la page pour accéder au CSS libre, au sélecteur ciblé, à la source et à l’édition HTML interne.</p><div class="features"><span class="feature">CSS libre</span><span class="feature">Sélecteur</span><span class="feature">Source</span><span class="feature">HTML interne</span></div><div class="actions"><button type="button" id="__vwb_advanced_pick_body">Sélectionner &lt;body&gt;</button></div></div></div>';const pick=fields.querySelector('#__vwb_advanced_pick_body');if(pick)pick.onclick=function(){select(document.body);};return;}
    const raw=document.createElement('div');raw.className='full';raw.innerHTML='<div class="__vwb_raw_group"><label>Propriété CSS<input id="__vwb_raw_prop" placeholder="ex. background-color" autocomplete="off"></label><label>Valeur CSS<input id="__vwb_raw_value" placeholder="ex. #2563eb" autocomplete="off"></label><button id="__vwb_raw_apply">Appliquer</button></div>';fields.appendChild(raw);
    raw.querySelector('#__vwb_raw_apply').onclick=function(){const p=raw.querySelector('#__vwb_raw_prop').value.trim(),v=raw.querySelector('#__vwb_raw_value').value;if(p)commitCss(p,v);};
    const selector=document.createElement('label');selector.className='wide';selector.textContent='Sélecteur ciblé';const s=document.createElement('input');s.value=STATE.selector+STATE.pseudo;s.readOnly=true;selector.appendChild(s);fields.appendChild(selector);
    const source=document.createElement('label');source.className='wide';source.textContent='Source automatique';const si=document.createElement('input');si.value=sourceLabel.textContent||'Déterminée à la prochaine modification';si.readOnly=true;source.appendChild(si);fields.appendChild(source);
    const html=htmlTextarea('HTML interne — édition code',STATE.selected?cleanInnerHtml(STATE.selected):'','inner','full');const ta=html.querySelector('textarea');ta.style.minHeight='150px';ta.style.fontFamily='ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace';
    const btn=document.createElement('button');btn.textContent='Appliquer le HTML interne';btn.onclick=function(){htmlAction('setInnerHtml',{value:ta.value},true);};html.appendChild(btn);fields.appendChild(html);

  }

  function historyKind(item){
    const text=((item&&item.label)||'')+' '+((item&&item.detail)||'');
    if(/html|balise|attribut|dupli|supprim/i.test(text))return{key:'HTML',icon:'</>',className:'html'};
    if(/texte|text/i.test(text))return{key:'Texte',icon:'T',className:'text'};
    if(/position|left|right|top|bottom|width|height|déplac|resize|taille/i.test(text))return{key:'Structure',icon:'↔',className:'structure'};
    return{key:'CSS',icon:'{}',className:'css'};
  }
  function historyRelativeTime(at){
    const delta=Math.max(0,Date.now()-Number(at||0));
    if(delta<5000)return'à l’instant';if(delta<60000)return'il y a '+Math.max(1,Math.round(delta/1000))+' s';
    if(delta<3600000)return'il y a '+Math.round(delta/60000)+' min';if(delta<86400000)return'il y a '+Math.round(delta/3600000)+' h';
    return'il y a '+Math.round(delta/86400000)+' j';
  }
  function historyDetailParts(item){
    const detail=String((item&&item.detail)||item&&item.label||'Modification VWB');
    const m=detail.match(/^([^:]{1,60}):\s*(.*)$/);return m?{title:m[1],value:m[2]}:{title:String((item&&item.label)||'Modification'),value:detail};
  }

  let historyViewGeneration=0;
  async function renderHistoryFields(){
    const generation=++historyViewGeneration;
    // Ne jamais afficher un état Chargement lors d'une simple sélection.
    if(!fields.querySelector('#__vwb_history_list'))fields.innerHTML='<div class="full __vwb_history_loading"><span></span>Chargement de l’historique…</div>';
    const data=await getJson('/__vwb/history');
    if(generation!==historyViewGeneration||STATE.tab!=='Modifs'||!STATE.edit)return;
    syncHistoryButtons(data);fields.innerHTML='';

    const hero=document.createElement('div');hero.className='full __vwb_history_hero';
    hero.innerHTML='<div class="__vwb_history_hero_icon">↶</div><div class="__vwb_history_hero_copy"><b>Historique des modifications</b><span>Retrouve ce que VWB a changé, annule/rétablis proprement et saute directement au code concerné.</span></div><div class="__vwb_history_count"></div>';
    hero.querySelector('.__vwb_history_count').textContent=(data.items&&data.items.length?data.items.length:0)+' action'+((data.items&&data.items.length===1)?'':'s');fields.appendChild(hero);

    const actions=document.createElement('div');actions.className='full __vwb_history_actions';
    actions.innerHTML='<button id="__vwb_hist_undo" class="__vwb_history_action primary"><span class="ico">↶</span><span><b>Annuler</b><small>Dernière action VWB</small></span></button><button id="__vwb_hist_redo" class="__vwb_history_action"><span class="ico">↷</span><span><b>Rétablir</b><small>Action suivante</small></span></button><button id="__vwb_hist_source" class="__vwb_history_action code"><span class="ico">&lt;/&gt;</span><span><b>Voir dans le code</b><small>Dernière modification</small></span></button>';
    fields.appendChild(actions);
    const undo=actions.querySelector('#__vwb_hist_undo'),redo=actions.querySelector('#__vwb_hist_redo'),source=actions.querySelector('#__vwb_hist_source');
    undo.disabled=!data.canUndo;redo.disabled=!data.canRedo;source.disabled=!(data.items&&data.items.length);
    undo.onclick=function(){performHistory('undo');};redo.onclick=function(){performHistory('redo');};source.onclick=function(){postJson('/__vwb/reveal-last',{});};

    const list=document.createElement('div');list.className='full';list.id='__vwb_history_list';fields.appendChild(list);
    if(!data.items||!data.items.length){
      list.innerHTML='<div class="__vwb_empty_state __vwb_history_empty"><div><div class="icon">↶</div><h3>Aucune modification récente</h3><p>Les changements faits depuis VWB apparaîtront ici avec leur fichier, leur emplacement et leur état. Tu pourras les annuler, les rétablir ou les retrouver dans le code en un clic.</p><div class="features"><span class="feature">CSS</span><span class="feature">HTML</span><span class="feature">Texte</span><span class="feature">Structure</span></div><div class="actions"><button type="button" id="__vwb_history_back_edit">Retour à l’édition</button></div></div></div>';
      const back=list.querySelector('#__vwb_history_back_edit');if(back)back.onclick=function(){setTab('Essentiel');};return;
    }

    data.items.forEach(function(item){
      const kind=historyKind(item),parts=historyDetailParts(item);const row=document.createElement('div');row.className='__vwb_history_item '+kind.className+(item.active?'':' inactive');
      row.innerHTML='<div class="__vwb_history_kind"><span class="ico"></span><span class="name"></span></div><div class="__vwb_history_main"><div class="__vwb_history_title"></div><div class="__vwb_history_value"></div><div class="__vwb_history_meta"><span class="file"></span><span class="time"></span></div></div><div class="__vwb_history_side"><span class="__vwb_history_state"></span><button type="button" class="__vwb_history_reveal">&lt;/&gt; Voir</button></div>';
      row.querySelector('.__vwb_history_kind .ico').textContent=kind.icon;row.querySelector('.__vwb_history_kind .name').textContent=kind.key;
      row.querySelector('.__vwb_history_title').textContent=parts.title;row.querySelector('.__vwb_history_value').textContent=parts.value;
      row.querySelector('.file').textContent=(item.file||'fichier')+(item.line?':'+item.line:'');row.querySelector('.time').textContent=historyRelativeTime(item.at);
      const state=row.querySelector('.__vwb_history_state');state.textContent=item.active?'Appliqué':'Annulé';state.classList.toggle('applied',!!item.active);
      row.querySelector('.__vwb_history_reveal').onclick=function(){postJson('/__vwb/reveal-history',{index:item.index});};
      list.appendChild(row);
    });
  }

  function htmlInput(labelText,value,key,cls){const lab=document.createElement('label');if(cls)lab.className=cls;const title=document.createElement('span');title.className='__vwb_html_label_text';title.textContent=labelText;lab.appendChild(title);const input=document.createElement('input');input.type='text';input.dataset.html=key;input.value=value;input.autocomplete='off';lab.appendChild(input);return lab;}
  function htmlNumber(labelText,value,key,step,cls){const lab=document.createElement('label');if(cls)lab.className=cls;const title=document.createElement('span');title.className='__vwb_html_label_text';title.textContent=labelText;lab.appendChild(title);const input=document.createElement('input');input.type='number';input.dataset.html=key;input.value=value;input.step=String(step||1);lab.appendChild(input);return lab;}
  function htmlSelect(labelText,value,key,options,cls){const lab=document.createElement('label');if(cls)lab.className=cls;const title=document.createElement('span');title.className='__vwb_html_label_text';title.textContent=labelText;lab.appendChild(title);const select=document.createElement('select');select.dataset.html=key;const seen=new Set();options.forEach(function(v){v=String(v);if(seen.has(v))return;seen.add(v);const o=document.createElement('option');o.value=v;o.textContent=v===''?'— attribut absent —':v;select.appendChild(o);});if(![].slice.call(select.options).some(function(o){return o.value===value;})&&value){const o=document.createElement('option');o.value=value;o.textContent=value;select.appendChild(o);}select.value=value;lab.appendChild(select);return lab;}
  function htmlChoice(labelText,value,key,options,cls,allowCustom){
    const lab=document.createElement('label');if(cls)lab.className=cls;const title=document.createElement('span');title.className='__vwb_html_label_text';title.textContent=labelText;lab.appendChild(title);
    const wrap=document.createElement('div');wrap.className='__vwb_control __vwb_choice_control';
    const select=document.createElement('select');const seen=new Set();[''].concat(options||[]).forEach(function(v){v=String(v);if(seen.has(v))return;seen.add(v);const o=document.createElement('option');o.value=v;o.textContent=v===''?'— attribut absent —':v;select.appendChild(o);});
    const custom=document.createElement('input');custom.type='text';custom.dataset.html=key;custom.autocomplete='off';custom.placeholder='Personnalisé…';
    if(allowCustom!==false){const o=document.createElement('option');o.value='__vwb_custom__';o.textContent='Personnalisé…';select.appendChild(o);}else custom.style.display='none';
    const known=[].slice.call(select.options).some(function(o){return o.value===value&&o.value!=='__vwb_custom__';});
    if(known){select.value=value;custom.value=value;custom.style.display='none';}else{select.value='__vwb_custom__';custom.value=value;wrap.classList.add('custom');custom.style.display='block';}
    select.addEventListener('change',function(){if(select.value==='__vwb_custom__'){wrap.classList.add('custom');custom.style.display='block';custom.value=value||'';custom.focus();custom.select();return;}wrap.classList.remove('custom');custom.style.display='none';custom.value=select.value;custom.dispatchEvent(new Event('change',{bubbles:true}));});
    wrap.appendChild(select);wrap.appendChild(custom);lab.appendChild(wrap);return lab;
  }

  function htmlSuggest(labelText,value,key,options,cls){const lab=htmlInput(labelText,value,key,cls);const input=lab.querySelector('input');const items=[].concat(options||[]).map(String);function open(){if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===input)return;openSmartMenu(input,items,input.value,function(v){input.value=String(v);input.dispatchEvent(new Event('change',{bubbles:true}));},null,{focusSearch:false,query:'',placeholder:'Rechercher une valeur…'});}input.addEventListener('focus',open);input.addEventListener('click',function(e){e.stopPropagation();open();});input.addEventListener('input',function(){if(SMART_SELECT_ACTIVE&&SMART_SELECT_ACTIVE.button===input)filterActiveSmartMenu(input.value);});return lab;}
  function htmlBoolean(labelText,checked){const lab=document.createElement('label');lab.className='__vwb_bool';const input=document.createElement('input');input.type='checkbox';input.checked=checked;const span=document.createElement('span');span.textContent=labelText;lab.appendChild(input);lab.appendChild(span);return lab;}
  function htmlTextarea(labelText,value,key,cls){const lab=document.createElement('label');if(cls)lab.className=cls;const title=document.createElement('span');title.className='__vwb_html_label_text';title.textContent=labelText;lab.appendChild(title);const input=document.createElement('textarea');input.dataset.html=key;input.value=value;lab.appendChild(input);return lab;}

  function refreshFields(){
    if(!STATE.selected||STATE.tab==='HTML'||STATE.tab==='Avancé'||STATE.tab==='Modifs')return;
    let cs;try{cs=getComputedStyle(STATE.selected,STATE.pseudo.startsWith('::')?STATE.pseudo:null);}catch(e){cs=getComputedStyle(STATE.selected);}
    fields.querySelectorAll('label[data-field-prop]').forEach(function(lab){
      const p=lab.dataset.fieldProp;const computed=cs.getPropertyValue(p).trim();const authored=authoredStyleInfo(p);
      const value=STATE.preview[p]!==undefined?STATE.preview[p]:(authored&&authored.value!==''?authored.value:computed);
      setFieldValue(lab,p,value);if(cssValueSupported(p,value))setFieldValidation(p,true,'');updateValueMeta(lab,value,computed,!!authored);
      refreshPropertyPriorityButton(lab,p,authored);
    });
    refreshApplicability();renderContextBanner();syncAllSmartSelects();
  }

  function updateValueMeta(lab,declared,computed,hasAuthored){
    let meta=lab.querySelector('.__vwb_computed');
    if(hasAuthored&&declared!==computed&&computed!==''){
      if(!meta){meta=document.createElement('span');meta.className='__vwb_computed';lab.appendChild(meta);}meta.textContent='Déclaré : '+declared+' · calculé : '+computed;meta.title='VWB conserve la valeur écrite dans le code source. Le navigateur calcule actuellement : '+computed;
    }else if(meta)meta.remove();
  }

  function previewCss(prop,value){if(!canMutate()||!STATE.selected)return false;if(!validateFieldValue(prop,value))return false;STATE.preview[prop]=value;renderPreviewRule();updateBox();if(prop==='display'||prop==='position'||prop==='overflow'){refreshApplicability();if(prop==='display')renderContextBanner();}return true;}
  function renderPreviewRule(){
    const targets=selectionTargets();if(!targets.length){liveStyle.textContent='';return;}
    const declarations=Object.keys(STATE.preview).filter(function(p){return STATE.preview[p]!=='';}).map(function(p){const v=stripImportant(STATE.preview[p]);const important=/!important\s*$/i.test(STATE.preview[p])||!!(authoredStyleInfo(p)?.priority==='important');return p+': '+v+(important?' !important':'')+';';}).join(' ');
    if(!declarations){liveStyle.textContent='';return;}
    const selectors=targets.map(function(el){return uniqueSelector(el)+STATE.pseudo;}).filter(Boolean).join(', ');if(!selectors){liveStyle.textContent='';return;}
    const rule=selectors+' { '+declarations+' }';liveStyle.textContent=STATE.media?'@media '+STATE.media+' { '+rule+' }':rule;
  }

  // V0.8.50 — Retour à la valeur de la règle commune : si une exception CSS
  // positionnelle de VWB devient superflue, retirer UNIQUEMENT sa déclaration.
  // La comparaison est faite dans le même état (:hover, etc.) et le même media.
  function redundantGroupedCssOverride(prop, requested){
    if(!STATE.selected||STATE.nodeId||!/(?:nth-child|nth-of-type)\(/i.test(STATE.selector))return null;
    const target=normalizeSelectorText(STATE.selector+STATE.pseudo);
    const relevant=collectStyleCandidates(prop).candidates.filter(function(c){
      // Lecture seule des règles auteur : même si leur sélecteur touche aussi le
      // chrome VWB, on ne les édite jamais. Les exclure masquerait .box:hover.
      return c.hasProperty&&candidateRelevantToCurrentState(c);
    });
    const scoped=relevant.filter(function(c){return normalizeSelectorText(c.selector)===target;});
    if(!scoped.length)return null;
    const baseline=pickCascadeCandidate(relevant.filter(function(c){return normalizeSelectorText(c.selector)!==target;}));
    // Ne jamais supprimer une surcharge sur la simple présomption d'une valeur.
    // Une règle auteur explicite doit fournir la même valeur pour cet état.
    if(!baseline||stripImportant(baseline.value).toLowerCase()!==stripImportant(requested).toLowerCase())return null;
    const override=pickCascadeCandidate(scoped);
    return override&&override.source&&['external','style-block'].includes(override.source.kind)?override:null;
  }

  async function commitCss(prop,value,priorityOverride){
    if(!canMutate()){notice.textContent='🔒 Lecture seule · aucune modification CSS n’est autorisée sur ce snapshot externe.';return;}
    const targets=selectionTargets();if(!targets.length)return;
    if(!validateFieldValue(prop,value)){notice.textContent='⚠ Valeur CSS invalide : '+prop+' = '+String(value);return;}
    const primary=STATE.selected,primarySelector=STATE.selector,primaryNodeId=STATE.nodeId;let lastResult=null,lastSource=null,needsReload=false;const externalHrefs=new Set(),errors=[];
    notice.textContent=targets.length>1?'Enregistrement sur '+targets.length+' éléments…':'Enregistrement dans le fichier source…';
    for(const target of targets){
      setPrimaryContext(target);
      const original=authoredStyleInfo(prop);
      const existingPriority=original&&original.priority==='important';
      const wantsImportant=priorityOverride==='important'||(priorityOverride!=='normal'&&(/!important\s*$/i.test(String(value))||existingPriority));
      const finalValue=value?stripImportant(value)+(wantsImportant?' !important':''):'';
      const redundant=redundantGroupedCssOverride(prop,finalValue);
      const origin=redundant?Object.assign({},redundant.source,{existing:true,sourceSelector:redundant.selector,ancestors:redundant.ancestors,ordinal:redundant.ordinal}):resolveStyleOrigin(prop);
      const source=cssTargetForSelection(target,origin);
      if(!source){errors.push(labelFor(target)+' : élément JS sans classe ou ID unique et stable, modification CSS non enregistrée.');continue;}
      const body={nodeId:STATE.nodeId,selector:STATE.selector+STATE.pseudo,property:prop,value:redundant?'':finalValue,source:source};
      if(redundant)body.revertScoped=true;
      const result=await postJson('/__vwb/style',body);markSelfVersion(result);syncHistoryButtons(result);if(!result.ok){errors.push(labelFor(target)+' : '+(result.error||'échec'));continue;}
      lastResult=result;lastSource=source;rememberAuthoredValue(prop,redundant?'':finalValue,source);
      if(redundant)STATE.ruleSourceCache.delete(elementScopeKey());
      if(source.kind==='external'&&source.href)externalHrefs.add(source.href);if(source.kind==='html-style'||source.kind==='style-block')needsReload=true;
      if(source.kind==='inline'&&!STATE.pseudo&&!STATE.media){try{if(finalValue)target.style.setProperty(prop,stripImportant(finalValue),wantsImportant?'important':'');else target.style.removeProperty(prop);}catch(e){}}
    }
    setPrimaryContext(primary);STATE.selector=primarySelector;STATE.nodeId=primaryNodeId;STATE.lastSource=lastSource;delete STATE.preview[prop];renderPreviewRule();syncSelectionClasses();persistSelection();
    for(const href of externalHrefs){await refreshExternalSheet(href,lastResult&&lastResult.version);}
    if(needsReload){setTimeout(function(){reloadVwbPage();},80);return;}
    if(lastResult&&lastResult.change){sourceLabel.textContent=lastResult.change.file+':'+lastResult.change.line;sourceLabel.style.display=CONFIG.showSourceBadge===false?'none':'';notice.textContent='✓ '+(targets.length-errors.length)+'/'+targets.length+' élément(s) · '+prop+' enregistré';}
    else if(errors.length)notice.textContent='⚠ '+errors.join(' · ');else notice.textContent='CSS enregistré';
    // La valeur demandée peut avoir été écrite dans le fichier sans devenir la
    // valeur calculée (cascade, priorité, lien CSS indisponible, etc.). Le
    // contrôle continue d'afficher la valeur source, mais le diagnostic est clair.
    if(lastResult&&prop==='display'&&!STATE.pseudo&&!STATE.media&&/^(?:inline-)?(?:flex|grid)$/.test(stripImportant(value).trim().toLowerCase())){
      const expected=stripImportant(value).trim().toLowerCase();
      const mismatched=targets.filter(function(el){return el&&document.contains(el)&&safeComputed(el,'display').toLowerCase()!==expected;});
      if(mismatched.length){
        const actual=safeComputed(mismatched[0],'display')||'inconnu';
        notice.textContent='⚠ CSS enregistré, mais display calculé : '+actual+' (demandé : '+expected+'). Vérifie la cascade CSS ou le chargement de la feuille.';
        notice.title=notice.textContent;
      }else notice.removeAttribute('title');
    }
    refreshFields();updateBox();
  }


  function resolveExactRuleOrigin(){
    if(!STATE.selected)return{kind:'inline'};
    const cached=cachedRuleSource();
    if(cached)return Object.assign({},cached,{existing:true,sourceSelector:STATE.selector+STATE.pseudo,ancestors:STATE.media?['@media '+STATE.media]:(cached.ancestors||[])});
    const data=collectStyleCandidates('__vwb_group__');const relevant=data.candidates.filter(candidateRelevantToCurrentState).filter(function(c){return !selectorTouchesVwbUi(c.selector);});const target=normalizeSelectorText(STATE.selector+STATE.pseudo);
    const exact=relevant.filter(function(c){return normalizeSelectorText(c.selector)===target;});
    if(exact.length){const chosen=exact[exact.length-1];return Object.assign({},chosen.source,{existing:true,sourceSelector:chosen.selector,ancestors:chosen.ancestors,ordinal:chosen.ordinal});}
    const preferred=relevant.length?relevant[relevant.length-1].source:(data.sheets.length?data.sheets[data.sheets.length-1]:null);const ancestors=STATE.media?['@media '+STATE.media]:[];
    if(preferred)return Object.assign({},preferred,{existing:false,sourceSelector:STATE.selector+STATE.pseudo,ancestors:ancestors,ordinal:0});
    if(STATE.pseudo||STATE.media)return{kind:'html-style',existing:false,sourceSelector:STATE.selector+STATE.pseudo,ancestors:ancestors,ordinal:0};
    return{kind:'inline',existing:false};
  }

  async function commitCssBatch(changes,label,options){
    options=options||{};
    if(!canMutate()){notice.textContent='🔒 Lecture seule · aucune modification CSS n’est autorisée sur ce snapshot externe.';return;}
    const targets=options.targets||selectionTargets();if(!targets.length||!Array.isArray(changes)||!changes.length)return false;
    const clean=[];for(const item of changes){if(!item||!item.property)continue;const value=String(item.value==null?'':item.value);if(!validateFieldValue(item.property,value)){notice.textContent='⚠ Valeur CSS invalide : '+item.property+' = '+value;return false;}clean.push({property:item.property,value:value});}if(!clean.length)return false;
    const primary=STATE.selected,primarySelector=STATE.selector,primaryNodeId=STATE.nodeId;let lastResult=null,lastSource=null,needsReload=false;const externalHrefs=new Set(),errors=[];
    notice.textContent=targets.length>1?'Enregistrement groupé sur '+targets.length+' éléments…':'Enregistrement groupé dans le fichier source…';
    for(const target of targets){
      setPrimaryContext(target);
      const rawForTarget=(options.values&&options.values.get(target))||clean;
      const targetChanges=rawForTarget.map(function(item){
        const info=authoredStyleInfo(item.property);
        const important=/!important\s*$/i.test(item.value)||(info&&info.priority==='important');
        return{property:item.property,value:item.value?stripImportant(item.value)+(important?' !important':''):''};
      });
      const source=cssTargetForSelection(target,resolveExactRuleOrigin());
      if(!source){errors.push(labelFor(target)+' : élément JS sans classe ou ID unique et stable, déplacement non enregistré.');continue;}
      const body={nodeId:STATE.nodeId,selector:STATE.selector+STATE.pseudo,changes:targetChanges,source:source,label:label||'Modification groupée'};
      const result=await postJson('/__vwb/style-batch',body);markSelfVersion(result);syncHistoryButtons(result);if(!result.ok){errors.push(labelFor(target)+' : '+(result.error||'échec'));continue;}
      lastResult=result;lastSource=source;targetChanges.forEach(function(item){rememberAuthoredValue(item.property,item.value,source);});
      if(source.kind==='external'&&source.href)externalHrefs.add(source.href);if(source.kind==='html-style'||source.kind==='style-block')needsReload=true;
      if(source.kind==='inline'&&!STATE.pseudo&&!STATE.media){targetChanges.forEach(function(item){try{if(item.value)target.style.setProperty(item.property,stripImportant(item.value),/!important\s*$/i.test(item.value)?'important':'');else target.style.removeProperty(item.property);}catch(e){}});}
    }
    setPrimaryContext(primary);STATE.selector=primarySelector;STATE.nodeId=primaryNodeId;STATE.lastSource=lastSource;clean.forEach(function(item){delete STATE.preview[item.property];});renderPreviewRule();syncSelectionClasses();persistSelection();
    for(const href of externalHrefs){await refreshExternalSheet(href,lastResult&&lastResult.version);}
    if(needsReload){setTimeout(function(){reloadVwbPage();},80);return true;}
    if(lastResult&&lastResult.change){sourceLabel.textContent=lastResult.change.file+':'+lastResult.change.line;sourceLabel.style.display=CONFIG.showSourceBadge===false?'none':'';notice.textContent='✓ '+(targets.length-errors.length)+'/'+targets.length+' élément(s) · '+(label||'Modification groupée');}
    if(errors.length){notice.textContent='⚠ Enregistrement partiel : '+errors.join(' · ');return false;}
    refreshFields();updateBox();return true;
  }

  function resolveStyleOrigin(prop){
    if(!STATE.selected)return{kind:'inline'};
    const data=collectStyleCandidates(prop);const relevant=data.candidates.filter(candidateRelevantToCurrentState).filter(function(c){return !selectorTouchesVwbUi(c.selector);});
    const target=normalizeSelectorText(STATE.selector+STATE.pseudo);

    // 1) Une propriété existante est modifiée à sa vraie source gagnante.
    const existing=relevant.filter(function(c){return c.hasProperty;});
    if(!STATE.pseudo&&!STATE.media&&STATE.selected.style){
      const inlineValue=STATE.selected.style.getPropertyValue(prop);
      if(inlineValue)existing.push({source:{kind:'inline'},selector:'<inline>',ancestors:[],ordinal:0,hasProperty:true,value:inlineValue,priority:STATE.selected.style.getPropertyPriority(prop)||'',specificity:[1000000,0,0],order:1000000000});
    }
    if(existing.length){
      const chosen=pickCascadeCandidate(existing);
      if(chosen&&chosen.source&&chosen.source.kind==='inline')return{kind:'inline',existing:true};
      if(chosen)return Object.assign({},chosen.source,{existing:true,sourceSelector:chosen.selector,ancestors:chosen.ancestors,ordinal:chosen.ordinal});
    }

    // 2) Pour une nouvelle propriété, on continue dans le bloc déjà utilisé par
    // VWB pour cet élément. Cela évite les règles identiques en série.
    const cachedSource=cachedRuleSource();
    if(cachedSource)return Object.assign({},cachedSource,{existing:true});

    // 3) Sinon on réutilise un bloc exact déjà présent.
    const exact=relevant.filter(function(c){return normalizeSelectorText(c.selector)===target;});
    if(exact.length){const chosen=exact[exact.length-1];return Object.assign({},chosen.source,{existing:true,sourceSelector:chosen.selector,ancestors:chosen.ancestors,ordinal:chosen.ordinal});}

    // 4) Dernier recours : une vraie feuille locale de la page, puis HTML inline.
    const preferred=relevant.length?relevant[relevant.length-1].source:(data.sheets.length?data.sheets[data.sheets.length-1]:null);
    const ancestors=STATE.media?['@media '+STATE.media]:[];
    if(preferred)return Object.assign({},preferred,{existing:false,sourceSelector:STATE.selector+STATE.pseudo,ancestors:ancestors,ordinal:0});
    if(STATE.pseudo||STATE.media)return{kind:'html-style',existing:false,ancestors:ancestors,ordinal:0};
    return{kind:'inline',existing:false};
  }

  function normalizeSelectorText(value){return String(value||'').replace(/\s*([>+~])\s*/g,'$1').replace(/\s+/g,' ').trim();}
  function normalizeAtHeader(value){return String(value||'').replace(/\s+/g,' ').trim();}
  function candidateRelevantToCurrentState(c){
    const ancestors=c.ancestors||[];const media=ancestors.filter(function(a){return /^@media/i.test(a);});
    if(STATE.media){const wanted=normalizeAtHeader('@media '+STATE.media);return media.some(function(a){return normalizeAtHeader(a)===wanted;});}
    // « Tous » représente le style de base : on évite de modifier par accident
    // une règle responsive simplement parce que la taille actuelle du preview la déclenche.
    return media.length===0;
  }
  function compareSpecificity(a,b){for(let i=0;i<3;i++){const d=(a&&a[i]||0)-(b&&b[i]||0);if(d)return d;}return 0;}
  function basicSelectorSpecificity(selector){
    let s=String(selector||'');s=s.replace(/:where\([^)]*\)/g,'');
    const ids=(s.match(/#[\w-]+/g)||[]).length;
    const attrs=(s.match(/\[[^\]]+\]/g)||[]).length;
    const classes=(s.match(/\.[\w-]+/g)||[]).length;
    const pseudoEls=(s.match(/::[\w-]+/g)||[]).length;
    const pseudoClasses=(s.match(/:(?!:)[\w-]+(?:\([^)]*\))?/g)||[]).filter(function(x){return !/^:where\(/.test(x);}).length;
    let stripped=s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|::?[\w-]+(?:\([^)]*\))?/g,' ').replace(/[>*+~(),]/g,' ');
    const types=stripped.split(/\s+/).filter(function(x){return x&&x!=='*'&&/^[a-zA-Z][\w-]*$/.test(x);}).length+pseudoEls;
    return[ids,classes+attrs+pseudoClasses,types];
  }
  function selectorSpecificity(selector,el){
    const parts=String(selector||'').split(',');let best=[0,0,0];parts.forEach(function(part){part=part.trim();if(!part)return;try{if(el&&!el.matches(part))return;}catch(e){}const sc=basicSelectorSpecificity(part);if(compareSpecificity(sc,best)>0)best=sc;});return best;
  }
  function pickCascadeCandidate(items){
    if(!items.length)return null;return items.slice().sort(function(a,b){
      const ai=a.priority==='important'?1:0,bi=b.priority==='important'?1:0;if(ai!==bi)return ai-bi;
      const sd=compareSpecificity(a.specificity,b.specificity);if(sd)return sd;
      return(a.order||0)-(b.order||0);
    }).pop();
  }
  function authoredStyleInfo(prop){
    if(!STATE.selected)return null;
    const cached=cachedAuthoredValue(prop);if(cached)return{value:cached.value,priority:cached.priority||'',source:cached.source||null,cached:true};
    const data=collectStyleCandidates(prop);const existing=data.candidates.filter(function(c){return c.hasProperty&&candidateRelevantToCurrentState(c);});
    if(!STATE.pseudo&&!STATE.media&&STATE.selected.style){const v=STATE.selected.style.getPropertyValue(prop);if(v)existing.push({value:v.trim(),priority:STATE.selected.style.getPropertyPriority(prop)||'',source:{kind:'inline'},selector:'<inline>',ancestors:[],ordinal:0,specificity:[1000000,0,0],order:1000000000});}
    const chosen=pickCascadeCandidate(existing);if(!chosen)return null;return{value:String(chosen.value||'').trim(),priority:chosen.priority||'',source:chosen.source,selector:chosen.selector,ancestors:chosen.ancestors,ordinal:chosen.ordinal};
  }

  function collectStyleCandidates(prop){
    const candidates=[],sheets=[];
    Array.prototype.forEach.call(document.styleSheets,function(sheet){
      const meta=sheetSource(sheet);if(!meta)return;sheets.push(meta);
      let rules;try{rules=sheet.cssRules;}catch(e){return;}
      const ordinals=new Map();walkRules(rules,meta,[],ordinals,candidates,prop);
    });
    return{candidates:candidates,sheets:sheets};
  }
  function sheetSource(sheet){
    const owner=sheet.ownerNode;
    if(owner&&owner.id==='__vwb_overlay_styles'||owner&&owner.id==='__vwb_live_preview')return null;
    if(sheet.href){
      try{
        const u=new URL(sheet.href,location.href);
        if(u.origin!==location.origin)return null;
        if(/(^|\/)visual-builder\.css$/i.test(u.pathname))return null;
        return{kind:'external',href:u.href};
      }catch(e){return null;}
    }
    if(owner&&owner.tagName&&owner.tagName.toLowerCase()==='style'){
      const userStyles=Array.prototype.filter.call(document.querySelectorAll('style'),function(el){return el.id!=='__vwb_overlay_styles'&&el.id!=='__vwb_live_preview';});
      const index=userStyles.indexOf(owner);if(index>=0)return{kind:'style-block',index:index};
    }
    return null;
  }
  function walkRules(rules,source,ancestors,ordinals,out,prop){
    Array.prototype.forEach.call(rules||[],function(rule){
      if(rule.selectorText&&rule.style){
        const selector=rule.selectorText;
        if(selectorMatches(selector,STATE.selected,STATE.pseudo)){
          const key=ancestors.join(' > ')+'||'+selector;const ordinal=ordinals.get(key)||0;ordinals.set(key,ordinal+1);
          const sourceCopy=Object.assign({},source);
          const declared=rule.style.getPropertyValue(prop);const priority=rule.style.getPropertyPriority(prop)||'';
          out.push({source:sourceCopy,selector:selector,ancestors:ancestors.slice(),ordinal:ordinal,hasProperty:!!declared,value:declared,priority:priority,specificity:selectorSpecificity(selector,STATE.selected),order:out.length});
        }else{
          const key2=ancestors.join(' > ')+'||'+selector;const n=ordinals.get(key2)||0;ordinals.set(key2,n+1);
        }
        return;
      }
      if(rule.cssRules){const header=atRuleHeader(rule);walkRules(rule.cssRules,source,header?ancestors.concat(header):ancestors,ordinals,out,prop);}
    });
  }
  function atRuleHeader(rule){
    if(rule.conditionText){const n=rule.constructor&&rule.constructor.name||'';if(n.indexOf('Media')>=0)return'@media '+rule.conditionText;if(n.indexOf('Supports')>=0)return'@supports '+rule.conditionText;if(n.indexOf('Container')>=0)return'@container '+rule.conditionText;}
    if(rule.name&&rule.constructor&&String(rule.constructor.name).indexOf('Layer')>=0)return'@layer '+rule.name;
    const t=String(rule.cssText||''),i=t.indexOf('{');return i>0?t.slice(0,i).trim():'';
  }
  function selectorMatches(selector,el,pseudo){
    try{
      if(pseudo){const base=selector.split(pseudo).join('');return el.matches(base);}
      if(/:(hover|focus|focus-visible|active|disabled)\b|::(before|after)\b/.test(selector))return false;
      return el.matches(selector);
    }catch(e){return false;}
  }

  let stylesheetSwapSerial=Promise.resolve();
  function atomicSwapStylesheet(link,version,param){
    return new Promise(function(resolve){
      if(!link||!link.parentNode){resolve();return;}
      let settled=false;const parent=link.parentNode;const replacement=link.cloneNode(true);replacement.removeAttribute('data-vwb-refreshing');replacement.setAttribute('data-vwb-refreshing','1');
      try{const u=new URL(cleanLiveHref(link.href),location.href);u.searchParams.set(param||'__vwb_live',String(version||Date.now()));replacement.href=u.href;}catch(_){resolve();return;}
      const finish=function(ok){if(settled)return;settled=true;if(ok){requestAnimationFrame(function(){if(link.parentNode)link.parentNode.removeChild(link);replacement.removeAttribute('data-vwb-refreshing');resolve();});}else{if(replacement.parentNode)replacement.parentNode.removeChild(replacement);resolve();}};
      replacement.addEventListener('load',function(){finish(true);},{once:true});replacement.addEventListener('error',function(){finish(false);},{once:true});
      parent.insertBefore(replacement,link.nextSibling);setTimeout(function(){finish(!!replacement.sheet);},1400);
    });
  }
  async function atomicRefreshStyleLinks(links,version,param){
    const stable=(links||[]).filter(function(link){return link&&link.parentNode&&!link.hasAttribute('data-vwb-refreshing');});
    stylesheetSwapSerial=stylesheetSwapSerial.then(function(){return Promise.all(stable.map(function(link){return atomicSwapStylesheet(link,version,param);}));},function(){return Promise.all(stable.map(function(link){return atomicSwapStylesheet(link,version,param);}));});
    await stylesheetSwapSerial;
  }
  async function refreshExternalSheet(href,version){
    const links=Array.prototype.filter.call(document.querySelectorAll('link[rel~="stylesheet"]:not([data-vwb-refreshing])'),function(l){try{return new URL(cleanLiveHref(l.href),location.href).pathname===new URL(href,location.href).pathname;}catch(e){return false;}});
    await atomicRefreshStyleLinks(links,version,'__vwbv');
    Object.keys(STATE.preview).forEach(function(p){delete STATE.preview[p];});renderPreviewRule();refreshFields();updateBox();
  }

  let deleteConfirmResolve=null;
  function resolveDeleteConfirm(ok){
    if(!confirmDialog.classList.contains('open'))return;confirmDialog.classList.remove('open');confirmDialog.setAttribute('aria-hidden','true');
    const resolve=deleteConfirmResolve;deleteConfirmResolve=null;if(resolve)resolve(!!ok);
  }
  confirmDialog.querySelector('[data-action=cancel]').onclick=function(){resolveDeleteConfirm(false);};
  confirmDialog.querySelector('[data-action=confirm]').onclick=function(){resolveDeleteConfirm(true);};
  confirmDialog.addEventListener('pointerdown',function(e){if(e.target===confirmDialog)resolveDeleteConfirm(false);});
  function confirmDeleteTargets(elements){
    const targets=elements.filter(Boolean);
    const single=targets.length===1;
    const el=targets[0];
    const direct=single&&el.children?el.children.length:0;
    const descendants=single?el.querySelectorAll('*').length:0;
    const title=confirmDialog.querySelector('.title'),message=confirmDialog.querySelector('.message'),meta=confirmDialog.querySelector('.meta'),danger=confirmDialog.querySelector('[data-action=confirm]');
    title.textContent=single?'Cet élément contient des éléments enfants':'Supprimer '+targets.length+' éléments sélectionnés ?';
    message.textContent=single?'La suppression du parent supprimera aussi tout son contenu HTML enfant.':'Cette action supprimera toutes les cibles choisies, ainsi que leurs descendants. Elle pourra être annulée en une seule étape.';
    if(single){const nested=Math.max(0,descendants-direct);meta.textContent=labelFor(el)+'\n'+direct+' enfant'+(direct>1?'s':'')+' direct'+(direct>1?'s':'')+(nested?' · '+nested+' descendant'+(nested>1?'s':'')+' imbriqué'+(nested>1?'s':'' ):'');}
    else meta.textContent=targets.slice(0,10).map(labelFor).join('\n')+(targets.length>10?'\n… et '+(targets.length-10)+' autres':'');
    danger.textContent=single?'Supprimer le parent et ses enfants':'Supprimer les '+targets.length+' éléments';
    confirmDialog.classList.add('open');confirmDialog.setAttribute('aria-hidden','false');
    const cancel=confirmDialog.querySelector('[data-action=cancel]');setTimeout(function(){cancel.focus();},0);
    return new Promise(function(resolve){deleteConfirmResolve=resolve;});
  }
  function confirmDeleteTree(el){return confirmDeleteTargets([el]);}
  // Capture avant mutation : le style position:relative d'un frère survivant
  // repose sur une position dans le flux qui peut changer à la suppression.
  function captureDeleteVisualSnapshot(){
    if(pageZoom!==100)return null;
    const bodyStyle=getComputedStyle(document.body),htmlStyle=getComputedStyle(document.documentElement);
    if(bodyStyle.position!=='static'||htmlStyle.position!=='static'||bodyStyle.transform!=='none'||htmlStyle.transform!=='none')return null;
    const items=[];
    document.querySelectorAll('body > img[data-vwb-node]').forEach(function(el){
      if(isBuilder(el))return;
      const r=el.getBoundingClientRect();
      if(r.width>0&&r.height>0)items.push({nodeId:el.getAttribute('data-vwb-node'),x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height});
    });
    return {mode:'initial-containing-block',zoom:pageZoom,items:items};
  }
  async function requestDeleteSelected(origin){
    if(!canMutate()){notice.textContent='🔒 Lecture seule · suppression interdite sur un site externe.';return false;}
    const initiallySelected=selectionTargets();
    // Deleting a selected parent already deletes its children. Never submit
    // overlapping dynamic targets as separate source edits.
    const selected=initiallySelected.filter(el=>!initiallySelected.some(other=>other!==el&&other.contains(el)));
    if(!selected.length){notice.textContent='⚠ Sélectionne un élément à supprimer.';return false;}
    if(selected.some(el=>/^(html|head|body)$/i.test(el.tagName))){notice.textContent='⚠ Suppression bloquée : un élément structurel fait partie de la sélection.';return false;}
    // Release 1.0: HTML source is the only deletable owner. Elements created
    // at runtime by JavaScript remain inspectable and CSS-editable (including
    // move/resize), but VWB never rewrites their JavaScript creation code.
    const dynamicTarget=selected.some(function(el){return !el.hasAttribute('data-vwb-node');});
    // A browser-created <tbody> or <colgroup> is not a JS-generated descendant.
    // Keep blocking genuinely dynamic descendants, but allow source-backed HTML.
    const generatedDescendant=selected.some(hasNonSourceDescendant);
    if(dynamicTarget||generatedDescendant){
      const explanation=dynamicTarget
        ? 'Élément généré par JavaScript : suppression indisponible depuis VWB. Modifie son fichier source pour le supprimer.'
        : 'Ce conteneur contient des éléments générés par JavaScript : suppression indisponible depuis VWB.';
      notice.textContent='⚠ '+explanation+(selected.length>1?' Aucun élément supprimé.':'');
      return false;
    }
    // Figer les références au moment de l'intention, AVANT la confirmation.
    // Aucun changement de sélection ne doit réorienter la suppression.
    const frozen=selected.map(el=>({element:el,...frozenDeleteTarget(el)}));
    const group=frozen.length>1;
    const mustConfirm=group||frozen[0].element.querySelectorAll('*').length>0;
    if(mustConfirm){const ok=await confirmDeleteTargets(frozen.map(x=>x.element));if(!ok){notice.textContent='Suppression annulée';return false;}}
    if(frozen.some(x=>!document.contains(x.element)||x.domPath!==liveSourcePath(x.element)||x.nodeId!==(x.element.getAttribute('data-vwb-node')||''))){
      notice.textContent='Suppression annulée : le DOM ou la sélection a changé. Recharge l’aperçu.';return false;
    }
    // Figé au même instant que la sélection, AVANT l'écriture HTML.
    const visualSnapshot=captureDeleteVisualSnapshot();
    let result;
    if(group){
      // Refuse any mixed or dynamic selection atomically, even after a live DOM update.
      if(frozen.some(x=>!x.nodeId)){
        notice.textContent='⚠ Suppression indisponible : élément généré par JavaScript. Aucun élément supprimé.';
        return false;
      }
      const targets=frozen.map(x=>x.nodeId
        ? {nodeId:x.nodeId,domPath:x.domPath,tag:x.tag}
        : {nodeId:'',tag:x.tag,dynamic:duplicateDynamicTrace(x.element)});
      result=await postJson('/__vwb/html',{action:'deleteBatch',sourceSignature:CONFIG.sourceSignature,targets:targets,visualSnapshot:visualSnapshot,origin:origin||'unknown'});
      markSelfVersion(result);syncHistoryButtons(result);
    }else{
      const x=frozen[0];
      const request={action:'delete',nodeId:x.nodeId,sourceSignature:CONFIG.sourceSignature,target:{nodeId:x.nodeId,domPath:x.domPath,tag:x.tag},visualSnapshot:visualSnapshot,origin:origin||'unknown'};
      if(!x.nodeId)request.dynamic=duplicateDynamicTrace(x.element);
      result=await postJson('/__vwb/html',request);markSelfVersion(result);syncHistoryButtons(result);
    }
    if(!result||!result.ok){notice.textContent='⚠ '+(result?.error||'Suppression refusée · aucune modification');return false;}
    // L'ancien geste déclenchait toujours un seamless-reload et vidait la
    // console de l'iframe. Synchroniser la suppression dans le DOM courant.
    // IMPORTANT : ne pas appliquer la sélection précédente à un frère renuméroté.
    const deletedElements=frozen.map(function(x){return x.element;});
    clearSelection('deleted');
    const liveUpdated=await syncStructuralHtmlChange(group?'deleteBatch':'delete',deletedElements,result.version);
    const successMessage='✓ '+(group?'Suppression groupée':'Suppression')+' enregistrée · Annuler disponible';
    notice.textContent=successMessage+(liveUpdated?'':' · synchronisation complète nécessaire');
    if(!liveUpdated){
      try{sessionStorage.setItem('__vwb_post_delete_notice_v1',JSON.stringify({text:successMessage,at:Date.now()}));}catch(_){}
      setTimeout(function(){reloadVwbPage();},90);
    }
    return true;
  }

  // Trace structurelle de l'élément rendu. Les indices d'enfants permettent
  // de cibler UN descendant d'un composant dynamique, sans dupliquer tous ses frères.
  function duplicateDynamicTrace(el){
    const ancestors=[];let current=el,indices=[];
    for(let depth=0;current&&depth<11&&!isBuilder(current);depth++){
      if(current.nodeType!==1)break;
      const classes=Array.from(current.classList||[]).filter(c=>!c.startsWith('__vwb_')).slice(0,30);
      const title=current.querySelector?.('.mode-title')?.textContent?.trim()||'';
      let occurrence=-1;
      if(classes.length){try{const selector=current.tagName.toLowerCase()+classes.map(c=>'.'+CSS.escape(c)).join('');occurrence=Array.from(document.querySelectorAll(selector)).indexOf(current);}catch(_){}}
      ancestors.push({tag:current.tagName.toLowerCase(),classes:classes,text:directText(current).trim().slice(0,250),title:title.slice(0,250),path:indices.slice(),occurrence:occurrence,containsIds:!!(current.id||current.querySelector('[id]'))});
      const parent=current.parentElement;if(!parent||isBuilder(parent))break;
      const idx=Array.prototype.indexOf.call(parent.children,current);if(idx<0)break;
      indices.unshift(idx);current=parent;
    }
    return {ancestors:ancestors};
  }
  async function htmlAction(action,extra,reload){
    if(!STATE.nodeId&&!['duplicate','delete','setText'].includes(action)){notice.textContent='HTML généré par JavaScript : modification du fichier source requise.';return {ok:false,error:'Élément HTML dynamique'};}
    // During rich-text editing, formatting wrappers have no data-vwb-node.
    // They are NOT evidence of JS origin when the source-backed element was
    // clean when editing started. Limit this exception to this very save.
    const allowRichTextMarkup=action==='setInnerHtml'&&extra?.fromVwbRichText===true&&
      STATE.richTextStaticOwner===STATE.selected&&STATE.selected?.hasAttribute('data-vwb-node')&&
      Array.from(STATE.selected.querySelectorAll('*:not([data-vwb-node])')).every(function(n){
        return /^(B|STRONG|I|EM|U|S|STRIKE|A|SPAN|CODE|BR|FONT|DIV)$/.test(n.tagName);
      });
    if(STATE.nodeId&&['setInnerHtml','setText','delete','duplicate'].includes(action)&&STATE.selected&&!allowRichTextMarkup&&hasNonSourceDescendant(STATE.selected)){
      notice.textContent='Action HTML refusée : ce conteneur contient des éléments créés par JavaScript.';
      return {ok:false,error:'Contenu généré par JavaScript'};
    }
    notice.textContent=action==='duplicate'?'Duplication persistante en cours…':'Modification HTML…';
    const mutationTarget=STATE.selected;
    const request=Object.assign({nodeId:STATE.nodeId,action:action},extra||{});
    delete request.fromVwbRichText;
    if(['duplicate','delete','setText'].includes(action)&&!STATE.nodeId)request.dynamic=extra&&extra.dynamic?extra.dynamic:duplicateDynamicTrace(STATE.selected);
    const result=await postJson('/__vwb/html',request);markSelfVersion(result);syncHistoryButtons(result);
    if(!result.ok){notice.textContent=result.error||'Modification HTML impossible';return result;}
    if(result.change){sourceLabel.textContent=result.change.file+':'+result.change.line;notice.textContent='✓ '+result.change.file+':'+result.change.line+' · '+result.change.detail;}
    if(reload){
      // Les duplications statiques n'ont pas à vider la console Chromium.
      // Ne pas simuler un clonage JS si le serveur a modifié du code dynamique.
      let synchronized=false;
      if(action==='duplicate'&&mutationTarget?.hasAttribute('data-vwb-node'))
        synchronized=await syncStructuralHtmlChange('duplicate',[mutationTarget],result.version);
      else if(action!=='duplicate')synchronized=await softRefreshDocument(result.version);
      if(!synchronized){notice.textContent='✓ Source enregistrée · actualisation nécessaire';setTimeout(function(){reloadVwbPage();},100);}
    }
    return result;
  }
  function setAttr(name,value){if(value===''){STATE.selected.removeAttribute(name);htmlAction('removeAttribute',{name:name},false);}else{STATE.selected.setAttribute(name,value);htmlAction('setAttribute',{name:name,value:value},false);}}
  function setBooleanAttr(name,on){if(on){STATE.selected.setAttribute(name,'');htmlAction('setAttribute',{name:name,value:name},false);}else{STATE.selected.removeAttribute(name);htmlAction('removeAttribute',{name:name},false);}}

  function captureVwbViewState(){
    return{pageX:window.scrollX||0,pageY:window.scrollY||0,drawerTop:drawer?drawer.scrollTop:0,drawerLeft:drawer?drawer.scrollLeft:0,tabsLeft:tabs?tabs.scrollLeft:0,breadcrumbsLeft:breadcrumbs?breadcrumbs.scrollLeft:0,searchTop:searchList?searchList.scrollTop:0};
  }
  function restoreVwbViewState(state){
    if(!state)return;const apply=function(){try{window.scrollTo(state.pageX,state.pageY);}catch(_){}if(drawer){drawer.scrollTop=state.drawerTop;drawer.scrollLeft=state.drawerLeft;}if(tabs)tabs.scrollLeft=state.tabsLeft;if(breadcrumbs)breadcrumbs.scrollLeft=state.breadcrumbsLeft;if(searchList)searchList.scrollTop=state.searchTop;updateBox();};apply();requestAnimationFrame(apply);setTimeout(apply,90);
  }
  async function performHistory(kind){
    if(STATE.textEditing||!STATE.edit||EXTERNAL_READONLY)return;const viewState=captureVwbViewState();notice.textContent=kind==='undo'?'Annulation…':'Rétablissement…';const result=await postJson('/__vwb/'+kind,{});markSelfVersion(result);syncHistoryButtons(result);
    if(!result.ok){notice.textContent=result.error||'Impossible';restoreVwbViewState(viewState);return;}
    const historyMessage=result.change?(kind==='undo'?'↶ ':'↷ ')+result.change.detail:(kind==='undo'?'↶ Modification annulée':'↷ Modification rétablie');if(result.change)sourceLabel.textContent=result.change.file+':'+result.change.line;notice.textContent=historyMessage;
    const change=result.workspaceChange||null;let handled=false;if(change)handled=await applyLiveWorkspaceChange(change,result.version);
    if(STATE.tab==='Modifs')void renderHistoryFields(); // Actualiser uniquement après une vraie action, jamais sur clic vide.
    if(handled){notice.textContent=historyMessage;restoreVwbViewState(viewState);return;}
    try{sessionStorage.setItem('__vwb_restore_view',JSON.stringify(viewState));}catch(_){}setTimeout(function(){reloadVwbPage();},90);
  }
  // Etat réel de l'historique, indépendant du toggle ON/OFF.
  let vwbHistoryAvailability={canUndo:false,canRedo:false};
  let vwbHistoryRequestToken=0;
  function refreshHistoryAvailability(){
    const token=++vwbHistoryRequestToken;
    if(!STATE.edit||EXTERNAL_READONLY)return;
    void getJson('/__vwb/history').then(function(result){
      if(token!==vwbHistoryRequestToken||!STATE.edit||!result||result.ok===false)return;
      syncHistoryButtons(result);
    }).catch(function(){});
  }
  function syncHistoryButtons(data){
    if(!data)return;
    vwbHistoryAvailability={canUndo:!!data.canUndo,canRedo:!!data.canRedo};
    undoBtn.disabled=!STATE.edit||EXTERNAL_READONLY||!vwbHistoryAvailability.canUndo;
    redoBtn.disabled=!STATE.edit||EXTERNAL_READONLY||!vwbHistoryAvailability.canRedo;
    [[undoBtn,data.undoLabel?'Annuler : '+data.undoLabel:'Rien à annuler'],[redoBtn,data.redoLabel?'Rétablir : '+data.redoLabel:'Rien à rétablir']].forEach(function(entry){
      const button=entry[0],next=entry[1];
      // Avoid rewriting the title every 650ms: it was closing the tooltip.
      const current=button.getAttribute('title')||button.getAttribute('data-vwb-action-tip');
      if(current!==next)button.title=next;
    });
    if(historyPopup.classList.contains('open'))void refreshHistoryPopup(false);
  }
  function markSelfVersion(data){if(data&&typeof data.version==='number')STATE.lastVersion=data.version;}

  function startTextEdit(el){
    if(!canMutate()){notice.textContent='🔒 Lecture seule · édition de texte interdite sur un site externe.';return;}
    if(!el||STATE.textEditing)return;
    const dynamicDescendant=hasNonSourceDescendant(el);
    if(dynamicDescendant||(!el.hasAttribute('data-vwb-node')&&el.children.length)){
      notice.textContent='Édition texte : ce bloc contient du HTML dynamique imbriqué. Sélectionne directement un élément texte sans enfant.';
      return;
    }
    // Édition réelle possible sur un texte JS simple, dont la source AST sera
    // vérifiée à la sauvegarde. Aucun index.html n’est altéré artificiellement.
    STATE.textDynamic=!el.hasAttribute('data-vwb-node');
    STATE.textDynamicTrace=STATE.textDynamic?duplicateDynamicTrace(el):null;
    // Distinguish real JS descendants from <em>/<a>/<strong> added by
    // contenteditable *after* the edit began.
    STATE.richTextStaticOwner=el.hasAttribute('data-vwb-node')&&!hasNonSourceDescendant(el)?el:null;
    STATE.textEditing=true;STATE.textOriginal=el.innerHTML;STATE.textOriginalText=el.textContent||'';STATE.savedTextRange=null;STATE.linkEditingAnchor=null;el.classList.add('__vwb_text_editing');el.setAttribute('contenteditable','true');el.setAttribute('spellcheck','false');
    // Les fleches sont des commandes natives du curseur contenteditable.
    // Ne pas les laisser remonter aux raccourcis globaux / gestionnaires du site.
    // Aucun preventDefault ici : Chromium gere les lignes, selections et RTL.
    if(!el.__vwbTextArrowHandler){
      el.__vwbTextArrowHandler=function(e){
        if(!STATE.textEditing||STATE.selected!==el)return;
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')e.stopPropagation();
      };
      el.addEventListener('keydown',el.__vwbTextArrowHandler);
    }
    try{el.focus({preventScroll:true});}catch(e){el.focus();}textbar.style.display='flex';const savedTextbarPos=loadTextbarPosition();STATE.textbarManual=!!savedTextbarPos;if(savedTextbarPos){textbar.style.left=savedTextbarPos.left+'px';textbar.style.top=savedTextbarPos.top+'px';}else updateTextbar(true);syncTextFormatButtons();notice.textContent=IS_MAC?'Édition texte · Tab = 4 espaces · ⌘Entrée pour enregistrer · Échap pour annuler':'Édition texte · Tab = 4 espaces · Ctrl+Entrée pour enregistrer · Échap pour annuler';
  }
  async function saveTextEdit(){
    if(!STATE.textEditing||!STATE.selected)return;const html=cleanInnerHtml(STATE.selected);STATE.selected.removeAttribute('contenteditable');STATE.selected.removeAttribute('spellcheck');STATE.selected.classList.remove('__vwb_text_editing');STATE.textEditing=false;textbar.style.display='none';hideLinkPanel(false);STATE.savedTextRange=null;STATE.linkEditingAnchor=null;
    const dynamic=!!STATE.textDynamic;STATE.textDynamic=false;
    const temp=document.createElement('div');temp.innerHTML=html;
    const plain=temp.textContent||'';
    const result=await htmlAction(dynamic?'setText':'setInnerHtml',dynamic?{value:plain,dynamicOriginal:STATE.textOriginalText||'',dynamic:STATE.textDynamicTrace}:{value:html,fromVwbRichText:true},false);
    STATE.richTextStaticOwner=null;
    STATE.textDynamicTrace=null;
    STATE.textOriginalText='';
    if(result&&result.ok)setTimeout(function(){reloadVwbPage();},100);
    else if(dynamic){notice.textContent=(result&&result.error)||'Texte dynamique non sauvegardé : aucune source JavaScript unique.';setTimeout(function(){reloadVwbPage();},450);} 
  }
  function cancelTextEdit(){if(!STATE.textEditing||!STATE.selected)return;STATE.selected.innerHTML=STATE.textOriginal;STATE.selected.removeAttribute('contenteditable');STATE.selected.removeAttribute('spellcheck');STATE.selected.classList.remove('__vwb_text_editing');STATE.textEditing=false;STATE.textDynamic=false;STATE.textDynamicTrace=null;STATE.richTextStaticOwner=null;STATE.textOriginalText='';textbar.style.display='none';hideLinkPanel(false);STATE.savedTextRange=null;STATE.linkEditingAnchor=null;notice.textContent='Édition texte annulée';updateBox();}
  function cleanInnerHtml(el){const clone=el.cloneNode(true);
    // Toutes les interfaces/style/script injectés par VWB sont hors du HTML du projet.
    // L’éditeur HTML interne ne doit ni les afficher ni les enregistrer.
    clone.querySelectorAll('[id^="__vwb_"], [data-vwb-ui], style#__vwb_overlay_styles, script#__vwb_overlay_script, script#__vwb_console_bootstrap').forEach(function(node){node.remove();});
    clone.querySelectorAll('style').forEach(function(node){if((node.textContent||'').includes('#__vwb_root')||(node.textContent||'').includes('--vwb-bg'))node.remove();});
    clone.querySelectorAll('*').forEach(function(n){n.removeAttribute('data-vwb-node');n.classList&&Array.from(n.classList).filter(function(c){return c.startsWith('__vwb_');}).forEach(function(c){n.classList.remove(c);});if(n.getAttribute('class')==='')n.removeAttribute('class');});
    // Normaliser uniquement les espaces résiduels hors des balises où ils comptent.
    // Un texte utilisateur, <pre>, <textarea> ou <script> doit rester inchangé.
    const walk=document.createTreeWalker(clone,NodeFilter.SHOW_TEXT);
    let t;while((t=walk.nextNode())){
      const parent=t.parentElement;
      if(parent&&parent.closest('pre,textarea,script,style,code'))continue;
      if(!t.nodeValue.includes('\n'))continue;
      t.nodeValue=t.nodeValue.replace(/(?:[ \t]*\r?\n){3,}/g,'\n\n');
    }
    const cleaned=clone.innerHTML.replace(/​/g,'');
    // Les longues suites d'espaces injectées autour de body ne doivent pas polluer
    // le champ HTML. Ne pas appliquer cette règle à un élément texte particulier.
    return el===document.body?cleaned.trim():cleaned;}
  function selectionElement(){
    const sel=getSelection();if(!sel||sel.rangeCount===0)return null;let n=sel.anchorNode;if(!n)return null;if(n.nodeType!==1)n=n.parentElement;return n&&STATE.selected&&STATE.selected.contains(n)?n:null;
  }
  function closestEditingAncestor(tag){
    let n=selectionElement();const wanted=String(tag||'').toLowerCase();while(n&&n!==STATE.selected){if(n.tagName&&n.tagName.toLowerCase()===wanted)return n;n=n.parentElement;}if(n===STATE.selected&&n.tagName&&n.tagName.toLowerCase()===wanted)return n;return null;
  }
  function unwrapElement(el){
    if(!el||!el.parentNode)return;const parent=el.parentNode;const first=el.firstChild;while(el.firstChild)parent.insertBefore(el.firstChild,el);parent.removeChild(el);if(first){const r=document.createRange();try{r.setStart(first,0);r.collapse(true);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}catch(_){}}
  }
  function insertTextIndent(){
    if(!STATE.textEditing||!STATE.selected)return;try{STATE.selected.focus({preventScroll:true});}catch(_){}
    const spaces='    ';
    try{if(document.queryCommandSupported&&document.queryCommandSupported('insertText'))document.execCommand('insertText',false,spaces);else throw new Error('fallback');}
    catch(_){const sel=getSelection();if(!sel||sel.rangeCount===0)return;const range=sel.getRangeAt(0);range.deleteContents();const node=document.createTextNode(spaces);range.insertNode(node);range.setStartAfter(node);range.collapse(true);sel.removeAllRanges();sel.addRange(range);}
    syncTextFormatButtons();
  }
  function captureTextRange(){
    if(!STATE.textEditing||!STATE.selected)return null;
    const sel=getSelection();if(!sel||!sel.rangeCount)return STATE.savedTextRange;
    const range=sel.getRangeAt(0);let node=range.commonAncestorContainer;if(node&&node.nodeType!==1)node=node.parentElement;
    if(node&&(node===STATE.selected||STATE.selected.contains(node))){try{STATE.savedTextRange=range.cloneRange();}catch(_){} }
    return STATE.savedTextRange;
  }
  function restoreTextRange(){
    if(!STATE.savedTextRange)return false;try{const sel=getSelection();sel.removeAllRanges();sel.addRange(STATE.savedTextRange.cloneRange());return true;}catch(_){return false;}
  }
  function placeLinkPanel(){
    const r=textbar.getBoundingClientRect();linkShield.classList.add('open');linkShield.setAttribute('aria-hidden','false');linkPanel.classList.add('open');const pr=linkPanel.getBoundingClientRect();let left=Math.max(8,Math.min(innerWidth-pr.width-8,r.left));let top=r.bottom+7;if(top+pr.height>innerHeight-8)top=Math.max(8,r.top-pr.height-7);linkPanel.style.left=left+'px';linkPanel.style.top=top+'px';
  }
  function hideLinkPanel(restore){setLinkPanelError('');linkPanel.classList.remove('open');linkShield.classList.remove('open');linkShield.setAttribute('aria-hidden','true');STATE.linkEditingAnchor=null;if(restore){try{STATE.selected.focus({preventScroll:true});}catch(_){}restoreTextRange();syncTextFormatButtons();}}
  function setLinkPanelError(message){const el=linkPanel.querySelector('#__vwb_link_error');if(!el)return;el.textContent=String(message||'');el.classList.toggle('show',!!String(message||'').trim());}
  function openLinkPanel(){
    if(!STATE.textEditing||!STATE.selected)return;captureTextRange();restoreTextRange();setLinkPanelError('');
    const current=closestEditingAncestor('a');STATE.linkEditingAnchor=current||null;
    const input=linkPanel.querySelector('#__vwb_link_url'),textInput=linkPanel.querySelector('#__vwb_link_text'),blank=linkPanel.querySelector('#__vwb_link_blank'),remove=linkPanel.querySelector('#__vwb_link_remove');
    let rangeText='';try{rangeText=STATE.savedTextRange?STATE.savedTextRange.toString():'';}catch(_){}
    textInput.value=(current?String(current.textContent||''):String(rangeText||''))||'lien';
    input.value=current?(current.getAttribute('href')||''):'https://';blank.checked=!!(current&&current.getAttribute('target')==='_blank');remove.style.display=current?'inline-flex':'none';
    placeLinkPanel();
    /* La fenêtre Lien est modale et contient déjà ses propres instructions :
       ne pas afficher une notification globale par-dessus elle. */
    if(noticeBar.classList.contains('show'))hideNotice(true);
    setTimeout(function(){textInput.focus();textInput.select();},0);
  }
  function applyLinkTarget(anchor,blank){
    if(!anchor)return;if(blank){anchor.setAttribute('target','_blank');const rel=new Set(String(anchor.getAttribute('rel')||'').split(/\s+/).filter(Boolean));rel.add('noopener');anchor.setAttribute('rel',Array.from(rel).join(' '));}
    else{anchor.removeAttribute('target');const rel=String(anchor.getAttribute('rel')||'').split(/\s+/).filter(function(x){return x&&x!=='noopener';});if(rel.length)anchor.setAttribute('rel',rel.join(' '));else anchor.removeAttribute('rel');}
  }
  function applyLinkFromPanel(){
    if(!STATE.textEditing)return;
    const input=linkPanel.querySelector('#__vwb_link_url'),textInput=linkPanel.querySelector('#__vwb_link_text'),blank=linkPanel.querySelector('#__vwb_link_blank');
    const href=String(input.value||'').trim();
    const displayText=String(textInput&&textInput.value||'').trim()||'lien';
    if(!href){setLinkPanelError('Indique une URL avant d’appliquer le lien.');input.focus();return;}setLinkPanelError('');
    try{STATE.selected.focus({preventScroll:true});}catch(_){}restoreTextRange();
    let anchor=STATE.linkEditingAnchor&&document.contains(STATE.linkEditingAnchor)?STATE.linkEditingAnchor:null;
    if(anchor){
      anchor.setAttribute('href',href);
      if(String(anchor.textContent||'')!==displayText)anchor.textContent=displayText;
      applyLinkTarget(anchor,blank.checked);
    }else{
      const sel=getSelection();if(!sel||!sel.rangeCount){setLinkPanelError('Impossible de retrouver la sélection de texte. Ferme la fenêtre avec Annuler puis recommence la sélection.');return;}
      const range=sel.getRangeAt(0);
      const selectedText=String(range.toString()||'');
      if(range.collapsed)anchor=insertCollapsedElement('a',{href:href},displayText);
      else{
        anchor=document.createElement('a');anchor.setAttribute('href',href);
        try{range.surroundContents(anchor);}catch(_){const frag=range.extractContents();anchor.appendChild(frag);range.insertNode(anchor);}
        if(displayText!==selectedText)anchor.textContent=displayText;
      }
      applyLinkTarget(anchor,blank.checked);
    }
    hideLinkPanel(true);captureTextRange();syncTextFormatButtons();notice.textContent='Lien appliqué · texte « '+displayText+' » · il sera enregistré avec le texte.';
  }
  function removeLinkFromPanel(){
    let anchor=STATE.linkEditingAnchor&&document.contains(STATE.linkEditingAnchor)?STATE.linkEditingAnchor:null;if(!anchor){hideLinkPanel(true);return;}unwrapElement(anchor);hideLinkPanel(true);captureTextRange();syncTextFormatButtons();notice.textContent='Lien retiré · enregistre le texte pour valider.';
  }
  linkPanel.querySelector('#__vwb_link_apply').onclick=function(e){e.preventDefault();e.stopPropagation();applyLinkFromPanel();};
  linkPanel.querySelector('#__vwb_link_cancel').onclick=function(e){e.preventDefault();e.stopPropagation();hideLinkPanel(true);};
  linkPanel.querySelector('#__vwb_link_remove').onclick=function(e){e.preventDefault();e.stopPropagation();removeLinkFromPanel();};
  linkShield.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();});
  linkShield.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();});
  linkShield.addEventListener('wheel',function(e){e.preventDefault();e.stopPropagation();},{passive:false});
  ['pointerdown','pointerup','mousedown','mouseup','click','dblclick','contextmenu'].forEach(function(type){document.addEventListener(type,function(e){if(!linkPanel.classList.contains('open')||vwbEventInside(e,linkPanel))return;e.preventDefault();e.stopImmediatePropagation();},true);});
  linkPanel.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();notice.textContent='Fenêtre de lien active · utilise Annuler, Appliquer ou Retirer le lien.';return;}if(e.key==='Tab'){const list=Array.from(linkPanel.querySelectorAll('input,button')).filter(function(x){return x.offsetParent!==null&&!x.disabled;});if(list.length){const i=list.indexOf(vwbUiMount.activeElement||document.activeElement);const next=e.shiftKey?(i<=0?list.length-1:i-1):(i<0||i===list.length-1?0:i+1);e.preventDefault();list[next].focus();}}});
  document.addEventListener('keydown',function(e){if(!linkPanel.classList.contains('open')||vwbEventInside(e,linkPanel))return;e.preventDefault();e.stopImmediatePropagation();},true);
  [linkPanel.querySelector('#__vwb_link_text'),linkPanel.querySelector('#__vwb_link_url')].forEach(function(field){field.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();applyLinkFromPanel();}});});

  function textCommandActive(cmd){
    if(!STATE.textEditing)return false;
    if(cmd==='code')return !!closestEditingAncestor('code');
    if(cmd==='link')return !!closestEditingAncestor('a');
    try{return !!document.queryCommandState(cmd);}catch(_){return false;}
  }
  function syncTextFormatButtons(){
    if(!textbar)return;textbar.querySelectorAll('[data-cmd]').forEach(function(btn){const active=textCommandActive(btn.dataset.cmd);btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',active?'true':'false');});
  }
  function insertCollapsedElement(tag,attrs,text){
    const sel=getSelection();if(!sel||sel.rangeCount===0)return null;const range=sel.getRangeAt(0);range.deleteContents();const el=document.createElement(tag);Object.entries(attrs||{}).forEach(function(pair){el.setAttribute(pair[0],pair[1]);});const node=document.createTextNode(text||'​');el.appendChild(node);range.insertNode(el);const r=document.createRange();r.setStart(node,node.nodeValue.length);r.collapse(true);sel.removeAllRanges();sel.addRange(r);return el;
  }
  function formatText(cmd){
    if(!STATE.textEditing)return;try{STATE.selected.focus({preventScroll:true});}catch(e){}
    if(cmd==='link'){openLinkPanel();return;}
    if(cmd==='code'){
      const current=closestEditingAncestor('code');if(current){unwrapElement(current);syncTextFormatButtons();return;}
      const sel=getSelection();if(!sel||sel.rangeCount===0)return;const range=sel.getRangeAt(0);if(sel.isCollapsed){insertCollapsedElement('code',{},'​');syncTextFormatButtons();return;}
      const code=document.createElement('code');try{range.surroundContents(code);}catch(e){const frag=range.extractContents();code.appendChild(frag);range.insertNode(code);}syncTextFormatButtons();return;
    }
    document.execCommand(cmd,false,null);syncTextFormatButtons();
  }
  function updateTextbar(forceAuto){
    if(STATE.textbarDragging)return; // ne pas repositionner automatiquement pendant une prise
    if(!STATE.textEditing||!STATE.selected){textbar.style.display='none';return;}textbar.style.display='flex';
    if(STATE.textbarManual&&!forceAuto){const p=clampTextbarPosition(parseFloat(textbar.style.left)||8,parseFloat(textbar.style.top)||8);textbar.style.left=p.left+'px';textbar.style.top=p.top+'px';return;}
    const r=pageOverlayRect(STATE.selected);const w=textbar.offsetWidth||360;const left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2));const top=Math.max(8,r.top-(textbar.offsetHeight||36)-8);textbar.style.left=left+'px';textbar.style.top=top+'px';if(linkPanel.classList.contains('open'))placeLinkPanel();
  }

  function clearHover(){document.querySelectorAll('.__vwb_hover').forEach(function(el){el.classList.remove('__vwb_hover');});STATE.liveHoverTarget=null;hideHoverBox();}
  function isBuilder(el){return !!(el&&(el===vwbUiHost||el.getRootNode?.()===vwbUiMount||zoomDock.contains(el)||el===zoomDock||urlDock.contains(el)||el===urlDock||domSearchPanel.contains(el)||el===domSearchPanel||copyFlash.contains(el)||el===copyFlash||root.contains(el)||pageMenu.contains(el)||consolePanel.contains(el)||consoleFab.contains(el)||searchPanel.contains(el)||crumbMenu.contains(el)||childExplorer.contains(el)||confirmDialog.contains(el)||externalNavDialog.contains(el)||beforeBox.contains(el)||groupBefore.contains(el)||hoverBox.contains(el)||previewBox.contains(el)||box.contains(el)||marquee.contains(el)||lassoPreview.contains(el)||multiBoxes.contains(el)||gestureHint.contains(el)||textbar.contains(el)||linkShield.contains(el)||linkPanel.contains(el)||smartMenu.contains(el)||smartTooltip.contains(el)||actionTooltip.contains(el)||loadingTooltip.contains(el)||historyPopup.contains(el)||hoverInfo.contains(el)||vwbFab.contains(el)||noticeBar.contains(el)||el===root||el===pageMenu||el===consolePanel||el===consoleFab||el===searchPanel||el===crumbMenu||el===childExplorer||el===confirmDialog||el===externalNavDialog||el===beforeBox||el===groupBefore||el===hoverBox||el===previewBox||el===box||el===marquee||el===multiBoxes||el===gestureHint||el===textbar||el===linkShield||el===linkPanel||el===smartMenu||el===smartTooltip||el===actionTooltip||el===loadingTooltip||el===historyPopup||el===hoverInfo||el===vwbFab||el===noticeBar));}
  function selectionTargets(){return (STATE.selection&&STATE.selection.length?STATE.selection:[STATE.selected]).filter(function(el,i,a){return !!el&&document.contains(el)&&a.indexOf(el)===i;});}
  // HTML parsing may insert wrappers that are absent from the source file.
  // They are *not* JavaScript-created elements. Confirm the exact source-backed
  // children and their ordinal identities before treating a wrapper as implicit.
  // Restrict this to the native table wrappers that browsers insert predictably.
  function isImplicitSourceTableWrapper(el){
    if(!el||el.nodeType!==1||el.hasAttribute('data-vwb-node'))return false;
    const tag=el.tagName.toUpperCase();
    const childTag=tag==='TBODY'?'TR':tag==='COLGROUP'?'COL':null;
    if(!childTag||el.parentElement?.tagName!=='TABLE')return false;
    const parentId=el.parentElement.getAttribute('data-vwb-node');
    if(!parentId)return false;
    // A script-inserted sibling, or a reordered source row, is NOT an implicit wrapper.
    if(Array.from(el.parentElement.children).filter(x=>x.tagName===tag).length!==1)return false;
    const children=Array.from(el.children);
    return children.length>0&&children.every(function(child,i){
      return child.tagName===childTag&&child.getAttribute('data-vwb-node')===parentId+'/'+childTag.toLowerCase()+':'+(i+1);
    });
  }
  function hasNonSourceDescendant(el){
    return Array.from(el.querySelectorAll('*:not([data-vwb-node])')).some(function(child){
      if(isBuilder(child)||!child.getClientRects().length)return false;
      if(isImplicitSourceTableWrapper(child))return false;
      return true;
    });
  }

  // Construire un chemin DOM indépendant des identifiants VWB injectés.
  // Si le navigateur a réorganisé un HTML invalide, l'écriture destructive
  // est refusée au lieu de cibler arbitrairement un autre élément.
  function liveSourcePath(el){
    if(!el||el.nodeType!==1)return '';
    const parts=[];let n=el;
    for(let depth=0;n&&n.nodeType===1&&depth<80;n=n.parentElement,depth++){
      if(isBuilder(n))return '';
      // Skip only verified browser-generated table wrappers, never JS-created nodes.
      if(isImplicitSourceTableWrapper(n))continue;
      const tag=n.tagName.toLowerCase();
      let ordinal=1;
      for(let sibling=n.previousElementSibling;sibling;sibling=sibling.previousElementSibling){
        if(isBuilder(sibling))continue;
        if(sibling.tagName.toLowerCase()===tag)ordinal++;
      }
      parts.unshift(tag+':'+ordinal);
    }
    return parts.join('/');
  }
  function frozenDeleteTarget(el){return {nodeId:el.getAttribute('data-vwb-node')||'',domPath:liveSourcePath(el),tag:el.tagName.toLowerCase()};}
  function selectionNodeIds(){return selectionTargets().map(function(el){return el.getAttribute('data-vwb-node')||'';}).filter(Boolean);}
  function persistSelection(){try{const ids=selectionNodeIds();if(ids.length)sessionStorage.setItem('__vwb_sel_nodes',JSON.stringify(ids));else sessionStorage.removeItem('__vwb_sel_nodes');if(STATE.nodeId)sessionStorage.setItem('__vwb_sel_node',STATE.nodeId);else sessionStorage.removeItem('__vwb_sel_node');}catch(_){}}
  function updateMultiSelectionBoxes(){
    multiBoxes.innerHTML='';
    const targets=selectionTargets();
    if(!canInspect()||targets.length<=1)return;
    targets.forEach(function(el){
      if(el===STATE.selected||!document.contains(el)||isBuilder(el))return;
      let r;try{r=pageOverlayRect(el);}catch(_){return;}
      if(!r||r.width<=0||r.height<=0||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth)return;
      const frame=document.createElement('div');frame.className='__vwb_multi_box';frame.style.left=r.left+'px';frame.style.top=r.top+'px';frame.style.width=r.width+'px';frame.style.height=r.height+'px';
      const tag=document.createElement('span');tag.className='tag';tag.textContent=labelFor(el);frame.appendChild(tag);multiBoxes.appendChild(frame);
    });
  }
  function syncSelectionClasses(){document.querySelectorAll('.__vwb_selected,.__vwb_selected_multi').forEach(function(el){el.classList.remove('__vwb_selected','__vwb_selected_multi');});selectionTargets().forEach(function(el){el.classList.add(el===STATE.selected?'__vwb_selected':'__vwb_selected_multi');});updateMultiSelectionBoxes();}
  // Un élément créé après le chargement (JS/React/Vue) n'existe pas dans le
  // HTML sérialisé : ne jamais lui inventer un nodeId HTML.
  // On exige à la place un sélecteur auteur stable et UNIQUE avant d'écrire du CSS.
  function stableDynamicSelector(el){
    if(!el||el.nodeType!==1)return '';
    function unique(candidate){try{return candidate&&document.querySelectorAll(candidate).length===1&&el.matches(candidate)?candidate:'';}catch(_){return '';}}
    if(el.id&&!el.id.startsWith('__vwb_')){const found=unique('#'+CSS.escape(el.id));if(found)return found;}
    const tag=el.tagName.toLowerCase();
    const classes=Array.from(el.classList).filter(c=>c&&!c.startsWith('__vwb_'));
    // Préférer une classe d'auteur unique à un chemin :nth-of-type fragile.
    for(const cls of classes.slice().sort((a,b)=>(Number(b.includes('--'))-Number(a.includes('--')))||(b.length-a.length))){const found=unique(tag+'.'+CSS.escape(cls));if(found)return found;}
    if(classes.length){const found=unique(tag+'.'+classes.map(c=>CSS.escape(c)).join('.'));if(found)return found;}
    // Enfants JS : remonter vers un parent auteur unique, puis redescendre
    // avec des classes réelles, sans nth-of-type volatile.
    let child=el,parent=el.parentElement;
    for(let depth=0;parent&&depth<6&&parent!==document.documentElement;parent=parent.parentElement,depth++){
      if(isBuilder(parent))break;
      const anchorId=parent.id&&!parent.id.startsWith('__vwb_')?'#'+CSS.escape(parent.id):'';
      const anchorClasses=Array.from(parent.classList).filter(c=>c&&!c.startsWith('__vwb_'));
      const anchors=[];
      if(anchorId)anchors.push(anchorId);
      for(const cls of anchorClasses)anchors.push(parent.tagName.toLowerCase()+'.'+CSS.escape(cls));
      for(const anchor of anchors){
        try{if(document.querySelectorAll(anchor).length!==1)continue;}catch(_){continue;}
        const path=[];let node=el;
        while(node&&node!==parent){
          const names=Array.from(node.classList).filter(c=>c&&!c.startsWith('__vwb_'));
          let segment=node.tagName.toLowerCase();
          if(names.length)segment+='.'+names.map(CSS.escape).join('.');
          path.unshift(segment);node=node.parentElement;
        }
        if(node===parent){const result=unique(anchor+' > '+path.join(' > '));if(result)return result;}
      }
      child=parent;
    }
    return '';
  }

  // V0.8.49 — Cible JS sans ID et avec classe répétée (.box, .card...).
  // :nth-child(n of selector) compte UNIQUEMENT les frères qui correspondent au
  // sélecteur auteur. Contrairement à :nth-of-type(n), l'insertion d'un frère
  // d'une autre classe ne décale pas l'index. Jamais d'ID fictif ni de modification JS.
  // Un ancrage auteur unique (ou body) et une classe réelle sur la cible sont
  // obligatoires. Si l'unicité est incertaine, conserver le refus d'écriture.
  function groupedDynamicSelector(el){
    if(!el||el.nodeType!==1||el.hasAttribute('data-vwb-node'))return '';
    const parent=el.parentElement;
    if(!parent||isBuilder(parent))return '';
    const classes=Array.from(el.classList).filter(c=>c&&!c.startsWith('__vwb_'));
    if(!classes.length)return '';
    let anchor='';
    if(parent===document.body)anchor='body';
    else if(parent===document.documentElement)anchor='html';
    else anchor=stableDynamicSelector(parent);
    if(!anchor)return '';
    // Exiger un groupe de même classe clairement reconnaissable. On privilégie
    // une classe commune réelle, puis l'ensemble exact des classes auteur.
    const tag=el.tagName.toLowerCase();
    const patterns=classes.map(cls=>tag+'.'+CSS.escape(cls));
    if(classes.length>1)patterns.push(tag+'.'+classes.map(CSS.escape).join('.'));
    for(const pattern of patterns){
      let siblings;
      try{siblings=Array.from(parent.children).filter(node=>node.matches(pattern));}
      catch(_){continue;}
      if(siblings.length<2||!siblings.includes(el))continue;
      const index=siblings.indexOf(el)+1;
      const selector=anchor+' > '+pattern+':nth-child('+index+' of '+pattern+')';
      try{if(document.querySelectorAll(selector).length===1&&document.querySelector(selector)===el)return selector;}
      catch(_){continue;}
    }
    return '';
  }
  function setPrimaryContext(el){
    STATE.selected=el||null;
    STATE.nodeId=el?(el.getAttribute('data-vwb-node')||''):'';
    STATE.selector=el?(STATE.nodeId?uniqueSelector(el):(stableDynamicSelector(el)||groupedDynamicSelector(el)||uniqueSelector(el))):'';
  }
  function dynamicCssSource(source){
    if(STATE.nodeId)return source;
    // Ne pas écrire dans un style inline d'un élément absent du HTML source,
    // ni dans un <style> injecté par JS dont l'index serait ambigu.
    const candidates=collectStyleCandidates('__vwb_dynamic__').sheets;
    const external=source?.kind==='external'?source:candidates.filter(s=>s?.kind==='external').slice(-1)[0];
    const target=STATE.selector+STATE.pseudo;
    if(external){
      return {kind:'external',href:external.href,existing:!!(source?.kind==='external'&&normalizeSelectorText(source.sourceSelector)===normalizeSelectorText(target)),sourceSelector:target,ancestors:STATE.media?['@media '+STATE.media]:[],ordinal:0};
    }
    return {kind:'html-style',existing:false,sourceSelector:target,ancestors:STATE.media?['@media '+STATE.media]:[],ordinal:0};
  }
  function cssTargetForSelection(target,source){
    if(STATE.nodeId)return source;
    const stable=stableDynamicSelector(target)||groupedDynamicSelector(target);
    if(!stable){return null;}
    STATE.selector=stable;
    return dynamicCssSource(source);
  }
  function setSelectionElements(elements,options){
    options=options||{};let list=(elements||[]).filter(function(el,i,a){return !!el&&!isBuilder(el)&&document.contains(el)&&a.indexOf(el)===i;});
    if(options.append)list=selectionTargets().concat(list).filter(function(el,i,a){return a.indexOf(el)===i;});
    if(!list.length){clearSelection(options.reason||'canvas');return;}
    const primary=options.primary&&list.includes(options.primary)?options.primary:list[list.length-1];
    if(STATE.textEditing&&STATE.selected!==primary)cancelTextEdit();clearGestureClasses();hideGestureHint();STATE.hoveredSelected=false;hideCrumbMenu();hideChildExplorer();clearCrumbPreview();clearHover();STATE.preview={};renderPreviewRule();STATE.selection=list;setPrimaryContext(primary);STATE.emptyReason='';syncSelectionClasses();persistSelection();if(INSPECT_ONLY){sourceLabel.textContent='🌐 '+(CONFIG.externalSourceHost||'Site externe')+' · lecture seule';sourceLabel.title=(typeof externalCurrentUrl!=='undefined'&&externalCurrentUrl)||CONFIG.externalSourceUrl||'';}else sourceLabel.textContent='';renderBreadcrumbs();renderFields();updateBox();syncCssContextControls();
  }
  function clearSelection(reason){if(STATE.textEditing){cancelTextEdit();return;}clearGestureClasses();hideGestureHint();STATE.hoveredSelected=false;hideCrumbMenu();hideChildExplorer();hideLinkPanel(false);clearCrumbPreview();clearHover();document.querySelectorAll('.__vwb_selected,.__vwb_selected_multi').forEach(function(el){el.classList.remove('__vwb_selected','__vwb_selected_multi');});multiBoxes.innerHTML='';STATE.selection=[];setPrimaryContext(null);syncCssContextControls();STATE.emptyReason=reason||'';STATE.preview={};try{sessionStorage.removeItem('__vwb_sel_node');sessionStorage.removeItem('__vwb_sel_nodes');}catch(_){}if(INSPECT_ONLY){sourceLabel.textContent='🌐 '+(CONFIG.externalSourceHost||'Site externe')+' · lecture seule';sourceLabel.title=(typeof externalCurrentUrl!=='undefined'&&externalCurrentUrl)||CONFIG.externalSourceUrl||'';}else sourceLabel.textContent='';renderPreviewRule();renderBreadcrumbs();box.style.display='none';renderFields();}
  function select(el,options){
    options=options||{};
    // Le survol ou une notification ne peut pas changer la sélection en cours de geste.
    if(STATE.dragging||STATE.resizing)return;
    if(!canInspect()||!el||isBuilder(el))return;
    if(options.additive){let list=selectionTargets();const exists=list.includes(el);if(options.toggle&&exists){list=list.filter(function(x){return x!==el;});if(!list.length){clearSelection('canvas');return;}setSelectionElements(list,{primary:STATE.selected===el?list[list.length-1]:STATE.selected});return;}list=list.concat([el]);setSelectionElements(list,{primary:el});return;}
    setSelectionElements([el],{primary:el});
  }
  function labelFor(el){const id=el.id?'#'+el.id:'';const cls=[].slice.call(el.classList).filter(function(c){return !c.startsWith('__vwb_');}).slice(0,3).map(function(c){return'.'+c;}).join('');return'<'+el.tagName.toLowerCase()+id+cls+'>';}
  function updateBox(){
    if(!STATE.selected||!document.contains(STATE.selected)){box.style.display='none';multiBoxes.innerHTML='';if(!(STATE.liveHoverTarget&&document.contains(STATE.liveHoverTarget)))hideHoverBox();if(STATE.previewOverlayTarget&&document.contains(STATE.previewOverlayTarget))positionPreviewBox(STATE.previewOverlayTarget);else if(STATE.previewOverlayTarget)hidePreviewBox();return;}
    const r=pageOverlayRect(STATE.selected);
    box.style.display='block';
    box.classList.toggle('__vwb_resize_interactive',!!(canMutate()&&!STATE.textEditing&&selectionTargets().length===1&&!gestureRootBlocked()));
    // Les poignées vivent HORS du body zoomé. À faible zoom, leur taille
    // habituelle (et leur grossissement au hover) peut recouvrir tout un
    // bouton, interceptant les clics destinés à sélectionner son parent.
    const compactHandles=pageZoom<90;
    const handleSize=Math.max(5,Math.min(12,12*pageZoom/100));
    box.classList.toggle('__vwb_zoom_small_handles',compactHandles);
    box.classList.toggle('__vwb_zoom_tiny_selection',compactHandles&&(r.height<14||r.width<24));
    box.style.setProperty('--vwb-handle-size',handleSize+'px');
    box.style.left=r.left+'px';
    box.style.top=r.top+'px';
    box.style.width=r.width+'px';
    box.style.height=r.height+'px';
    updateMultiSelectionBoxes();
    if(STATE.liveHoverTarget&&document.contains(STATE.liveHoverTarget))positionHoverBox(STATE.liveHoverTarget);else hideHoverBox();
    if(STATE.previewOverlayTarget&&document.contains(STATE.previewOverlayTarget))positionPreviewBox(STATE.previewOverlayTarget);else if(STATE.previewOverlayTarget)hidePreviewBox();
    if(STATE.textEditing)updateTextbar();
    if(hoverInfo.classList.contains('show')&&STATE.hoverInfoTarget&&document.contains(STATE.hoverInfoTarget))renderHoverInfo(STATE.hoverInfoTarget,STATE.hoverInfoX,STATE.hoverInfoY);
  }
  const domSearchButton=root.querySelector('#__vwb_dom_search');
  const domSearchCount=domSearchPanel.querySelector('#__vwb_dom_search_count');
  let domSearchMatches=[],domSearchShown=0;
  function positionDomSearch(){
    if(!domSearchPanel.classList.contains('open'))return;
    const anchor=domSearchButton.getBoundingClientRect();
    const pw=domSearchPanel.getBoundingClientRect().width||460;
    const ph=domSearchPanel.getBoundingClientRect().height||200;
    const margin=8,gap=6;
    const left=Math.max(margin,Math.min(innerWidth-pw-margin,anchor.left));
    const top=anchor.top>=ph+gap+margin?anchor.top-ph-gap:Math.max(margin,Math.min(innerHeight-ph-margin,anchor.bottom+gap));
    domSearchPanel.style.left=Math.round(left)+'px';domSearchPanel.style.top=Math.round(top)+'px';
  }
  function showDomSearch(){
    if(EXTERNAL_BROWSER){notice.textContent='La recherche DOM nécessite le mode Inspecteur pour les pages externes.';return;} // Recherche de consultation autorisée en Édition OFF.
    if(domSearchPanel.classList.contains('open')){domSearchPanel.classList.remove('open');hidePreviewBox();hideActionTooltip();restoreActionTipIfHovered(domSearchButton);return;}
    hideActionTooltip();
    domSearchPanel.classList.add('open');renderDomSearch();positionDomSearch();
    // La fenêtre passe de visibility:hidden à visible. Le focus immédiat
    // pouvait échouer avant le calcul CSS (↑/↓ et Entrée semblaient inactifs).
    // Le panneau vient de sortir de visibility:hidden : attendre le rendu CSS
    // puis reprendre le focus si une transition le fait perdre au premier essai.
    setTimeout(function(){
      if(!domSearchPanel.classList.contains('open'))return;
      domSearchInput.focus({preventScroll:true});domSearchInput.select();
    },55);
  }
  function domSearchLabel(el){
    let label=el.tagName.toLowerCase();
    if(el.id)label+='#'+el.id;
    const classes=Array.from(el.classList||[]).filter(function(cls){return !cls.startsWith('__vwb_');});
    if(classes.length)label+='.'+classes.slice(0,3).join('.');
    return label;
  }
  function domSearchScore(el,terms){
    const tag=el.tagName.toLowerCase();
    const id=(el.id||'').toLowerCase();
    const classes=Array.from(el.classList||[]).filter(function(cls){return !cls.startsWith('__vwb_');}).map(function(cls){return cls.toLowerCase();});
    const ownText=(directText(el)||'').toLowerCase();
    const label=domSearchLabel(el).toLowerCase();
    let score=0;
    for(const term of terms){
      if(term===tag)score+=150;
      else if(term===id||term==='#'+id&&id)score+=200;
      else if(classes.some(function(c){return term===c||term==='.'+c;}))score+=175;
      else if(label.includes(term))score+=95;
      else if(ownText.includes(term))score+=70;
      else return -1;
    }
    return score;
  }
  let domSearchActiveIndex=0;
  function setDomSearchActive(index,scroll){
    const buttons=Array.from(domSearchResults.querySelectorAll('button'));
    if(!buttons.length){domSearchActiveIndex=0;hidePreviewBox();return;}
    domSearchActiveIndex=(index+buttons.length)%buttons.length;
    buttons.forEach(function(btn,i){btn.classList.toggle('active',i===domSearchActiveIndex);btn.setAttribute('aria-selected',i===domSearchActiveIndex?'true':'false');});
    if(scroll!==false)buttons[domSearchActiveIndex].scrollIntoView({block:'nearest',inline:'nearest'});
    domSearchInput.setAttribute('aria-activedescendant',buttons[domSearchActiveIndex].id);
    // Synchroniser le résultat clavier ET son cadre bleu (sans modifier la sélection réelle).
    previewActiveDomSearchResult();
  }
  function previewActiveDomSearchResult(){
    if(!domSearchPanel.classList.contains('open'))return;
    const el=domSearchMatches[domSearchActiveIndex];
    if(!el||!document.contains(el)){hidePreviewBox();return;}
    // Si l'élément est hors écran, le rendre visible avant d'afficher le cadre.
    const r=pageOverlayRect(el);
    const margin=24;
    if(r.bottom<margin||r.top>innerHeight-margin||r.right<margin||r.left>innerWidth-margin){
      el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }
    positionPreviewBox(el);
    requestAnimationFrame(function(){
      if(domSearchPanel.classList.contains('open')&&domSearchMatches[domSearchActiveIndex]===el)positionPreviewBox(el);
    });
  }
  function appendDomSearchResults(){
    const next=domSearchMatches.slice(domSearchShown,domSearchShown+100);
    const frag=document.createDocumentFragment();
    next.forEach(function(el){
      const btn=document.createElement('button');btn.type='button';btn.setAttribute('role','option');
      btn.id='__vwb_dom_result_'+domSearchShown+'_'+frag.childElementCount;
      const path=document.createElement('span');path.className='path';path.textContent=domSearchLabel(el);
      const detail=document.createElement('span');detail.className='detail';
      const snip=directText(el).slice(0,100);
      const parent=el.parentElement&&!isBuilder(el.parentElement)?domSearchLabel(el.parentElement):'document';
      let bounds={width:0,height:0,left:0,top:0},display='—';
      try{bounds=el.getBoundingClientRect();display=getComputedStyle(el).display||'—';}catch(_){}
      const children=explorerChildren(el).length;
      detail.textContent=(snip?'« '+snip+' » · ':'')+'parent : '+parent+' · '+Math.round(bounds.width)+'×'+Math.round(bounds.height)+' px · X '+Math.round(bounds.left)+' · Y '+Math.round(bounds.top)+' · '+display+' · '+children+' enfant'+(children===1?'':'s');
      btn.append(path,detail);
      btn.addEventListener('click',function(){
        if(!document.contains(el))return;
        const readOnly=!STATE.edit;
        // En lecture, on explore sans réactiver l'édition ni sélectionner en orange.
        if(!readOnly)select(el);
        el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
        domSearchPanel.classList.remove('open');
        if(readOnly){
          positionPreviewBox(el);
          requestAnimationFrame(function(){if(!STATE.edit&&STATE.previewOverlayTarget===el)positionPreviewBox(el);});
        }else hidePreviewBox();
      });
      btn.addEventListener('pointerenter',function(){const i=Array.from(domSearchResults.querySelectorAll('button')).indexOf(btn);if(i>=0)setDomSearchActive(i,false);positionPreviewBox(el);});
      btn.addEventListener('pointerleave',function(){if(domSearchPanel.classList.contains('open'))previewActiveDomSearchResult();});
      frag.appendChild(btn);
    });
    domSearchResults.appendChild(frag);domSearchShown+=next.length;setDomSearchActive(domSearchActiveIndex,false);
  }
  function renderDomSearch(){
    const q=domSearchInput.value.trim().toLowerCase();
    const terms=q.split(/\s+/).filter(Boolean);
    domSearchResults.replaceChildren();domSearchResults.scrollTop=0;
    const found=[];
    try{Array.from(document.body.querySelectorAll('*')).forEach(function(el){
      if(isBuilder(el)||!selectablePageElement(el))return;
      const score=terms.length?domSearchScore(el,terms):0;
      if(score<0)return;
      found.push({el,score});
    });}catch(_){}
    if(terms.length)found.sort(function(a,b){return b.score-a.score;});
    domSearchMatches=found.map(function(item){return item.el;});domSearchShown=0;domSearchActiveIndex=0;
    domSearchCount.textContent=found.length+' élément'+(found.length>1?'s':'');
    if(!found.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='Aucun élément pour cette recherche.';domSearchResults.appendChild(empty);}
    else appendDomSearchResults();
    requestAnimationFrame(positionDomSearch);
  }
  domSearchResults.addEventListener('scroll',function(){if(domSearchResults.scrollTop+domSearchResults.clientHeight>=domSearchResults.scrollHeight-75&&domSearchShown<domSearchMatches.length)appendDomSearchResults();},{passive:true});
  domSearchButton.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();showDomSearch();});
  domSearchInput.addEventListener('input',renderDomSearch);
  // Capture clavier au niveau du document : même si l'ouverture animée
  // empêche temporairement input.focus(), la sélection reste opérationnelle.
  document.addEventListener('keydown',function(e){
    if(!domSearchPanel.classList.contains('open'))return;
    if(!['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape'){domSearchPanel.classList.remove('open');hidePreviewBox();domSearchButton.focus();restoreActionTipIfHovered(domSearchButton);return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      if(domSearchActiveIndex>=domSearchShown-1&&domSearchShown<domSearchMatches.length)appendDomSearchResults();
      setDomSearchActive(domSearchActiveIndex+(e.key==='ArrowDown'?1:-1));return;
    }
    if(e.key==='Enter'){
      const button=domSearchResults.querySelectorAll('button')[domSearchActiveIndex];
      if(button)button.click();
    }
  },true);
  document.addEventListener('pointerdown',function(e){if(domSearchPanel.classList.contains('open')&&!vwbEventInside(e,domSearchPanel)&&!vwbEventInside(e,domSearchButton)){domSearchPanel.classList.remove('open');hidePreviewBox();}else if(!STATE.edit&&!domSearchPanel.classList.contains('open')&&STATE.previewOverlayTarget&&!isBuilder(e.target))hidePreviewBox();},true);
  window.addEventListener('resize',positionDomSearch,{passive:true});
  function directText(el){return[].slice.call(el.childNodes).filter(function(n){return n.nodeType===Node.TEXT_NODE;}).map(function(n){return n.nodeValue;}).join('').trim();}
  function uniqueSelector(el){
    if(el.id)return'#'+CSS.escape(el.id);const parts=[];let cur=el;
    while(cur&&cur.nodeType===1&&cur!==document.documentElement){let part=cur.tagName.toLowerCase();const classes=[].slice.call(cur.classList).filter(function(c){return !c.startsWith('__vwb_');});if(classes.length){const cls='.'+classes.map(CSS.escape).join('.');try{if(document.querySelectorAll(part+cls).length===1){parts.unshift(part+cls);break;}}catch(e){}part+=cls;}const parent=cur.parentElement;if(parent){const same=[].slice.call(parent.children).filter(function(x){return x.tagName===cur.tagName&&!isBuilder(x);});if(same.length>1)part+=':nth-of-type('+(same.indexOf(cur)+1)+')';}parts.unshift(part);cur=parent;}return parts.join(' > ');
  }


  // V0.7.6 : clic droit réservé au canevas web, sans toucher aux menus natifs du chrome VWB.
  let contextTarget=null;
  // L'aperçu réinjecte entièrement VWB à chaque reload : l'état de la console
  // vit donc en sessionStorage (isolé à l'onglet) et non dans le DOM détruit.
  const CONSOLE_SESSION_KEY='__vwb_console_state_v1';
  function loadConsoleSession(){
    try{
      const raw=sessionStorage.getItem(CONSOLE_SESSION_KEY);
      if(!raw)return null;
      const parsed=JSON.parse(raw);
      return parsed&&parsed.version===1&&typeof parsed==='object'?parsed:null;
    }catch(_){return null;}
  }
  const restoredConsole=loadConsoleSession();
  let consoleEntries=restoredConsole&&Array.isArray(restoredConsole.entries)?restoredConsole.entries.slice(-240).filter(function(row){return row&&typeof row.level==='string'&&typeof row.message==='string'&&typeof row.time==='string';}).map(function(row){return{level:row.level,time:row.time,message:row.message};}):[];
  let consoleDrawPending=false;
  const consoleRows=consolePanel.querySelector('.vwb-console-rows');
  const consoleInput=consolePanel.querySelector('.vwb-console-inputbar input');
  const consoleRun=consolePanel.querySelector('[data-action=run]');
  const MAX_CONSOLE_ENTRIES=240;
  const CONSOLE_LEVELS=['log','info','warn','error','debug'];
  let consoleSaveTimer=0;
  function saveConsoleSession(){
    if(consoleSaveTimer){clearTimeout(consoleSaveTimer);consoleSaveTimer=0;}
    try{
      const entries=consoleEntries.slice(-MAX_CONSOLE_ENTRIES).map(function(row){return{level:row.level,time:row.time,message:String(row.message).slice(0,3000)};});
      const snapshot={version:1,open:consolePanel.classList.contains('open')&&!consoleFab.classList.contains('visible'),hidden:consoleFab.classList.contains('visible'),left:parseFloat(consolePanel.style.left),top:parseFloat(consolePanel.style.top),width:parseFloat(consolePanel.style.getPropertyValue('--vwb-console-width')),height:parseFloat(consolePanel.style.getPropertyValue('--vwb-console-height')),fabLeft:parseFloat(consoleFab.style.left),fabTop:parseFloat(consoleFab.style.top),entries:entries,history:consoleHistory.slice(-100),input:consoleInput.value};
      sessionStorage.setItem(CONSOLE_SESSION_KEY,JSON.stringify(snapshot));
    }catch(_){} // Navigation privée / stockage saturé : la console reste utilisable.
  }
  function queueConsoleSave(){if(consoleSaveTimer)return;consoleSaveTimer=setTimeout(saveConsoleSession,160);}
  window.addEventListener('pagehide',saveConsoleSession);
  window.addEventListener('beforeunload',saveConsoleSession);
  function consoleText(value){
    try{
      if(typeof value==='string')return value;
      if(value instanceof Error)return value.stack||value.message||String(value);
      if(value instanceof Element)return value.outerHTML.slice(0,800);
      if(value===undefined)return 'undefined';
      if(typeof value==='function')return String(value).slice(0,450);
      if(typeof value==='object'&&value!==null){const seen=new WeakSet();return JSON.stringify(value,function(k,v){if(typeof v==='bigint')return String(v)+'n';if(typeof v==='function')return '[Function '+(v.name||'anonymous')+']';if(typeof v==='object'&&v){if(seen.has(v))return '[Circular]';seen.add(v);}return v;},2)||String(value);}
      return String(value);
    }catch(_){try{return String(value);}catch(__){return '[Valeur non affichable]';}}
  }
  function queueConsoleDraw(){
    if(consoleDrawPending||!consolePanel.classList.contains('open'))return;
    consoleDrawPending=true;requestAnimationFrame(function(){consoleDrawPending=false;drawConsole();});
  }
  function addConsoleEntry(level,args){
    consoleEntries.push({level:level,time:new Date().toLocaleTimeString('fr-FR',{hour12:false}),message:Array.from(args||[]).map(consoleText).join(' ')});
    if(consoleEntries.length>MAX_CONSOLE_ENTRIES)consoleEntries.splice(0,consoleEntries.length-MAX_CONSOLE_ENTRIES);
    queueConsoleDraw();queueConsoleSave();
  }
  function drawConsole(){
    if(!consolePanel.classList.contains('open'))return;
    const pinned=consoleRows.scrollTop+consoleRows.clientHeight>=consoleRows.scrollHeight-34;
    const frag=document.createDocumentFragment();
    consoleEntries.forEach(function(entry){
      const row=document.createElement('div');row.className='vwb-console-row '+entry.level;
      const clock=document.createElement('span');clock.className='clock';clock.textContent=entry.time;
      const message=document.createElement('span');message.className='msg';message.textContent=entry.message;
      row.appendChild(clock);row.appendChild(message);frag.appendChild(row);
    });
    consoleRows.replaceChildren(frag);
    if(pinned)consoleRows.scrollTop=consoleRows.scrollHeight;
  }
  // V0.8.10 (révision avant installation) : aucun wrapper console.*.
  // Les vrais DevTools Chromium reçoivent directement les logs, erreurs et clear().
  // L’ancienne console VWB est conservée dans le code, mais ne collecte plus
  // les messages automatiquement puisque son affichage est désactivé.
  const CONSOLE_MIN_WIDTH=300,CONSOLE_MIN_HEIGHT=170;
  function consoleSize(){
    const r=consolePanel.getBoundingClientRect();
    return {width:r.width,height:r.height};
  }
  function setConsoleBounds(left,top,width,height){
    const pad=8,maxW=Math.max(120,innerWidth-pad*2),maxH=Math.max(110,innerHeight-pad*2);
    width=Math.max(Math.min(CONSOLE_MIN_WIDTH,maxW),Math.min(width,maxW));
    height=Math.max(Math.min(CONSOLE_MIN_HEIGHT,maxH),Math.min(height,maxH));
    left=Math.max(pad,Math.min(left,innerWidth-width-pad));
    top=Math.max(pad,Math.min(top,innerHeight-height-pad));
    consolePanel.style.setProperty('--vwb-console-width',Math.round(width)+'px');
    consolePanel.style.setProperty('--vwb-console-height',Math.round(height)+'px');
    consolePanel.style.left=Math.round(left)+'px';consolePanel.style.top=Math.round(top)+'px';
  }
  function clampConsolePosition(){
    if(!consolePanel.classList.contains('open'))return;
    // getBoundingClientRect inclut la transformation d'aspiration en cours.
    // Utiliser les dimensions de layout pour ne jamais enregistrer un panneau miniaturisé.
    const x=parseFloat(consolePanel.style.left),y=parseFloat(consolePanel.style.top);
    setConsoleBounds(Number.isFinite(x)?x:8,Number.isFinite(y)?y:8,consolePanel.offsetWidth,consolePanel.offsetHeight);
  }
  function positionConsoleFab(left,top){
    const w=consoleFab.offsetWidth||105,h=consoleFab.offsetHeight||36,pad=8;
    consoleFab.style.left=Math.round(Math.max(pad,Math.min(innerWidth-w-pad,left)))+'px';
    consoleFab.style.top=Math.round(Math.max(pad,Math.min(innerHeight-h-pad,top)))+'px';
  }
  function placeConsoleFab(){
    const x=parseFloat(consoleFab.style.left),y=parseFloat(consoleFab.style.top);
    positionConsoleFab(Number.isFinite(x)?x:innerWidth-128,Number.isFinite(y)?y:innerHeight-60);
  }
  let consoleVisibilityAnimation=null;
  function cancelConsoleAnimation(){
    if(consoleVisibilityAnimation){const a=consoleVisibilityAnimation;consoleVisibilityAnimation=null;try{a.cancel();}catch(_){}}
  }
  function openConsole(options){
    try{window.parent.postMessage({__vwbHost:'devtools-open',tab:'Console'},'*');}catch(_){}
    return; // 0.8.0: never create a second visible console inside the page.
    options=options||{};cancelConsoleAnimation();
    if(consoleFab.classList.contains('visible')){
      const fr=consoleFab.getBoundingClientRect();
      consoleFab.classList.remove('visible');
      consolePanel.classList.add('open');
      if(!consolePanel.style.left)consolePanel.style.left='12px';
      if(!consolePanel.style.top)consolePanel.style.top='56px';
      clampConsolePosition();
      if(!options.instant&&typeof consolePanel.animate==='function'){
        const cr=consolePanel.getBoundingClientRect();
        const dx=fr.left+fr.width/2-cr.left-cr.width/2,dy=fr.top+fr.height/2-cr.top-cr.height/2;
        const a=consolePanel.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.055)',opacity:.08},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:350,easing:'cubic-bezier(.16,.82,.24,1)',fill:'forwards'});
        consoleVisibilityAnimation=a;
        a.onfinish=function(){if(consoleVisibilityAnimation===a){consoleVisibilityAnimation=null;a.cancel();}};
      }
    }else if(!consolePanel.classList.contains('open')){
      consolePanel.classList.add('open');
      if(!consolePanel.style.left)consolePanel.style.left=Math.max(8,innerWidth-Math.min(580,innerWidth-18)-12)+'px';
      if(!consolePanel.style.top)consolePanel.style.top=Math.max(8,Math.min(56,innerHeight-consolePanel.offsetHeight-8))+'px';
    }
    consoleInput.disabled=EXTERNAL_READONLY;updateConsoleInputState();
    if(EXTERNAL_READONLY)consolePanel.querySelector('.vwb-console-note').textContent='Lecture seule · exécution JavaScript désactivée pour les pages externes.';
    drawConsole();clampConsolePosition();if(!EXTERNAL_READONLY&&!options.noFocus)consoleInput.focus();queueConsoleSave();
  }
  function hideConsoleAnimated(){
    if(!consolePanel.classList.contains('open'))return;
    hideConsoleSuggestions();cancelConsoleAnimation();
    consoleFab.classList.add('visible');placeConsoleFab();
    const cr=consolePanel.getBoundingClientRect(),fr=consoleFab.getBoundingClientRect();
    const dx=fr.left+fr.width/2-cr.left-cr.width/2,dy=fr.top+fr.height/2-cr.top-cr.height/2;
    const finish=function(){consolePanel.classList.remove('open');consoleFab.style.opacity='1';queueConsoleSave();};
    if(typeof consolePanel.animate!=='function'){finish();return;}
    consoleFab.style.opacity='0';
    const a=consolePanel.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.055)',opacity:.08}],{duration:330,easing:'cubic-bezier(.2,.78,.2,1)',fill:'forwards'});
    consoleVisibilityAnimation=a;
    a.onfinish=function(){if(consoleVisibilityAnimation!==a)return;consoleVisibilityAnimation=null;finish();a.cancel();consoleFab.animate([{transform:'scale(.72)',opacity:.35},{transform:'scale(1)',opacity:1}],{duration:170,easing:'ease-out'});};
    queueConsoleSave();
  }
  function closeConsole(){
    hideConsoleSuggestions();cancelConsoleAnimation();consolePanel.classList.remove('open');consoleFab.classList.remove('visible');consoleFab.style.opacity='1';queueConsoleSave();
  }
  consolePanel.querySelector('[data-action=close]').onclick=closeConsole;
  consolePanel.querySelector('[data-action=hide]').onclick=hideConsoleAnimated;
  // Bouton de rappel flottant : déplacer sans déclencher un clic, comme le FAB VWB.
  let consoleFabDrag=null;
  consoleFab.addEventListener('pointerdown',function(e){
    if(e.button!==0)return;e.preventDefault();e.stopPropagation();
    const r=consoleFab.getBoundingClientRect();
    consoleFabDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false};
    consoleFab.classList.add('dragging');consoleFab.setPointerCapture(e.pointerId);
  });
  consoleFab.addEventListener('pointermove',function(e){
    if(!consoleFabDrag||e.pointerId!==consoleFabDrag.id)return;
    const d=consoleFabDrag,dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(Math.hypot(dx,dy)>3)d.moved=true;
    positionConsoleFab(d.left+dx,d.top+dy);
  });
  function finishConsoleFabDrag(e){
    if(!consoleFabDrag||e.pointerId!==consoleFabDrag.id)return;
    const moved=consoleFabDrag.moved;consoleFabDrag=null;consoleFab.classList.remove('dragging');
    try{consoleFab.releasePointerCapture(e.pointerId);}catch(_){}
    if(!moved&&e.type==='pointerup')openConsole();queueConsoleSave();
  }
  consoleFab.addEventListener('pointerup',finishConsoleFabDrag);
  consoleFab.addEventListener('pointercancel',finishConsoleFabDrag);
  // 8 zones de prise pour étirer depuis les 4 côtés ou 4 coins.
  let consoleResize=null;
  consolePanel.querySelectorAll('.vwb-console-edge').forEach(function(grip){
    grip.addEventListener('pointerdown',function(e){
      if(e.button!==0)return;e.preventDefault();e.stopPropagation();
      cancelConsoleAnimation();const r=consolePanel.getBoundingClientRect();
      consoleResize={id:e.pointerId,dir:grip.dataset.dir,x:e.clientX,y:e.clientY,left:r.left,top:r.top,width:r.width,height:r.height};
      grip.setPointerCapture(e.pointerId);
    });
    grip.addEventListener('pointermove',function(e){
      if(!consoleResize||consoleResize.id!==e.pointerId)return;
      const a=consoleResize,dx=e.clientX-a.x,dy=e.clientY-a.y;
      const minW=Math.min(CONSOLE_MIN_WIDTH,innerWidth-16),minH=Math.min(CONSOLE_MIN_HEIGHT,innerHeight-16);
      const maxRight=Math.min(innerWidth-8,a.left+a.width),maxBottom=Math.min(innerHeight-8,a.top+a.height);
      let left=a.left,top=a.top,right=a.left+a.width,bottom=a.top+a.height;
      if(a.dir.includes('w'))left=Math.min(right-minW,Math.max(8,a.left+dx));
      if(a.dir.includes('e'))right=Math.max(left+minW,Math.min(innerWidth-8,a.left+a.width+dx));
      if(a.dir.includes('n'))top=Math.min(bottom-minH,Math.max(8,a.top+dy));
      if(a.dir.includes('s'))bottom=Math.max(top+minH,Math.min(innerHeight-8,a.top+a.height+dy));
      setConsoleBounds(left,top,right-left,bottom-top);
    });
    function endResize(e){if(consoleResize&&consoleResize.id===e.pointerId){consoleResize=null;try{grip.releasePointerCapture(e.pointerId);}catch(_){}queueConsoleSave();}}
    grip.addEventListener('pointerup',endResize);grip.addEventListener('pointercancel',endResize);
  });
  addEventListener('resize',function(){if(consolePanel.classList.contains('open'))clampConsolePosition();if(consoleFab.classList.contains('visible'))placeConsoleFab();});
  consolePanel.querySelector('[data-action=clear]').onclick=function(){consoleEntries=[];drawConsole();queueConsoleSave();};
  const consoleEager=consolePanel.querySelector('.vwb-console-eager');
  const consoleEagerResult=consoleEager.querySelector('.result');
  function evaluateEagerPreview(expression){
    const code=String(expression||'').trim();
    if(!code)return null;
    // Chrome-like non-destructive evaluation: jamais de log, de setter, de fetch
    // ni de fonction utilisateur exécutée par une simple frappe.
    if(/^console\.(?:log|info|warn|error|debug|table|dir)\s*\(/.test(code))
      return{result:'undefined · appuie sur Entrée pour exécuter',muted:true};
    if(/^[0-9+*\/%(). \t\n\r\-eE]+$/.test(code)&&/[0-9]/.test(code)){
      try{
        // Liste de caractères restreinte : aucune lettre de fonction/propriété ou variable.
        const output=Function('"use strict";return ('+code+')')();
        if(typeof output==='number')return{result:String(output),muted:false};
      }catch(_){}
    }
    if(code==='true'||code==='false'||code==='null'||code==='undefined')return{result:code,muted:false};
    if(code==='Math.PI'||code==='Math.E')return{result:String(code==='Math.PI'?Math.PI:Math.E),muted:false};
    if(/^"(?:[^"\\]|\\.)*"$/.test(code)){
      try{return{result:JSON.stringify(JSON.parse(code)),muted:false};}catch(_){}
    }
    if(/^'(?:[^'\\]|\\.)*'$/.test(code)){
      return{result:code,muted:false}; // La littérale n'est pas exécutée.
    }
    if(/^(?:document|window|location|navigator|__vwbTarget)(?:\.[A-Za-z_$][\w$]*)*$/.test(code)){
      const safe=consoleSafeChain(code);
      if(safe.ok){
        const v=safe.value;
        if(v===null)return{result:'null',muted:false};
        if(typeof v==='string')return{result:JSON.stringify(v).slice(0,450),muted:false};
        if(['number','boolean','undefined','bigint'].includes(typeof v))return{result:String(v),muted:false};
        if(v instanceof Element)return{result:'<'+v.tagName.toLowerCase()+(v.id?'#'+v.id:'')+'>',muted:false};
        if(typeof v==='function')return{result:'ƒ '+(v.name||'fonction')+'()',muted:false};
        return{result:Object.prototype.toString.call(v),muted:false};
      }
    }
    return null;
  }
  function updateConsoleInputState(){
    consoleRun.disabled=EXTERNAL_READONLY||!consoleInput.value.trim();
    const preview=EXTERNAL_READONLY?null:evaluateEagerPreview(consoleInput.value);
    consoleEager.classList.toggle('show',!!preview);
    consoleEager.classList.toggle('muted',!!(preview&&preview.muted));
    consoleEagerResult.textContent=preview?preview.result:'';
  }
  function runConsoleExpression(){
    if(EXTERNAL_READONLY)return;
    const expression=consoleInput.value.trim();if(!expression)return;
    if(!consoleHistory.length||consoleHistory[consoleHistory.length-1]!==expression)consoleHistory.push(expression);
    if(consoleHistory.length>100)consoleHistory.shift();consoleHistoryIndex=-1;consoleScratch='';queueConsoleSave();
    consoleInput.value='';updateConsoleInputState();hideConsoleSuggestions();addConsoleEntry('command',['❯ '+expression]);
    try{
      const result=window.eval(expression);
      if(result&&typeof result.then==='function'){
        addConsoleEntry('info',['Promise {<pending>}']);
        result.then(function(v){addConsoleEntry('log',['↳',v]);},function(e){addConsoleEntry('error',['↳',e]);});
      }else addConsoleEntry('log',['↳',result]);
    }catch(err){addConsoleEntry('error',[err]);}
  }
  // Complétion JS intégrée au panneau. Inspection non-exécutante des chaînes
  // de propriétés et appels DOM explicitement sûrs (aucun eval sur la frappe).
  const consoleSuggestBox=consolePanel.querySelector('#__vwb_console_suggestions');
  const consoleHistory=restoredConsole&&Array.isArray(restoredConsole.history)?restoredConsole.history.filter(function(x){return typeof x==='string';}).slice(-100):[];
  let consoleHistoryIndex=-1;
  let consoleScratch='';
  let consoleCompletions=[];
  let consoleCompletionRange=null;
  let consoleCompletionIndex=-1;
  const CONSOLE_KEYWORDS=['await','async','break','case','catch','class','const','continue','debugger','default','delete','do','else','export','false','finally','for','function','if','import','in','instanceof','let','new','null','of','return','switch','this','throw','true','try','typeof','undefined','var','void','while','yield'];
  const CONSOLE_HELPERS=['document','window','console','__vwbTarget','location','navigator','history','localStorage','sessionStorage','performance','fetch','setTimeout','setInterval','clearTimeout','clearInterval','requestAnimationFrame','getComputedStyle','URL','URLSearchParams','JSON','Math','Object','Array','String','Number','Boolean','Promise','Map','Set','Date','RegExp','Error','parseInt','parseFloat','isNaN','alert','confirm','prompt'];
  function consoleSafeRead(source,property){
    if(source===null||source===undefined)return undefined;
    let parent=Object(source),i=0;
    while(parent&&i++<24){
      let desc;try{desc=Object.getOwnPropertyDescriptor(parent,property);}catch(_){return undefined;}
      if(desc){
        if(Object.prototype.hasOwnProperty.call(desc,'value'))return desc.value;
        // Les propriétés natives DOM sont normalement sans effets de bord.
        const safeHost=source===window||source===document||source instanceof Element||source instanceof Node||source===location||source===navigator||source instanceof CSSStyleDeclaration||source instanceof NodeList||source instanceof HTMLCollection;
        if(!safeHost||typeof desc.get!=='function')return undefined;
        // Ne jamais déclencher un getter personnalisé pendant la saisie.
        try{if(!Function.prototype.toString.call(desc.get).includes('[native code]'))return undefined;}catch(_){return undefined;}
        try{return desc.get.call(source);}catch(_){return undefined;}
      }
      try{parent=Object.getPrototypeOf(parent);}catch(_){break;}
    }
    return undefined;
  }
  function consoleSafeChain(expr){
    const cleaned=String(expr||'').trim();
    const first=/^[A-Za-z_$][\w$]*/.exec(cleaned);
    if(!first)return{ok:false};
    let value;
    if(first[0]==='window'||first[0]==='globalThis')value=window;
    else if(first[0]==='document')value=document;
    else if(first[0]==='__vwbTarget')value=window.__vwbTarget;
    else value=consoleSafeRead(window,first[0]);
    if(value===undefined)return{ok:false};
    let i=first[0].length;
    while(i<cleaned.length){
      let tail=cleaned.slice(i);
      if(tail.startsWith('?.')){i+=2;tail=cleaned.slice(i);}else if(tail[0]==='.')i++;
      else if(tail[0]==='['){
        const key=/^\[(\d+)\]/.exec(tail);
        if(!key)return{ok:false};
        value=consoleSafeRead(value,key[1]);i+=key[0].length;
        if(value===undefined)return{ok:false};
        continue;
      }else return{ok:false};
      tail=cleaned.slice(i);
      const prop=/^[A-Za-z_$][\w$]*/.exec(tail);
      if(!prop)return{ok:false};
      i+=prop[0].length;
      if(cleaned[i]==='('){
        // Appels uniquement reconnus pour les sélecteurs DOM en lecture.
        const call=/^\(\s*(['"])([^'"\n]*)\1\s*\)/.exec(cleaned.slice(i));
        if(!call||!['querySelector','querySelectorAll','getElementById','getElementsByClassName','getElementsByTagName'].includes(prop[0]))return{ok:false};
        if(!(value===document||value instanceof Element))return{ok:false};
        try{
          const nativeParent=value===document?Document.prototype:Element.prototype;
          const nativeMethod=consoleSafeRead(nativeParent,prop[0]);
          if(typeof nativeMethod!=='function'||!Function.prototype.toString.call(nativeMethod).includes('[native code]'))return{ok:false};
          value=nativeMethod.call(value,call[2]);
        }catch(_){return{ok:false};}
        i+=call[0].length;
      }else value=consoleSafeRead(value,prop[0]);
      if(value===undefined||value===null)return{ok:false};
    }
    return{ok:true,value:value};
  }
  function consoleMembers(obj){
    const keys=new Set();let current=obj;
    try{current=Object(obj);}catch(_){return [];}
    for(let depth=0;current&&depth<7;depth++){
      try{Object.getOwnPropertyNames(current).forEach(function(k){if(k!=='__proto__'&&k!=='constructor')keys.add(k);});current=Object.getPrototypeOf(current);}catch(_){break;}
    }
    return Array.from(keys);
  }
  function consoleMemberKind(obj,key){
    let current;try{current=Object(obj);}catch(_){return 'propriété';}
    for(let i=0;current&&i<7;i++){
      try{
        const desc=Object.getOwnPropertyDescriptor(current,key);
        if(desc){if(desc.get||desc.set)return 'accès';if(typeof desc.value==='function')return 'ƒ fonction';if(desc.value===null)return 'null';return typeof desc.value;}
        current=Object.getPrototypeOf(current);
      }catch(_){break;}
    }
    return 'propriété';
  }
  function hideConsoleSuggestions(){
    consoleCompletions=[];consoleCompletionIndex=-1;consoleCompletionRange=null;
    consoleSuggestBox.replaceChildren();consoleSuggestBox.classList.remove('open');
    consoleInput.setAttribute('aria-expanded','false');consoleInput.removeAttribute('aria-activedescendant');
  }
  function consoleSuggestionState(force){
    if(EXTERNAL_READONLY||document.activeElement!==consoleInput){hideConsoleSuggestions();return null;}
    const caret=consoleInput.selectionStart;
    const value=consoleInput.value;
    if(caret!==consoleInput.selectionEnd){hideConsoleSuggestions();return null;}
    const start=value.slice(0,caret);
    const prefixMatch=/[A-Za-z_$][\w$]*$/.exec(start);
    const prefix=prefixMatch?prefixMatch[0]:'';
    const from=caret-prefix.length;
    const isMember=from>0&&start[from-1]==='.';
    if(!isMember&&!prefix&&!force){hideConsoleSuggestions();return null;}
    let names=[],parent=null;
    if(isMember){
      // Isoler la fin d’une expression sans faire d’eval de son contenu.
      const before=start.slice(0,from-1).trim();
      // Autorise les chaînes d'accès simples, dont querySelector('...').style.
      let chain=before;
      const assignment=chain.lastIndexOf('=');
      if(assignment!==-1)chain=chain.slice(assignment+1).trim();
      const safe=consoleSafeChain(chain);
      if(!safe.ok){hideConsoleSuggestions();return null;}
      parent=safe.value;names=consoleMembers(parent);
    }else{
      const namesSet=new Set(CONSOLE_HELPERS.concat(CONSOLE_KEYWORDS));
      consoleMembers(window).forEach(function(name){namesSet.add(name);});
      names=Array.from(namesSet);
    }
    let filtered=names.filter(function(name){return /^[A-Za-z_$][\w$]*$/.test(name)&&name.toLowerCase().startsWith(prefix.toLowerCase())&&name!==prefix;});
    const consolePopular=['querySelector','querySelectorAll','getElementById','getElementsByClassName','getElementsByTagName','addEventListener','removeEventListener','getBoundingClientRect','body','head','title','style','classList','textContent','innerHTML','backgroundColor','log','warn','error','info','dir','table','random','round','floor'];
    filtered.sort(function(a,b){
      const ia=consolePopular.indexOf(a),ib=consolePopular.indexOf(b);
      if(ia!==ib)return (ia<0?999:ia)-(ib<0?999:ib);
      const aa=a.toLowerCase(),bb=b.toLowerCase(),p=prefix.toLowerCase();
      const sa=(aa.startsWith(p)?0:1)+(a[0]==='_'?1:0),sb=(bb.startsWith(p)?0:1)+(b[0]==='_'?1:0);
      return sa-sb||a.localeCompare(b);
    });
    if(!prefix&&!isMember){const favorites=new Map(CONSOLE_HELPERS.map(function(x,i){return[x,i];}));filtered.sort(function(a,b){return(favorites.get(a)??999)-(favorites.get(b)??999)||a.localeCompare(b);});}
    const completions=filtered.slice(0,70).map(function(name){return{name:name,kind:isMember?consoleMemberKind(parent,name):CONSOLE_KEYWORDS.includes(name)?'mot-clé':CONSOLE_HELPERS.includes(name)?'global':'variable'};});
    return{from:from,to:caret,completions:completions};
  }
  function refreshConsoleSuggestions(force){
    const data=consoleSuggestionState(!!force);
    if(!data||!data.completions.length){hideConsoleSuggestions();return;}
    consoleCompletions=data.completions;
    consoleCompletionRange={from:data.from,to:data.to};
    consoleCompletionIndex=-1;
    const fragment=document.createDocumentFragment();
    const partial=consoleInput.value.slice(data.from,data.to);
    consoleCompletions.forEach(function(item,i){
      const row=document.createElement('div');row.className='vwb-console-suggestion';row.setAttribute('role','option');row.setAttribute('aria-selected','false');row.id='__vwb_console_option_'+i;
      const name=document.createElement('span');name.className='name';
      const marker=document.createElement('span');marker.className='mark';marker.textContent=item.name.slice(0,partial.length);
      name.append(marker,document.createTextNode(item.name.slice(partial.length)));
      const kind=document.createElement('span');kind.className='kind';kind.textContent=item.kind;
      row.append(name,kind);
      row.addEventListener('pointerdown',function(e){e.preventDefault();});
      row.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();acceptConsoleSuggestion(i);});
      fragment.appendChild(row);
    });
    consoleSuggestBox.replaceChildren(fragment);consoleSuggestBox.classList.add('open');consoleInput.setAttribute('aria-expanded','true');
  }
  function selectConsoleCompletion(idx){
    if(!consoleCompletions.length)return;
    consoleCompletionIndex=(idx+consoleCompletions.length)%consoleCompletions.length;
    Array.from(consoleSuggestBox.children).forEach(function(row,i){const chosen=i===consoleCompletionIndex;row.classList.toggle('active',chosen);row.setAttribute('aria-selected',chosen?'true':'false');if(chosen){consoleInput.setAttribute('aria-activedescendant',row.id);row.scrollIntoView({block:'nearest'});}});
  }
  function acceptConsoleSuggestion(index){
    const item=consoleCompletions[index],range=consoleCompletionRange;
    if(!item||!range)return false;
    const old=consoleInput.value;
    consoleInput.value=old.slice(0,range.from)+item.name+old.slice(range.to);
    const caret=range.from+item.name.length;
    consoleInput.focus();consoleInput.setSelectionRange(caret,caret);
    hideConsoleSuggestions();updateConsoleInputState();queueConsoleSave();
    return true;
  }
  function consoleRecallHistory(delta){
    if(!consoleHistory.length)return;
    if(consoleHistoryIndex<0){consoleHistoryIndex=consoleHistory.length;consoleScratch=consoleInput.value;}
    consoleHistoryIndex=Math.min(consoleHistory.length,Math.max(0,consoleHistoryIndex+delta));
    consoleInput.value=consoleHistoryIndex===consoleHistory.length?consoleScratch:consoleHistory[consoleHistoryIndex];
    consoleInput.setSelectionRange(consoleInput.value.length,consoleInput.value.length);
    hideConsoleSuggestions();updateConsoleInputState();queueConsoleSave();
  }
  consoleInput.addEventListener('input',function(){consoleHistoryIndex=-1;refreshConsoleSuggestions(false);updateConsoleInputState();queueConsoleSave();});
  consoleInput.addEventListener('click',function(){if(consoleSuggestBox.classList.contains('open'))refreshConsoleSuggestions(false);});
  consoleInput.addEventListener('blur',function(){hideConsoleSuggestions();});
  consoleRun.onclick=runConsoleExpression;
  consoleInput.addEventListener('keydown',function(e){
    if(e.isComposing)return;
    const open=consoleSuggestBox.classList.contains('open');
    if(e.key===' '&&e.ctrlKey){e.preventDefault();e.stopPropagation();refreshConsoleSuggestions(true);return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();e.stopPropagation();
      if(open)selectConsoleCompletion(consoleCompletionIndex<0?(e.key==='ArrowDown'?0:consoleCompletions.length-1):consoleCompletionIndex+(e.key==='ArrowDown'?1:-1));
      else consoleRecallHistory(e.key==='ArrowUp'?-1:1);
      return;
    }
    if(e.key==='Tab'&&open){e.preventDefault();e.stopPropagation();acceptConsoleSuggestion(consoleCompletionIndex<0?0:consoleCompletionIndex);return;}
    if(e.key==='Enter'){
      e.preventDefault();e.stopPropagation();
      if(open&&consoleCompletionIndex>=0){acceptConsoleSuggestion(consoleCompletionIndex);return;}
      runConsoleExpression();return;
    }
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      if(open)hideConsoleSuggestions(); // Échap n'est plus une commande de fermeture de console.
    }
  });
  let consoleDrag=null;
  const consoleHeader=consolePanel.querySelector('.vwb-console-header');
  // Le pointeur doit passer de grab à grabbing dès qu'on saisit le bandeau,
  // puis revenir à grab au relâchement (y compris hors du panneau / focus perdu).
  function setConsoleGrabbing(active){
    consoleHeader.classList.toggle('dragging',active);
    document.documentElement.classList.toggle('__vwb_console_window_dragging',active);
  }
  consoleHeader.addEventListener('pointerdown',function(e){
    if(e.button!==0||e.target.closest('button')||consoleDrag)return;
    e.preventDefault();e.stopPropagation();
    const r=consolePanel.getBoundingClientRect();
    consoleDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
    setConsoleGrabbing(true);
    try{consoleHeader.setPointerCapture(e.pointerId);}catch(_){}
  });
  consoleHeader.addEventListener('pointermove',function(e){if(!consoleDrag||consoleDrag.id!==e.pointerId)return;consolePanel.style.left=Math.round(consoleDrag.left+e.clientX-consoleDrag.x)+'px';consolePanel.style.top=Math.round(consoleDrag.top+e.clientY-consoleDrag.y)+'px';clampConsolePosition();});
  function stopConsoleDrag(e){
    if(!consoleDrag||(e&&consoleDrag.id!==e.pointerId))return;
    const id=consoleDrag.id;consoleDrag=null;
    setConsoleGrabbing(false);
    try{if(consoleHeader.hasPointerCapture(id))consoleHeader.releasePointerCapture(id);}catch(_){}
    queueConsoleSave();
  }
  consoleHeader.addEventListener('pointerup',stopConsoleDrag);
  consoleHeader.addEventListener('pointercancel',stopConsoleDrag);
  consoleHeader.addEventListener('lostpointercapture',function(){stopConsoleDrag();});
  addEventListener('blur',function(){stopConsoleDrag();});
  // Après réinjection, rouvrir seulement si elle était ouverte avant le reload.
  // Ne pas forcer le focus sur la console pendant la reprise de la page.
  if(restoredConsole){
    if(Number.isFinite(restoredConsole.left))consolePanel.style.left=restoredConsole.left+'px';
    if(Number.isFinite(restoredConsole.top))consolePanel.style.top=restoredConsole.top+'px';
    if(Number.isFinite(restoredConsole.width))consolePanel.style.setProperty('--vwb-console-width',restoredConsole.width+'px');
    if(Number.isFinite(restoredConsole.height))consolePanel.style.setProperty('--vwb-console-height',restoredConsole.height+'px');
    if(Number.isFinite(restoredConsole.fabLeft))consoleFab.style.left=restoredConsole.fabLeft+'px';
    if(Number.isFinite(restoredConsole.fabTop))consoleFab.style.top=restoredConsole.fabTop+'px';
    if(typeof restoredConsole.input==='string')consoleInput.value=restoredConsole.input.slice(0,20000);updateConsoleInputState();
    if(restoredConsole.hidden){consoleFab.classList.add('visible');placeConsoleFab();}
    else if(restoredConsole.open){openConsole({instant:true,noFocus:true});}
  }

  function closePageMenu(){pageMenu.classList.remove('open','__vwb_read_context');pageMenu.replaceChildren();contextTarget=null;pageMenuActiveIndex=-1;}
  let copyFlashTimer=0;
  const copyFlash=document.createElement('div');copyFlash.id='__vwb_copy_flash';vwbUiMount.appendChild(copyFlash);
  function flashCopied(label,value){
    clearTimeout(copyFlashTimer);
    copyFlash.replaceChildren();
    const title=document.createElement('strong');title.textContent='✓ '+label+' copié';
    const sample=document.createElement('small');sample.textContent=String(value||'').slice(0,110);
    copyFlash.append(title,sample);
    const mx=Number.isFinite(STATE.contextCopyX)?STATE.contextCopyX:innerWidth/2;
    const my=Number.isFinite(STATE.contextCopyY)?STATE.contextCopyY:innerHeight/2;
    copyFlash.style.left=Math.max(9,Math.min(innerWidth-285,mx))+'px';
    copyFlash.style.top=Math.max(9,Math.min(innerHeight-90,my+12))+'px';
    copyFlash.classList.remove('show');void copyFlash.offsetWidth;copyFlash.classList.add('show');
    copyFlashTimer=setTimeout(function(){copyFlash.classList.remove('show');},1300);
  }
  let vwbCopyRequestId=0;
  const vwbPendingCopies=new Map();
  window.addEventListener('message',function(event){
    const data=event.data;
    if(!data||data.__vwbHostCommand!=='clipboard-result')return;
    const pending=vwbPendingCopies.get(data.id);if(!pending)return;
    vwbPendingCopies.delete(data.id);clearTimeout(pending.timer);
    if(data.ok){notice.textContent='✓ '+pending.label+' copié';if(!pending.silentFlash)flashCopied(pending.label,pending.value);if(typeof pending.onSuccess==='function')pending.onSuccess();}
    else{notice.textContent='Copie impossible : '+String(data.error||'presse-papiers indisponible');}
  });
  function copyPageValue(value,label,onSuccess,options){
    const str=String(value==null?'':value);
    const id=++vwbCopyRequestId;
    const timer=setTimeout(function(){if(!vwbPendingCopies.has(id))return;vwbPendingCopies.delete(id);notice.textContent='Copie non confirmée : vérifier le presse-papiers VS Code.';},2600);
    vwbPendingCopies.set(id,{value:str,label:label,timer:timer,onSuccess:onSuccess,silentFlash:!!(options&&options.silentFlash)});
    try{window.parent.postMessage({__vwbHost:'clipboard-copy',id:id,value:str},'*');}
    catch(error){clearTimeout(timer);vwbPendingCopies.delete(id);notice.textContent='Presse-papiers inaccessible : '+String(error);}
  }
  function contextHtml(el,inner){
    if(!el)return '';
    const clone=el.cloneNode(true);
    function sanitize(node){
      if(node.nodeType!==1)return;
      if(node.id&&node.id.startsWith('__vwb_')){node.remove();return;}
      Array.from(node.attributes).forEach(function(a){if(a.name.startsWith('data-vwb-'))node.removeAttribute(a.name);});
      if(node.classList){Array.from(node.classList).forEach(function(c){if(c.startsWith('__vwb_'))node.classList.remove(c);});}
      Array.from(node.children).forEach(sanitize);
    }
    sanitize(clone);
    clone.querySelectorAll('[id^="__vwb_"],style#__vwb_overlay_styles,style#__vwb_page_zoom_style,script#__vwb_overlay_script').forEach(function(node){node.remove();});
    return inner?cleanInnerHtml(el):clone.outerHTML;
  }
  function contextStyle(el){
    const cs=getComputedStyle(el);const names=['display','position','width','height','margin','padding','color','background-color','font-family','font-size','font-weight','line-height','border','border-radius','opacity','transform','overflow','z-index'];
    return names.map(function(key){return '  '+key+': '+cs.getPropertyValue(key)+';';}).join('\n');
  }
  function contextDimensions(el){const r=el.getBoundingClientRect();return labelFor(el)+'\nX: '+Math.round(r.left)+'px | Y: '+Math.round(r.top)+'px\nLargeur: '+Math.round(r.width)+'px | Hauteur: '+Math.round(r.height)+'px\nScroll: '+Math.round(scrollX)+'px, '+Math.round(scrollY)+'px';}
  function ensureContextSelected(el){
    if(EXTERNAL_BROWSER)return false;
    if(STATE.hidden)showVwbAnimated();
    if(!EXTERNAL_READONLY&&!STATE.edit)setEditMode(true);
    if(!canInspect())return false;
    select(el);return true;
  }
  function openPageMenu(target,x,y){
    if(target&&(!document.contains(target)||isBuilder(target)))return;
    const bodyContext=target===document.body;
    const emptyCanvas=!target||target===document.documentElement;
    closePageMenu();hideCrumbMenu();hideHoverInfo();hideSmartTooltip();
    contextTarget=target;
    STATE.contextCopyX=x;STATE.contextCopyY=y;
    // DEV.53 : le menu de lecture seule est vraiment neutre, y compris
    // en sécurité responsive. Il ne révèle ni cible DOM ni sélecteur CSS,
    // et n'effectue aucune sélection implicite de l'élément sous le clic.
    const restrictedContext=root.classList.contains('__vwb_narrow')||!STATE.edit||emptyCanvas;
    if(!restrictedContext&&canInspect()&&STATE.edit&&!selectionTargets().includes(target))select(target);
    window.__vwbTarget=restrictedContext?null:target;
    if(!emptyCanvas){const title=document.createElement('div');title.className='vwb-pm-heading';title.textContent='⌘ Actions sur la page';
    const subtitle=document.createElement('small');subtitle.textContent=restrictedContext?'Commandes générales':labelFor(target)+'  ·  '+uniqueSelector(target);title.appendChild(subtitle);pageMenu.appendChild(title);}
    // La sécurité « fenêtre trop étroite / basse » agit comme Édition OFF
    // pour le clic droit sans changer la préférence de l'utilisateur.
    if(restrictedContext){
      pageMenu.classList.remove('__vwb_read_context');
      // No body header or misleading text: clicking blank canvas is a page action.
      function readAction(icon,label,fn,shortcut,disabled){const b=document.createElement('button');b.type='button';b.innerHTML='<span class="i"></span><span class="t"></span>';b.querySelector('.i').textContent=icon;b.querySelector('.t').textContent=label;if(shortcut){const key=document.createElement('span');key.className='key';key.textContent=shortcut;b.appendChild(key);}b.disabled=!!disabled;if(!disabled)b.onclick=function(e){e.preventDefault();e.stopPropagation();closePageMenu();fn();};pageMenu.appendChild(b);}
      // Three actions, same icons/order/shortcuts as the element menu.
      // Le libellé est volontairement neutre : fermeture via la croix Chromium
      // non observable depuis l'API publique d'extension VS Code.
      readAction('⌘','Afficher / masquer les DevTools Chromium',()=>window.parent.postMessage({__vwbHost:'native-devtools'},'*'),'Cmd+Option+Maj+D');
      readAction('↻','Recharger l’aperçu',()=>navReload.click(),'Ctrl+R');
      if(!EXTERNAL_READONLY){
        const tooSmall=root.classList.contains('__vwb_narrow');
        readAction('⚙',(STATE.edit?'Désactiver l’édition':'Activer l’édition')+(tooSmall?' (espace réduit)':''),()=>setEditMode(!STATE.edit),null,tooSmall);
      }
      pageMenu.classList.add('open');const rect=pageMenu.getBoundingClientRect();pageMenu.style.left=Math.max(7,Math.min(innerWidth-rect.width-7,x))+'px';pageMenu.style.top=Math.max(7,Math.min(innerHeight-rect.height-7,y))+'px';
      return;
    }
    pageMenu.classList.remove('__vwb_read_context');
    function section(text){const group=document.createElement('div');group.className='vwb-pm-section';group.textContent=text;pageMenu.appendChild(group);}
    function action(icon,title,callback,disabled,cls,shortcut){
      const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');if(cls)b.className=cls;b.disabled=!!disabled;
      const i=document.createElement('span');i.className='i';i.textContent=icon;
      const t=document.createElement('span');t.className='t';t.textContent=title;b.append(i,t);
      if(shortcut){const key=document.createElement('span');key.className='key';key.textContent=shortcut;b.appendChild(key);}
      b.onclick=function(e){e.preventDefault();e.stopPropagation();if(b.disabled)return;const el=contextTarget;closePageMenu();callback(el);};pageMenu.appendChild(b);
    }
    section('INSPECTION ET NAVIGATION');
    // La cible a déjà été sélectionnée lors de l'ouverture du menu.
    if(!bodyContext&&target.parentElement&&target.parentElement!==document.documentElement&&!isBuilder(target.parentElement))
      action('↥','Sélectionner son parent',function(el){ensureContextSelected(el.parentElement);});
    if(explorerChildren(target).length)
      action('☷','Explorer les enfants',function(el){if(!ensureContextSelected(el))return;requestAnimationFrame(function(){const anchor=root.querySelector('#__vwb_child_toggle');if(anchor)openChildExplorer(el,anchor);});});
    action('⊞','Ouvrir dans la catégorie HTML',function(el){if(!ensureContextSelected(el))return;if(STATE.collapseAnimation||root.classList.contains('collapsed'))setCollapsed(false,true);setTab('HTML');setTimeout(function(){root.querySelector('#__vwb_tabs [data-tab="HTML"]')?.scrollIntoView({block:'nearest',inline:'nearest'});},350);},EXTERNAL_BROWSER);
    section('COPIER');
    action('#','Sélecteur CSS',function(el){copyPageValue(uniqueSelector(el),'Sélecteur CSS',null,{silentFlash:true});});
    action('⟨⟩','HTML de l’élément',function(el){copyPageValue(contextHtml(el,false),'HTML');});
    action('≡','HTML intérieur',function(el){copyPageValue(contextHtml(el,true),'HTML intérieur');});
    action('T','Texte de l’élément',function(el){copyPageValue(el.innerText||el.textContent||'','Texte');});
    action('◇','Styles CSS calculés',function(el){copyPageValue(contextStyle(el),'Styles calculés');});
    action('□','Dimensions et position',function(el){copyPageValue(contextDimensions(el),'Dimensions');});
    if(canMutate()&&!bodyContext){
      section('MODIFIER L’ÉLÉMENT');
      if(target.hasAttribute('data-vwb-node')&&!hasNonSourceDescendant(target)&&!/^(IMG|INPUT|TEXTAREA|SELECT|VIDEO|AUDIO|CANVAS|SVG)$/.test(target.tagName))
        action('✎','Modifier le texte',function(el){if(ensureContextSelected(el))startTextEdit(el);});
      action('⊕','Dupliquer',function(el){if(ensureContextSelected(el))htmlAction('duplicate',{},true);},(!!target.getAttribute('data-vwb-node')&&hasNonSourceDescendant(target) )||/^(HTML|HEAD|BODY)$/i.test(target.tagName));
      action('×',selectionTargets().length>1?'Supprimer les éléments sélectionnés…':'Supprimer…',function(el){
        if(selectionTargets().length>1&&selectionTargets().includes(el))requestDeleteSelected('menu');
        else if(ensureContextSelected(el))requestDeleteSelected('menu');
      },/^(HTML|HEAD|BODY)$/i.test(target.tagName),'danger');
    }
    section('OUTILS ET AFFICHAGE VWB');
    action('⌘','Afficher / masquer les DevTools Chromium',function(){try{window.parent.postMessage({__vwbHost:'native-devtools'},'*');}catch(_){}},false,'','Cmd+Option+Maj+D');
    action('↻','Recharger l’aperçu',function(){navReload.click();},false,'','Ctrl+R');
    if(!EXTERNAL_READONLY)action('⚙',STATE.edit?'Désactiver l’édition':'Activer l’édition',function(){setEditMode(!STATE.edit);});
    if(STATE.hidden)action('◉','Afficher le panneau VWB',function(){showVwbAnimated();});
    else action('◌','Masquer le panneau VWB',function(){hideVwbAnimated();});
    pageMenu.classList.add('open');pageMenu.style.left='8px';pageMenu.style.top='8px';
    const r=pageMenu.getBoundingClientRect();
    pageMenu.style.left=Math.round(Math.max(7,Math.min(innerWidth-r.width-7,x)))+'px';
    pageMenu.style.top=Math.round(Math.max(7,Math.min(innerHeight-r.height-7,y)))+'px';
  }
  document.addEventListener('contextmenu',function(e){
    // Le garde de sécurité recouvre parfois toute la prévisualisation : un
    // clic droit dessus doit offrir le même menu minimal qu'en Édition OFF.
    if(root.classList.contains('__vwb_narrow')&&
       vwbEventInside(e,narrowGuard)){
      e.preventDefault();e.stopImmediatePropagation();
      openPageMenu(null,e.clientX,e.clientY);
      return;
    }
    // Chromium peut remonter l'hôte popover de premier plan comme event.target,
    // même quand ce dernier est pointer-transparent. Ne pas confondre cet hôte
    // avec un vrai contrôle VWB dans le Shadow DOM.
    const path=typeof e.composedPath==='function'?e.composedPath():[];
    if(path.some(function(node){return node&&node.nodeType===1&&node!==vwbUiHost&&isBuilder(node);}))return;
    const underlying=e.target===vwbUiHost
      ?(document.elementsFromPoint(e.clientX,e.clientY).find(function(el){return el!==vwbUiHost&&!isBuilder(el);})||null)
      :e.target;
    if(underlying&&isBuilder(underlying))return;
    if(linkShield.classList.contains('open')||confirmDialog.classList.contains('open')||externalNavDialog.classList.contains('open'))return;
    if(EXTERNAL_BROWSER)return; // la page externe reste sandboxée, sans capture de clic droit.
    // The blank space inside an unpainted wrapper is canvas, not a click on
    // <body> or a giant transparent <div id=app>. A visibly painted section,
    // text glyph or interactive control is still a legitimate explicit target.
    const candidates=pageCandidatesAt(e.clientX,e.clientY,underlying);
    const target=candidates.find(function(el){
      const tag=el.tagName&&el.tagName.toLowerCase();
      return el!==document.body&&el!==document.documentElement&&(
        VWB_INTRINSIC_TAGS.has(tag)||hasVisibleOwnPaint(el)||directTextHit(el,e.clientX,e.clientY)
      );
    }) || candidates[0] || (function(){
      // Le filtre de sélection peut exclure les conteneurs transparents.
      // Le vrai event.target reste une cible d'inspection valide, sans
      // transformer le fond BODY/HTML en élément fictif.
      const raw=underlying;
      if(!raw||raw.nodeType!==1||raw===document.body||raw===document.documentElement||isBuilder(raw))return null;
      if(!document.body.contains(raw))return null;
      const r=raw.getBoundingClientRect();
      if(!r.width||!r.height||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return null;
      const cs=getComputedStyle(raw);
      return cs.display==='none'||cs.visibility==='hidden'?null:raw;
    })();
    // DEV.6 : le clic droit sur le vrai fond BODY ouvre ses actions dédiées.
    // Les zones hors BODY gardent les commandes générales neutres.
    const bodyTarget=!target&&(underlying===document.body||bodyCanvasHit(e.clientX,e.clientY))?document.body:target;
    if(bodyTarget&&isBuilder(bodyTarget))return;
    e.preventDefault();e.stopImmediatePropagation();
    openPageMenu(bodyTarget,e.clientX,e.clientY);
  },true);
  document.addEventListener('pointerdown',function(e){if(pageMenu.classList.contains('open')&&!vwbEventInside(e,pageMenu))closePageMenu();},true);
  let pageMenuActiveIndex=-1;
  function focusPageMenuItem(index){
    const items=Array.from(pageMenu.querySelectorAll('button:not(:disabled)'));
    if(!items.length)return;
    pageMenuActiveIndex=(index+items.length)%items.length;
    items.forEach(function(item,i){item.classList.toggle('vwb-menu-key-active',i===pageMenuActiveIndex);});
    items[pageMenuActiveIndex].focus({preventScroll:true});
    items[pageMenuActiveIndex].scrollIntoView({block:'nearest'});
  }
  document.addEventListener('keydown',function(e){
    if(!pageMenu.classList.contains('open'))return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closePageMenu();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();e.stopImmediatePropagation();focusPageMenuItem(pageMenuActiveIndex+(e.key==='ArrowDown'?1:-1));return;
    }
    if(e.key==='Enter'){
      const items=Array.from(pageMenu.querySelectorAll('button:not(:disabled)'));
      if(pageMenuActiveIndex>=0&&pageMenuActiveIndex<items.length){e.preventDefault();e.stopImmediatePropagation();items[pageMenuActiveIndex].click();}
    }
  },true);
  window.addEventListener('scroll',function(e){if(pageMenu.classList.contains('open')&&!vwbEventInside(e,pageMenu))closePageMenu();},true);
  window.addEventListener('resize',function(){closePageMenu();clampConsolePosition();});

  async function postJson(url,body){try{const target=String(url||'').startsWith('/__vwb/')?location.origin+url:url;const r=await fetch(target,{method:'POST',headers:{'content-type':'application/json','x-vwb-session':String(CONFIG.__vwbRequestToken||'')},body:JSON.stringify(body)});return await r.json();}catch(e){return{ok:false,error:String(e)};}}
  async function getJson(url){try{const target=String(url||'').startsWith('/__vwb/')?location.origin+url:url;const r=await fetch(target,{cache:'no-store'});return await r.json();}catch(e){return{ok:false,error:String(e)};}}

  async function refreshAllExternalSheets(version){
    const links=Array.prototype.slice.call(document.querySelectorAll('link[rel~="stylesheet"]:not([data-vwb-refreshing])'));
    await atomicRefreshStyleLinks(links,version,'__vwb_live');
    Object.keys(STATE.preview).forEach(function(p){delete STATE.preview[p];});renderPreviewRule();if(STATE.selected&&document.contains(STATE.selected)){refreshFields();updateBox();}
  }
  function syncBodyAttributes(from){
    if(!from||!document.body)return;Array.prototype.slice.call(document.body.attributes).forEach(function(a){if(!/^data-vwb-/i.test(a.name))document.body.removeAttribute(a.name);});
    Array.prototype.slice.call(from.attributes||[]).forEach(function(a){document.body.setAttribute(a.name,a.value);});
  }
  function cleanLiveHref(raw){try{const u=new URL(String(raw||''),location.href);u.searchParams.delete('__vwb_live');u.searchParams.delete('__vwb_soft');u.searchParams.delete('__vwbv');return u.href;}catch(_){return String(raw||'');}}
  function syncHeadPresentation(parsed,version,refreshLinks){
    if(!parsed||!parsed.head)return;
    if(parsed.title!==undefined&&document.title!==parsed.title)document.title=parsed.title;
    const oldStyles=Array.prototype.filter.call(document.head.querySelectorAll('style'),function(s){return s.id!=='__vwb_overlay_styles'&&s.id!=='__vwb_page_zoom_style';});
    const newStyles=Array.prototype.filter.call(parsed.head.querySelectorAll('style'),function(s){return s.id!=='__vwb_overlay_styles'&&s.id!=='__vwb_page_zoom_style';});
    // 0.8.34 — Synchroniser AUSSI les ajouts/suppressions de blocs <style>.
    // Auparavant, Annuler supprimait la règle dans index.html mais la laissait
    // active dans le DOM : seule une actualisation Ctrl+R la faisait disparaître.
    const count=Math.min(oldStyles.length,newStyles.length);
    for(let i=0;i<count;i++){
      const oldStyle=oldStyles[i],incoming=newStyles[i];
      if(oldStyle.textContent!==incoming.textContent)oldStyle.textContent=incoming.textContent;
      const wanted=new Map(Array.prototype.map.call(incoming.attributes||[],a=>[a.name,a.value]));
      Array.prototype.slice.call(oldStyle.attributes||[]).forEach(a=>{if(!wanted.has(a.name))oldStyle.removeAttribute(a.name);});
      wanted.forEach((value,name)=>{if(oldStyle.getAttribute(name)!==value)oldStyle.setAttribute(name,value);});
    }
    for(let i=count;i<oldStyles.length;i++)oldStyles[i].remove();
    for(let i=count;i<newStyles.length;i++)document.head.appendChild(document.importNode(newStyles[i],true));
    const oldLinks=Array.prototype.slice.call(document.head.querySelectorAll('link[rel~="stylesheet"]'));
    const newLinks=Array.prototype.slice.call(parsed.head.querySelectorAll('link[rel~="stylesheet"]'));
    const lcount=Math.min(oldLinks.length,newLinks.length);for(let i=0;i<lcount;i++){const href=newLinks[i].getAttribute('href');if(href===null)continue;const oldHref=oldLinks[i].getAttribute('href')||'';if(cleanLiveHref(oldHref)!==cleanLiveHref(href)){oldLinks[i].setAttribute('href',href);}else if(refreshLinks){const u=new URL(href,location.href);u.searchParams.set('__vwb_live',String(version||Date.now()));oldLinks[i].href=u.href;}}
  }
  function preserveVwbClasses(el){return el&&el.classList?Array.prototype.filter.call(el.classList,function(c){return String(c).startsWith('__vwb_');}):[];}
  function syncLiveAttributes(target,source){
    if(!target||!source||target.nodeType!==1||source.nodeType!==1)return;
    const keepClasses=preserveVwbClasses(target);const sourceAttrs=new Map();Array.prototype.forEach.call(source.attributes||[],function(a){sourceAttrs.set(a.name,a.value);});
    Array.prototype.slice.call(target.attributes||[]).forEach(function(a){if(a.name==='class')return;if(!sourceAttrs.has(a.name))target.removeAttribute(a.name);});
    sourceAttrs.forEach(function(value,name){if(name==='class')return;if(target.getAttribute(name)!==value)target.setAttribute(name,value);});
    const userClasses=String(source.getAttribute('class')||'').split(/\s+/).filter(Boolean).filter(function(c){return !c.startsWith('__vwb_');});const merged=userClasses.concat(keepClasses.filter(function(c){return userClasses.indexOf(c)<0;}));
    if(merged.length)target.setAttribute('class',merged.join(' '));else target.removeAttribute('class');
  }
  function liveNodeKey(node){return node&&node.nodeType===1?(node.getAttribute('data-vwb-node')||''):'';}
  function liveCompatible(a,b){if(!a||!b||a.nodeType!==b.nodeType)return false;if(a.nodeType===1)return a.tagName===b.tagName;return a.nodeType===3||a.nodeType===8;}
  function morphLiveNode(current,incoming){
    if(!liveCompatible(current,incoming)){const clone=document.importNode(incoming,true);current.replaceWith(clone);return clone;}
    if(current.nodeType===3||current.nodeType===8){if(current.nodeValue!==incoming.nodeValue)current.nodeValue=incoming.nodeValue;return current;}
    syncLiveAttributes(current,incoming);morphLiveChildren(current,incoming);return current;
  }
  function morphLiveChildren(currentParent,incomingParent){
    const keyed=new Map();Array.prototype.slice.call(currentParent.childNodes).forEach(function(n){const k=liveNodeKey(n);if(k&&!keyed.has(k))keyed.set(k,n);});
    let cursor=currentParent.firstChild;
    Array.prototype.slice.call(incomingParent.childNodes).forEach(function(incoming){const key=liveNodeKey(incoming);let candidate=key?keyed.get(key):null;if(candidate&&!liveCompatible(candidate,incoming))candidate=null;
      if(!candidate&&cursor&&liveCompatible(cursor,incoming)&&(!key||!liveNodeKey(cursor)))candidate=cursor;
      if(!candidate){candidate=document.importNode(incoming,true);currentParent.insertBefore(candidate,cursor);}else{if(candidate!==cursor)currentParent.insertBefore(candidate,cursor);candidate=morphLiveNode(candidate,incoming);}
      cursor=candidate.nextSibling;
    });
    while(cursor){const next=cursor.nextSibling;currentParent.removeChild(cursor);cursor=next;}
  }
  // DEV.5 — Les modifications structurelles enregistrées sont répercutées sans
  // recharger l'iframe (et donc sans effacer la console ou redémarrer le JS).
  // Pour une page utilisant JavaScript, ne toucher qu'au(x) nœud(s) concernés.
  function reindexLiveSourceNodes(){
    const html=document.documentElement;
    if(!html||!html.hasAttribute('data-vwb-node'))return;
    html.setAttribute('data-vwb-node','html:1');
    function walk(parent,prefix){
      const tagCounts=Object.create(null);
      Array.from(parent.children).forEach(function(node){
        if(!node.hasAttribute('data-vwb-node')||isBuilder(node))return;
        const tag=node.tagName.toLowerCase(),count=(tagCounts[tag]||0)+1;tagCounts[tag]=count;
        const id=prefix+'/'+tag+':'+count;
        node.setAttribute('data-vwb-node',id);walk(node,id);
      });
    }
    walk(html,'html:1');
  }
  async function syncStructuralHtmlChange(action,targets,version){
    if(!Array.isArray(targets)||!targets.length||!targets.every(function(el){return el&&el.isConnected&&el.hasAttribute('data-vwb-node');}))return false;
    if(action!=='duplicate'&&action!=='delete'&&action!=='deleteBatch')return false;
    // Même serveur, snapshot HTML fraichement injecté : les data-vwb-node
    // de la copie proviennent de la vraie analyse du fichier sauvegardé.
    let parsed;
    try{
      const url=new URL(location.href);url.searchParams.set('__vwb_soft',String(version||Date.now()));
      const response=await fetch(url.href,{cache:'no-store'});if(!response.ok)return false;
      parsed=new DOMParser().parseFromString(await response.text(),'text/html');
      if(!parsed?.body)return false;
    }catch(_){return false;}
    if(action==='duplicate'){
      if(targets.length!==1)return false;
      const original=targets[0],id=original.getAttribute('data-vwb-node');
      const inSource=parsed.querySelector('[data-vwb-node="'+CSS.escape(id)+'"]');
      if(!inSource||!inSource.parentElement)return false;
      const copy=inSource.nextElementSibling;
      // Aucun script copié : il faut sinon reconstruire son état/les listeners.
      if(!copy||copy.tagName!==original.tagName||!copy.hasAttribute('data-vwb-node')||copy.querySelector('script'))return false;
      const clone=document.importNode(copy,true);
      original.after(clone);
    }else{
      // L'API serveur a déjà validé les cibles et enregistré l'unique Undo.
      // Ne supprimer QUE les mêmes références DOM, jamais leurs futurs frères.
      for(const el of targets){if(el.isConnected)el.remove();}
    }
    reindexLiveSourceNodes();
    // Ne JAMAIS remplacer les <style> dynamiques ou les listeners ajoutés
    // par la page. Seuls les blocs de style réellement issus du fichier
    // HTML source reçoivent le CSS recalé lors d'une suppression.
    parsed.querySelectorAll('style[data-vwb-node]').forEach(function(style){
      const id=style.getAttribute('data-vwb-node');
      const live=document.querySelector('style[data-vwb-node="'+CSS.escape(id)+'"]');
      if(live&&live.textContent!==style.textContent)live.textContent=style.textContent;
    });
    clearHover();hideHoverInfo();hideHoverBox();
    const remaining=selectionTargets().filter(function(el){return el?.isConnected;});
    if(remaining.length&&canInspect()){setSelectionElements(remaining,{primary:remaining.includes(STATE.selected)?STATE.selected:remaining[remaining.length-1]});}
    else if(!remaining.length)clearSelection('structural-change');
    renderBreadcrumbs();renderFields();updateBox();
    return true;
  }
  async function softRefreshDocument(version){
    try{
      const previousNodeIds=selectionNodeIds();const previousNodeId=STATE.nodeId||'';const hadSelection=previousNodeIds.length>0;const previousSelection=selectionTargets().slice();const previousPrimary=STATE.selected;
      const url=new URL(location.href);url.searchParams.set('__vwb_soft',String(version||Date.now()));
      const r=await fetch(url.href,{cache:'no-store'});if(!r.ok)return false;const text=await r.text();
      const parsed=new DOMParser().parseFromString(text,'text/html');if(!parsed||!parsed.body)return false;
      // Les scripts utilisateur nécessitent leurs vrais listeners : dans ce cas VWB garde
      // le reload complet au save. Pour le HTML statique, on fait un morph DOM en place
      // afin de conserver les nœuds, la sélection et d'éviter le flash visuel.
      if(parsed.querySelector('script:not(#__vwb_overlay_script)'))return false;
      parsed.querySelectorAll('#__vwb_confetti,#__vwb_page_zoom_style,#__vwb_zoom_dock,#__vwb_overlay_styles,#__vwb_overlay_script,#__vwb_console_bootstrap,#__vwb_root,#__vwb_page_menu,#__vwb_console_fab,#__vwb_console_panel,#__vwb_search_panel,#__vwb_crumb_menu,#__vwb_children_panel,#__vwb_confirm,#__vwb_external_nav,#__vwb_before_box,#__vwb_group_before,#__vwb_hover_box,#__vwb_preview_box,#__vwb_box,#__vwb_marquee,#__vwb_lasso_preview,#__vwb_multi_boxes,#__vwb_gesture_hint,#__vwb_live_preview,#__vwb_textbar,#__vwb_link_shield,#__vwb_link_panel,#__vwb_statusbar,#__vwb_tooltip,#__vwb_action_tip,#__vwb_loading_tooltip,#__vwb_history_popup,#__vwb_hover_info,#__vwb_fab,#__vwb_smart_menu').forEach(function(n){n.remove();});
      const overlayStyle=document.getElementById('__vwb_overlay_styles');if(overlayStyle&&overlayStyle.parentNode===document.body)document.documentElement.appendChild(overlayStyle);
      syncHeadPresentation(parsed,version,false);morphLiveNode(document.body,parsed.body);
      STATE.preview={};renderPreviewRule();clearHover();
      const stillValid=previousSelection.filter(function(el){return document.contains(el)&&!isBuilder(el);});
      if(stillValid.length&&canInspect()){STATE.selection=stillValid;setPrimaryContext(previousPrimary&&document.contains(previousPrimary)?previousPrimary:stillValid[stillValid.length-1]);syncSelectionClasses();persistSelection();renderBreadcrumbs();renderFields();updateBox();}
      else if(hadSelection&&canInspect()){const restored=previousNodeIds.map(function(id){return document.querySelector('[data-vwb-node="'+CSS.escape(id)+'"]');}).filter(Boolean);const primary=previousNodeId?document.querySelector('[data-vwb-node="'+CSS.escape(previousNodeId)+'"]'):null;if(restored.length)setSelectionElements(restored,{primary:primary||restored[restored.length-1]});else clearSelection('live-refresh');}
      else{renderBreadcrumbs();renderFields();updateBox();}
      notice.textContent='✓ Aperçu HTML synchronisé sans flash complet';
      return true;
    }catch(e){return false;}
  }
  async function applyLiveWorkspaceChange(change,version){
    if(!change)return false;
    if(change.kind==='style'){await refreshAllExternalSheets(version);notice.textContent='✓ Styles mis à jour en direct';return true;}
    if(change.kind==='html'){const ok=await softRefreshDocument(version);if(ok)return true;}
    if(change.kind==='script'&&!change.saved){notice.textContent='Script modifié · VWB attend l’enregistrement pour recharger la logique';return true;}
    if(change.kind==='script'&&change.saved){sessionStorage.setItem('__vwb_live_reload_notice','1');reloadVwbPage();return true;}
    return false;
  }

  async function processPreviewVersion(d){
    if(!d||typeof d.version!=='number')return;
    syncHistoryButtons(d);
    if(STATE.lastVersion===null){STATE.lastVersion=d.version;return;}
    if(d.version!==STATE.lastVersion&&!historyPopupBusy&&!STATE.dragging&&!STATE.resizing&&!STATE.textEditing){
      STATE.lastVersion=d.version;
      const handled=await applyLiveWorkspaceChange(d.liveChange,d.version);
      if(!handled){setTimeout(function(){reloadVwbPage();},100);}
    }
  }
  let vwbPollingFallback=false;
  let vwbLiveUpdatesStopped=false;
  async function pollFallback(){
    if(EXTERNAL_READONLY||vwbLiveUpdatesStopped||!vwbPollingFallback)return;
    try{
      const r=await fetch(location.origin+'/__vwb/version',{cache:'no-store'});
      if(r.ok)await processPreviewVersion(await r.json());
    }catch(_){}
    // Fallback for older hosts only: no 650-ms network flood.
    if(vwbPollingFallback&&!vwbLiveUpdatesStopped)setTimeout(pollFallback,5000);
  }
  function startPreviewLiveUpdates(){
    if(EXTERNAL_READONLY)return;
    if(typeof EventSource!=='function'){vwbPollingFallback=true;void pollFallback();return;}
    let connected=false;
    let stream;
    let failuresAfterConnection=0;
    function stopLiveUpdates(notifyHost){
      if(vwbLiveUpdatesStopped)return;
      vwbLiveUpdatesStopped=true;
      vwbPollingFallback=false;
      try{stream?.close();}catch(_){}
      if(notifyHost)try{window.parent.postMessage({__vwbHost:'server-shutdown'},'*');}catch(_){}
    }
    try{stream=new EventSource(location.origin+'/__vwb/events');}
    catch(_){vwbPollingFallback=true;void pollFallback();return;}
    stream.addEventListener('vwb-state',function(e){
      if(vwbLiveUpdatesStopped)return;
      connected=true;failuresAfterConnection=0;
      try{void processPreviewVersion(JSON.parse(e.data));}catch(_){}
    });
    // Le serveur annonce sa fermeture *sur le flux encore vivant* : le client
    // ferme EventSource avant que Chromium ne démarre des reconnexions réseau.
    stream.addEventListener('vwb-shutdown',function(){stopLiveUpdates(true);});
    // Si VS Code tue l'Extension Host sans appel de deactivate(), limiter les
    // reconnexions plutôt que marteler l'ancien port localhost indéfiniment.
    stream.addEventListener('error',function(){
      if(vwbLiveUpdatesStopped||!connected)return;
      if(++failuresAfterConnection>=2)stopLiveUpdates(true);
    });
    window.addEventListener('message',function(event){
      if(event.source!==window.parent||event.data?.__vwbHostCommand!=='extension-restarting')return;
      stopLiveUpdates(false);
    });
    // Ne PAS démarrer le polling 7 secondes après un arrêt explicite : c'était
    // une seconde source de 404 / ERR_CONNECTION_REFUSED après les mises à jour.
    setTimeout(function(){
      if(vwbLiveUpdatesStopped||connected||stream.readyState===EventSource.OPEN)return;
      stream.close();vwbPollingFallback=true;void pollFallback();
    },7000);
    window.addEventListener('pagehide',function(){stopLiveUpdates(false);}, {once:true});
  }

  searchInput.value=SAVED_SEARCH_QUERY;searchControl.classList.toggle('has-query',!!SAVED_SEARCH_QUERY.trim());
  root.querySelector('#__vwb_pseudo').value=STATE.pseudo;
  root.querySelector('#__vwb_media').value=STATE.media;
    syncAllSmartSelects();
  setTab(GROUPS[STATE.tab]?STATE.tab:'Essentiel');syncHistoryButtons({canUndo:false,canRedo:false});updateEditUi();updateNavUi();
  if(EXTERNAL_BROWSER){STATE.emptyReason='external-browser';root.classList.add('__vwb_external_readonly','__vwb_external_browser');renderBreadcrumbs();renderFields();notice.textContent='🌐 Navigateur externe · lecture seule. Le site est isolé dans un bac à sable ; VWB reste visible et aucune édition du projet n’est possible.';}
  else if(INSPECT_ONLY){STATE.emptyReason='external-readonly';root.classList.add('__vwb_external_readonly');renderBreadcrumbs();renderFields();notice.textContent='🔎 Inspecteur externe · lecture seule. Clique un élément pour inspecter sa structure, ses enfants, ses attributs et ses styles calculés.';}
  else if(!STATE.edit){STATE.emptyReason='mode-off';renderBreadcrumbs();renderFields();notice.textContent='Mode lecture · édition désactivée. La page est entièrement interactive et VWB n’intercepte rien.';}else{try{if(sessionStorage.getItem('__vwb_live_reload_notice')==='1'){sessionStorage.removeItem('__vwb_live_reload_notice');notice.textContent='✓ Script rechargé après enregistrement';}}catch(_){}}
  // Message de suppression conservé à travers le rechargement de l'aperçu.
  // La clé est effacée immédiatement pour ne jamais afficher un vieux succès.
  try{
    const rawNotice=sessionStorage.getItem('__vwb_post_delete_notice_v1');
    if(rawNotice){
      sessionStorage.removeItem('__vwb_post_delete_notice_v1');
      const savedNotice=JSON.parse(rawNotice);
      if(!EXTERNAL_READONLY&&STATE.edit&&savedNotice&&typeof savedNotice.text==='string'&&
          Number.isFinite(savedNotice.at)&&Date.now()-savedNotice.at>=0&&Date.now()-savedNotice.at<15000){
        notice.textContent=savedNotice.text;
      }
    }
  }catch(_){}
  const restore=function(){if(!canInspect())return;let ids=[];try{const raw=JSON.parse(sessionStorage.getItem('__vwb_sel_nodes')||'[]');if(Array.isArray(raw))ids=raw.filter(Boolean);}catch(_){}const primaryId=sessionStorage.getItem('__vwb_sel_node')||'';if(ids.length){const els=ids.map(function(id){return document.querySelector('[data-vwb-node="'+CSS.escape(id)+'"]');}).filter(Boolean);const primary=primaryId?document.querySelector('[data-vwb-node="'+CSS.escape(primaryId)+'"]'):null;if(els.length){setSelectionElements(els,{primary:primary||els[els.length-1]});return;}}if(primaryId){const el=document.querySelector('[data-vwb-node="'+CSS.escape(primaryId)+'"]');if(el)select(el);}};
  let reloadView=null;try{const rawView=sessionStorage.getItem('__vwb_restore_view');if(rawView){reloadView=JSON.parse(rawView);sessionStorage.removeItem('__vwb_restore_view');}}catch(_){}
  // DEV.44 : le fil d'Ariane définitif doit exister avant le premier affichage.
  renderBreadcrumbs();
  let vwbReadyForReveal=false;
  setTimeout(function(){
    restore();if(reloadView)restoreVwbViewState(reloadView);
    // La Webview peut être rétrécie par les DevTools pendant l'initialisation.
    // Éviter de montrer les anciennes positions ou une largeur développée.
    positionZoomDock();
    requestAnimationFrame(function(){positionZoomDock();requestAnimationFrame(function(){
      positionZoomDock();vwbUiHost.classList.remove('__vwb_booting');
      // Deux cycles de rendu supplémentaires pour éviter le swap de l'iframe
      // pendant que Chromium applique encore les géométries du Shadow DOM.
      requestAnimationFrame(function(){requestAnimationFrame(function(){
        positionZoomDock();vwbReadyForReveal=true;keepVwbAlive();
      });});
    });});
  },50);
  startPreviewLiveUpdates();
  // V0.7.9 : veille d'intégrité. Un script utilisateur peut remplacer body ou html ;
  // on rattache nos nœuds sauvegardés au document sans effacer les données de l'utilisateur.
  const keptIds=['__vwb_confetti','__vwb_overlay_styles','__vwb_page_zoom_style','__vwb_zoom_dock','__vwb_url_dock','__vwb_root','__vwb_fab','__vwb_console_panel','__vwb_console_fab','__vwb_page_menu','__vwb_tooltip','__vwb_action_tip','__vwb_loading_tooltip','__vwb_history_popup','__vwb_hover_info','__vwb_search_panel','__vwb_crumb_menu','__vwb_children_panel','__vwb_confirm','__vwb_external_nav','__vwb_before_box','__vwb_group_before','__vwb_hover_box','__vwb_preview_box','__vwb_box','__vwb_marquee','__vwb_lasso_preview','__vwb_multi_boxes','__vwb_gesture_hint','__vwb_live_preview','__vwb_textbar','__vwb_link_shield','__vwb_link_panel','__vwb_statusbar','__vwb_smart_menu'];
  const keptNodes=keptIds.map(vwbGetById).filter(Boolean);
  const isolatedTopLevel=Array.from(vwbUiMount.children);
  for(const node of isolatedTopLevel){if(!keptNodes.includes(node))keptNodes.push(node);}
  const isolatedSet=new Set(isolatedTopLevel);
  function keepVwbAlive(){
    try{
      const host=document.documentElement;if(!host)return;
      if(vwbObservedDocumentRoot!==host){
        vwbHostClassObserver.disconnect();vwbHostClassObserver.observe(host,{attributes:true,attributeFilter:['class']});vwbObservedDocumentRoot=host;syncVwbHostState();
      }
      if(!vwbUiHost.isConnected||vwbUiHost.parentNode!==host)host.appendChild(vwbUiHost);
      vwbEnsureTopLayer();vwbSyncPageRootZoom();
      for(const node of keptNodes){
        if(isolatedSet.has(node)){if(node.parentNode!==vwbUiMount)vwbUiMount.appendChild(node);}
        else if(!node.isConnected)host.appendChild(node);
      }
      // La vraie fenêtre et le bouton Masquer restent pilotés par VWB,
      // y compris lorsqu'ils ont été volontairement réduits.
      if(root.isConnected&&vwbReadyForReveal&&!vwbUiHost.classList.contains('__vwb_booting'))
        window.parent.postMessage({__vwbHost:'ready'},'*');
    }catch(error){try{window.parent.postMessage({__vwbHost:'error',message:'Restauration de l’interface : '+String(error)},'*');}catch(_){}}
  }
  keepVwbAlive();setInterval(keepVwbAlive,1150);
  // Propager le titre réel de l'onglet HTML (et ses changements en direct).
  // Observer HEAD uniquement : ne pas réagir aux milliers d'édits/overlays du BODY.
  (function watchPreviewDocumentTitle(){
    let previousTitle=null;
    function reportTitle(){
      const title=String(document.title||'').replace(/\s+/g,' ').trim().slice(0,240);
      if(title===previousTitle)return;
      previousTitle=title;
      try{window.parent.postMessage({__vwbHost:'page-title',title:title},'*');}catch(_){}
    }
    reportTitle();
    if(document.head){
      const observer=new MutationObserver(reportTitle);
      observer.observe(document.head,{childList:true,characterData:true,subtree:true});
    }
    window.addEventListener('pageshow',reportTitle);
  })();
  window.addEventListener('keydown',function(event){
    if((event.ctrlKey||event.metaKey)&&event.altKey&&String(event.key||'').toLowerCase()==='d'){
      event.preventDefault();event.stopPropagation();
      try{window.parent.postMessage({__vwbHost:'devtools-open',tab:'Console'},'*');}catch(_){}
    }
  },true);
  window.addEventListener('message',function(event){
    if(event.source!==window.parent||!event.data)return;
    const data=event.data;
    if(data.__vwbHostCommand==='open-console'){
      window.parent.postMessage({__vwbHost:'devtools-open',tab:'Console'},'*');return;
    }
    if(data.__vwbHostCommand==='devtools-complete'){
      // Read names of actual globals and properties. No eval(), no getters, no
      // user-supplied function calls. This does not inspect module-local bindings.
      const id=data.id,base=String(data.base||'').slice(0,300),needle=String(data.needle||'').slice(0,130);
      function safeDescriptor(o,key){
        let obj=o,depth=0;
        while(obj&&depth++<7){
          try{const desc=Object.getOwnPropertyDescriptor(obj,key);if(desc)return desc;obj=Object.getPrototypeOf(obj);}catch(_){return null;}
        }return null;
      }
      function resolveBase(expression){
        if(!expression)return window;
        const parts=expression.split('.');if(parts.length>7||parts.some(p=>!/^[a-zA-Z_$][\w$]*$/.test(p)))return null;
        let value=window;
        for(const p of parts){
          if(p==='__proto__'||p==='constructor'||p==='prototype')return null;
          const desc=safeDescriptor(value,p);if(!desc)return null;
          if(Object.prototype.hasOwnProperty.call(desc,'value'))value=desc.value;
          else if(['window','self','globalThis','navigator','document','location','history','screen','visualViewport','body','head','documentElement','style','dataset','classList','children','parentElement'].includes(p)&&typeof desc.get==='function'){
            // Browsers expose these standard globals via native accessors.
            // Never invoke page-defined accessor functions during completion.
            let nativeGetter=false;
            try{nativeGetter=/\[native code\]/.test(Function.prototype.toString.call(desc.get));}catch(_){}
            if(!nativeGetter)return null;
            try{value=desc.get.call(window);}catch(_){return null;}
          }else return null;
          if(value===null||value===undefined)return null;
        }return value;
      }
      let matches=[];
      try{
        const target=resolveBase(base),seen=new Set(),lower=needle.toLowerCase();let obj=target;
        for(let depth=0;obj!=null&&depth<7;depth++){
          let names=[];try{names=Object.getOwnPropertyNames(obj);}catch(_){break;}
          for(const name of names){
            if(name.length>130||seen.has(name)||!name.toLowerCase().startsWith(lower))continue;
            seen.add(name);let kind='property';
            try{const d=Object.getOwnPropertyDescriptor(obj,name);kind=d&&typeof d.value==='function'?'function':d?.get?'getter':'property';}catch(_){}
            matches.push({name,kind});if(matches.length>=700)break;
          }
          if(matches.length>=700)break;
          try{obj=Object.getPrototypeOf(obj)}catch(_){break}
        }
      }catch(_){}
      try{window.parent.postMessage({__vwbHost:'devtools-completions',id,base,needle,matches},'*')}catch(_){}
      return;
    }
    if(data.__vwbHostCommand==='devtools-expand'){
      const id=Number(data.id),requestId=Number(data.requestId);
      const details=window.__vwbObjectBridge?.expand(id,String(data.session||''));
      try{window.parent.postMessage({__vwbHost:'devtools-object-details',id,requestId,details,expired:details===null},'*');}catch(_){}
      return;
    }
    if(data.__vwbHostCommand==='devtools-exec'){
      const id=data.id;const expression=String(data.expression||'').slice(0,10000);
      if(EXTERNAL_READONLY){window.parent.postMessage({__vwbHost:'devtools-result',id,error:'Exécution indisponible en lecture seule'},'*');return;}
      (async function(){
        try{
          const value=(0,eval)(expression);
          const result=await Promise.resolve(value);
          const preview=window.__vwbObjectBridge?.preview(result)||{type:'primitive',text:consoleText(result).slice(0,3000)};
          window.parent.postMessage({__vwbHost:'devtools-result',id,preview},'*');
        }catch(error){window.parent.postMessage({__vwbHost:'devtools-result',id,error:consoleText(error).slice(0,3000)},'*');}
      })();
    }
  });
window.__dev7bridge={htmlAction,select,setSelectionElements,requestDeleteSelected,syncStructuralHtmlChange, getCategoryOrder:()=>CATEGORY_ORDER.slice(),getCategoryDrag:()=>categoryDrag?{ready:categoryDrag.ready,active:categoryDrag.active}:null};})();