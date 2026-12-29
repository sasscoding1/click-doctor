// Says why a button or link does not react to a click, and suggests the fix.
// Paste into the browser console, select the button in the Elements panel, then run: clickDoctor.check($0)

globalThis.clickDoctor = (() => {
  const style = (el, pseudo) => el.ownerDocument.defaultView.getComputedStyle(el, pseudo);

  function name(el) {
    if (el.id) return "#" + el.id;
    const cls = [...el.classList].slice(0, 2).map((c) => "." + c).join("");
    return cls || el.tagName.toLowerCase();
  }
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && style(el).visibility === "visible";
  };
  const has = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;

  function looksEmpty(el) {
    for (let up = el; up; up = up.parentElement) if (parseFloat(style(up).opacity) < 0.05) return true;
    const s = style(el);
    const clear = /^(transparent|rgba\(.*, 0\))$/.test(s.backgroundColor) && s.backgroundImage === "none";
    return clear && !el.textContent.trim() && !el.querySelector("img, svg, video, canvas, iframe");
  }

  // What really receives a click on nine points of the element?
  function covers(el) {
    const r = el.getBoundingClientRect(), root = el.getRootNode(), view = el.ownerDocument.defaultView, found = new Map();
    let points = 0;
    for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.15, 0.5, 0.85]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (x < 0 || y < 0 || x >= view.innerWidth || y >= view.innerHeight) continue;
      points++;
      const hit = root.elementFromPoint(x, y);
      if (!hit || el.contains(hit) || [...(el.labels || [])].some((l) => l.contains(hit))) continue;

      let key, item;
      if (hit.contains(el)) {                    // the hit is a parent: its ::before or ::after, or the element is cut off
        const pseudo = ["::after", "::before"].find((p) => {
          const s = style(hit, p);
          return s.content !== "none" && s.content !== "normal" && /absolute|fixed/.test(s.position) && s.pointerEvents !== "none";
        });
        let cut = el.parentElement;
        while (cut && !(style(cut).overflow !== "visible" && !has(cut.getBoundingClientRect(), x, y))) cut = cut.parentElement;
        if (cut) [key, item] = [cut, { id: "cut", element: cut, name: name(cut), reason: "cuts the element off with overflow", fix: "overflow: visible" }];
        else if (pseudo) [key, item] = [hit, { id: "covered", element: hit, pseudo, name: name(hit) + pseudo, reason: "lies over it and takes the clicks", fix: "pointer-events: none" }];
        else continue;
      } else {                                   // something else lies on top
        let cover = hit;
        while (style(cover).position === "static" && cover.parentElement && !cover.parentElement.contains(el)) cover = cover.parentElement;
        if (style(cover).position === "static") cover = hit;
        const empty = looksEmpty(cover);
        [key, item] = [cover, { id: "covered", element: cover, name: name(cover), reason: `${empty ? "is invisible, but it lies" : "lies"} over it and takes the clicks`, fix: empty ? "pointer-events: none" : "Move it away, or give the element you want to click position: relative and a higher z-index" }];
      }
      if (!found.has(key)) found.set(key, { ...item, points: 0 });
      found.get(key).points++;
    }
    return [...found.values()].map(({ points: n, ...item }) => ({ ...item, covered: Math.round(n / points * 100) }));
  }

  function check(el) {
    if (!el) throw new Error("Pass the element, for example clickDoctor.check($0)");
    const problems = [], doc = el.ownerDocument;
    const add = (id, on, reason, fix) => problems.push({ id, element: on, name: name(on), reason, fix });

    if (!shown(el)) add("hidden", el, "is not visible, or has no size", "Check display, visibility, width and height");
    if (el.matches(":disabled")) {
      const group = el.closest("fieldset:disabled");
      const on = el.hasAttribute("disabled") || !group ? el : group;
      add("disabled", on, "has the disabled attribute", "Remove disabled when the choice is complete");
    }
    const inert = el.closest("[inert]");
    if (inert) add("inert", inert, "has the inert attribute, often left over from a popup", "Remove inert when the popup closes");

    if (style(el).pointerEvents === "none") {
      let on = el;                               // the value is inherited, so find where it starts
      while (on.parentElement && style(on.parentElement).pointerEvents === "none") on = on.parentElement;
      add("pointer", on, "has pointer-events: none, so clicks fall through", "pointer-events: auto");
    }

    if (shown(el) && !inert && style(el).pointerEvents !== "none") {
      const r = el.getBoundingClientRect(), view = doc.defaultView;
      if (r.bottom < 0 || r.top > view.innerHeight || r.right < 0 || r.left > view.innerWidth) el.scrollIntoView({ block: "center", behavior: "instant" });
      problems.push(...covers(el));
    }

    // A required field nobody can see stops the form without a message
    const form = el.form;
    if (form && !form.noValidate && !el.formNoValidate && /^(submit|image)$/.test(el.type)) {
      for (const field of form.elements) {
        if (field.willValidate && !field.validity.valid && !shown(field)) add("form", field, "is required but hidden, so the browser stops the form without a message", "Remove required while the field is hidden");
      }
    }

    if (problems.length) console.table(problems.map(({ name, reason, fix, covered }) => ({ element: name, reason, fix, ...(covered && { covered: covered + "%" }) })));
    else console.log(`Clicks reach ${name(el)}. If nothing happens, look for an error in the console or a missing event listener.`);
    return problems;
  }

  return { check };
})();
