import {
  accounting,
  handoff,
  active,
  balance,
  band,
  bands,
  calendar,
  cents,
  csv,
  currencies,
  days,
  defaults,
  draft,
  money,
  parse,
  shift,
  shouldNotify,
  stage,
  stages,
  status,
  summary,
  today,
  validate,
} from "./model.js";
const $ = (id) => document.getElementById(id);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll(">", "&gt;");
const btn = (key, label, cls = "", icon = "", context = "") =>
  '<button type="button" class="' +
  cls +
  '" data-key="' +
  key +
  (context ? '" aria-label="' + esc(label + " for " + context) : "") +
  '">' +
  icon +
  esc(label) +
  "</button>";
const field = (key, label, v = "", type = "text", attrs = "") =>
  "<label>" +
  label +
  (Array.isArray(type)
    ? '<select name="' +
      key +
      '">' +
      type
        .map(
          (t) =>
            "<option " +
            (t === v ? "selected" : "") +
            ">" +
            esc(t) +
            "</option>",
        )
        .join("") +
      "</select>"
    : type === "area"
      ? '<textarea name="' + key + '" ' + attrs + ">" + esc(v) + "</textarea>"
      : '<input name="' +
        key +
        '" type="' +
        type +
        '" value="' +
        esc(v) +
        '" ' +
        attrs +
        ">") +
  "</label>";
const modal = $("modal"),
  form = $("form"),
  get = (k) => form.elements.namedItem(k);
let data,
  db,
  page = 0,
  day = today(),
  saveAction,
  revision = 0;
const request = indexedDB.open("InvoiceChase", 1);
request.onupgradeneeded = () => request.result.createObjectStore("ledger");
request.onerror = () =>
  ($("list").textContent = "Enable local browser storage and reload.");
request.onsuccess = () => {
  db = request.result;
  let read = db.transaction("ledger").objectStore("ledger").get("data");
  read.onerror = () =>
    ($("list").textContent =
      "Unable to read invoices. Check browser storage and reload.");
  read.onsuccess = () => {
    try {
      let record = read.result;
      revision = record?.revision || 0;
      data = validate(
        record?.data || { version: 2, settings: defaults, rows: [] },
      );
      const navIcon = (key, label, path) =>
        btn(
          key,
          label,
          "",
          '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
            path +
            '"/></svg>',
        );
      $("actions").innerHTML =
        btn("menu", "Menu") +
        '<div class="desktop-nav"><span class="current" aria-current="page">Receivables</span>' +
        navIcon(
          "clients",
          "Clients",
          "M3 21v-2a6 6 0 0 1 12 0v2M9 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M16 4a3 3 0 0 1 0 6M17 14q5 1 4 7",
        ) +
        navIcon(
          "files",
          "Import & export",
          "M7 20V4L3 8M7 4l4 4m6-4v16l-4-4m4 4 4-4",
        ) +
        navIcon(
          "settings",
          "Settings",
          "M3 7h3m6 0h9M3 17h9m6 0h3M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6m6 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
        ) +
        "</div>";
      $("new").innerHTML = btn("add", "+ Add invoice", "primary");
      $("filters").innerHTML =
        field(
          "q",
          "Search invoices",
          "",
          "search",
          'placeholder="Client or invoice number"',
        ) +
        field("status", "Status", "", [
          "All statuses",
          "Open",
          "Draft",
          "Sent",
          "Partial",
          "Paid",
          "Overdue",
          "Written off",
          "Chase due",
        ]) +
        field("aging", "Age", "", ["All ages", ...bands]) +
        field("currency", "Currency", "", ["All currencies", ...currencies]) +
        field("sort", "Sort by", "", [
          "Due first",
          "Newest issue",
          "Client",
          "Balance ↓",
        ]) +
        btn("reset", "Clear filters");
      $("filters").onsubmit = (e) => e.preventDefault();
      $("filters").oninput = () => {
        page = 0;
        render(false);
      };
      performance.mark("dashboard-start");
      render();
      performance.mark("invoice-ready");
      notify();
      setInterval(() => {
        if (day !== today()) {
          day = today();
          render();
        }
        notify();
      }, 60000);
    } catch (error) {
      $("list").textContent =
        "Unable to load invoices. Keep your local data and reload. " +
        error.message;
    }
  };
};
function commit(next) {
  validate(next);
  let tx = db.transaction("ledger", "readwrite"),
    store = tx.objectStore("ledger"),
    r = store.get("data");
  r.onsuccess = () => {
    if ((r.result?.revision || 0) !== revision) return tx.abort();
    store.put({ revision: revision + 1, data: next }, "data");
  };
  tx.onabort = () =>
    fail("Save failed. Check space or reload for changes in another tab.");
  tx.oncomplete = () => {
    revision++;
    const added = next.rows.length > data.rows.length;
    data = next;
    modal.close();
    if (added) {
      $("filters").reset();
      page = 0;
    }
    render();
    if (document.activeElement === document.body)
      document.querySelector("[data-key=add]").focus();
    $("notice").textContent = "Changes saved";
    notify();
  };
}
async function notify() {
  if (
    !data ||
    localStorage.alerts !== "yes" ||
    window.Notification?.permission !== "granted" ||
    !shouldNotify(data.rows, day, localStorage.last)
  )
    return;
  try {
    localStorage.last = day;
    if (navigator.serviceWorker?.controller)
      await (
        await navigator.serviceWorker.ready
      ).showNotification("Invoice review due", { tag: "review" });
    else new Notification("Invoice review due", { tag: "review" });
  } catch {
    $("notice").textContent = "Notifications unavailable here.";
  }
}
function render(refreshTotals = true) {
  let { rows } = data;
  if (refreshTotals) {
    const groups = Object.entries(summary(rows, day));
    $("asof").textContent = day;
    const overdue = [];
    const counts = [0, 0, 0];
    rows.forEach((x, i) => {
      if (!active(x)) return;
      const late = days(day, x.due);
      counts[late > 30 ? 0 : late > 0 ? 1 : 2]++;
      if (late > 0) overdue.push({ x, i, late });
    });
    const total = counts.reduce((a, b) => a + b, 0);
    let offset = 0;
    const bars = counts.map((count) => {
      const width = (count / (total || 1)) * 100;
      const segment = `<rect x="${offset}%" width="${width}%" height="12"/>`;
      offset += width;
      return segment;
    });
    $("distribution").innerHTML = total
      ? `<b>Invoice aging</b><svg aria-hidden="true" width="100%" height="12">${bars.join("")}</svg><div>31+ days <b>${counts[0]}</b> · 1–30 days <b>${counts[1]}</b> · Current <b>${counts[2]}</b></div>`
      : "";
    $("tools").hidden = !rows.length;
    $("aging").hidden = !groups.length;
    $("metrics").innerHTML =
      groups
        .map(
          ([c, g]) =>
            `<section class="totals${money(g.total, c).length > 14 ? " wide" : ""}"><div>${c} outstanding<strong>${money(g.total, c)}</strong></div><div>Overdue (${g.count}) <strong>${money(g.late, c)}</strong></div></section>`,
        )
        .join("") || (rows.length ? "<p>No outstanding invoices.</p>" : "");
    const next = rows.reduce(
      (a, x) =>
        active(x) && (!a || (x.next || x.due) < (a.next || a.due)) ? x : a,
      null,
    );
    $("next").innerHTML = next
      ? `<button data-key="next${rows.indexOf(next)}"><span class="prompt">Next reminder</span><span class="reference"><strong>Invoice ${esc(next.number)}</strong><span>${next.next ? "Follow-up " + next.next : "Due " + next.due}</span></span><b>${esc(next.client)}</b><span class="remaining">${money(balance(next), next.currency)} remaining</span><span class="cta">Draft reminder</span></button>`
      : "";
    const queue = overdue
      .filter(({ x }) => x !== next)
      .sort((a, b) => b.late - a.late)
      .slice(0, 4);
    $("queue").innerHTML = queue.length
      ? "<h2>Also overdue</h2><p id=queueHint>Select to draft a reminder</p>" +
        queue
          .map(
            ({ x, i, late }) =>
              `<button data-key="next${i}" aria-describedby="queueHint"><b>${esc(x.client)}</b><small>${esc(x.number)} · ${late}d late · ${money(balance(x), x.currency)}</small></button>`,
          )
          .join("")
      : "";
    $("breakdown").innerHTML = groups
      .map(
        ([c, g]) =>
          `<h3>${c} · ${g.soon} due this week</h3><p>${money(g.week, c)}</p>${bands.map((b, i) => `<button type="button" data-key="bucket${i}" data-currency="${c}">${b}${i ? " days" : ""} · ${money(g.buckets[i], c)}</button>`).join("")}`,
      )
      .join("");
  }
  let {
    q,
    status: st,
    aging,
    currency,
    sort,
  } = Object.fromEntries(new FormData($("filters")));
  const query = q.trim().toLowerCase();
  let result = rows
    .map((x, i) => ({ x, i }))
    .filter(
      ({ x }) =>
        (currency.startsWith("All") || currency === x.currency) &&
        (st.startsWith("All") ||
          st === status(x, day) ||
          (st === "Partial" && active(x) && cents(x.paid)) ||
          (st === "Open" && active(x)) ||
          (st === "Chase due" && active(x) && x.next && x.next <= day)) &&
        (aging.startsWith("All") ||
          (active(x) && band(days(day, x.due)) === aging)) &&
        (!query || (x.number + " " + x.client).toLowerCase().includes(query)),
    );
  result.sort(({ x: a }, { x: b }) =>
    sort === "Client"
      ? a.client.localeCompare(b.client)
      : sort === "Balance ↓"
        ? a.currency.localeCompare(b.currency) || balance(b) - balance(a)
        : sort === "Newest issue"
          ? b.issue.localeCompare(a.issue)
          : a.due === b.due
            ? 0
            : a.due < b.due
              ? -1
              : 1,
  );
  page = Math.min(page, Math.max(0, Math.ceil(result.length / 12) - 1));
  $("count").textContent =
    result.length + (result.length === 1 ? " invoice" : " invoices");
  $("list").innerHTML =
    result
      .slice(page * 12, page * 12 + 12)
      .map(({ x, i }) => {
        const s = status(x, day),
          n = days(day, x.due),
          open = active(x);
        const label = open
          ? n > 0
            ? n + (n === 1 ? " day overdue" : " days overdue")
            : n === 0
              ? "Due today"
              : "Due " + x.due
          : s;
        const value = money(
          s === "Paid" ? cents(x.amount) : balance(x),
          x.currency,
        );
        return `<div class="entry${open ? (n > 0 ? " past" : n === 0 ? " today" : " future") : ""}"><button class="row" data-key="${open ? "draft" : "view"}${i}"><span><b>${esc(x.client)}</b><small>${esc(x.number)}${open && cents(x.paid) ? (n >= 0 ? " · Partial" : '<i class="mobile-partial"> · Partial</i>') : ""}</small></span><span class="due">${x.due}</span><span class="balance"><b>${value}</b><small class="${open && n > 0 ? "late" : ""}">${label}</small></span><span class="state"><small class="${open && n > 0 ? "late" : ""}">${open && n < 0 ? s : label}</small>${open && n < 0 ? '<small class="tablet-date">' + label + "</small>" : ""}</span>${open ? '<span class="intent">Draft reminder</span>' : '<span class="closed-action">Details</span>'}</button>${open ? btn("view" + i, "Details", "detail", "", x.client + " " + x.number) : ""}</div>`;
      })
      .join("") ||
    (rows.length
      ? "<p>No matching invoices. Try a different search.</p>" +
        btn("reset", "Clear filters")
      : '<div class="empty"><svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21ZM8 8h8M8 12h5"/></svg><h2>Track your first invoice</h2><p>Add a client, invoice number and amount. You can review a reminder before sharing it.</p></div>');
  $("pages").innerHTML =
    (page ? btn("prev", "Previous") : "") +
    ((page + 1) * 12 < result.length ? btn("more", "Next page") : "");
}
function fail(e) {
  const node = $(modal.open ? "error" : "notice");
  node.textContent = e.message || e;
  if (modal.open && ["number", "issue"].includes(document.activeElement.name)) {
    const input = document.activeElement;
    input.setAttribute("aria-describedby", "error");
    input.closest("label").after(node);
  }
  node.scrollIntoView({ block: "nearest" });
}
function show(title, body, submit, action) {
  saveAction = action;
  form.innerHTML =
    '<header><h2 id="title">' +
    esc(title) +
    "</h2>" +
    btn("close", "Close") +
    "</header>" +
    body +
    '<p role="alert" id="error"></p>' +
    (submit ? '<button class="primary">' + submit + "</button>" : "");
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("title").tabIndex = -1;
  $("title").focus();
}
form.onsubmit = (e) => {
  e.preventDefault();
  try {
    saveAction?.(Object.fromEntries(new FormData(form)));
  } catch (e) {
    fail(e);
  }
};
function update(i, x) {
  let rows = data.rows.slice();
  if (i < 0) rows.unshift(x);
  else if (x) rows[i] = x;
  else rows.splice(i, 1);
  commit({ ...data, rows });
}
function edit(i, x) {
  const s = data.settings;
  show(
    x ? "Edit invoice" : "New invoice",
    "<section>" +
      field("client", "Client", x?.client, "text", 'required list="names"') +
      '<datalist id="names">' +
      [...new Set(data.rows.map((x) => x.client))]
        .map((c) => "<option>" + esc(c) + "</option>")
        .join("") +
      "</datalist>" +
      field("number", "Invoice number", x?.number, "text", "required") +
      field(
        "amount",
        "Invoice total",
        x?.amount,
        "text",
        'required inputmode="decimal"',
      ) +
      field(
        "due",
        "Due date",
        x?.due || shift(day, +s.terms),
        "date",
        "required",
      ) +
      field("email", "Client email (optional)", x?.email, "email") +
      '</section><p id="defaults"></p><details id="optional" ' +
      (x ? "open" : "") +
      "><summary>Currency, dates, payments &amp; more</summary><section>" +
      field("currency", "Currency", x?.currency || s.currency, currencies) +
      field("issue", "Issue date", x?.issue || day, "date", "required") +
      field("state", "Status", x?.state, ["Sent", "Draft", "Written off"]) +
      field(
        "paid",
        "Total paid so far",
        x?.paid || "0",
        "text",
        'required inputmode="decimal"',
      ) +
      field("settled", "Paid in full on", x?.settled, "date") +
      field("next", "Next follow-up", x?.next, "date") +
      field(
        "phone",
        "Phone (optional, include +)",
        x?.phone,
        "tel",
        'placeholder="+12025550123"',
      ) +
      field(
        "payment",
        "HTTPS link (optional)",
        x?.payment,
        "url",
        'placeholder="Overrides business default"',
      ) +
      "</section><p>Sent invoices become partial, overdue or paid automatically. Full payment defaults to today.</p>" +
      field("notes", "Private notes", x?.notes, "area") +
      "</details>",
    "Save invoice",
    (v) => {
      if (
        data.rows.some(
          (r, index) =>
            index !== i &&
            r.number.trim().toLowerCase() === v.number.trim().toLowerCase(),
        )
      ) {
        get("number").focus();
        throw Error("Invoice number already used. Enter a different number.");
      }
      if (v.due < v.issue) {
        $("optional").open = true;
        get("issue").focus();
        throw Error("Set the issue date on or before the due date.");
      }
      if (!balance(v) && !v.settled) v.settled = day;
      update(i, {
        ...v,
        client: v.client.trim(),
        number: v.number.trim(),
        log: x?.log || [],
      });
    },
  );
  $("optional").addEventListener(
    "invalid",
    () => {
      $("optional").open = true;
    },
    true,
  );
  function defaultsLabel() {
    $("defaults").textContent =
      get("currency").value +
      " · " +
      get("state").value +
      " · Issued " +
      get("issue").value;
  }
  defaultsLabel();
  let manual = Boolean(x);
  get("due").oninput = () => (manual = true);
  get("currency").onchange = get("state").onchange = defaultsLabel;
  get("issue").onchange = () => {
    if (!manual && get("issue").value)
      get("due").value = shift(get("issue").value, +s.terms);
    defaultsLabel();
  };
}
function view(x, i) {
  show(
    x.number,
    "<h3>" +
      esc(x.client) +
      " · " +
      status(x, day) +
      "</h3><p>Issued " +
      x.issue +
      " · Due " +
      x.due +
      "</p><p>" +
      money(cents(x.paid), x.currency) +
      " paid of " +
      money(cents(x.amount), x.currency) +
      (x.settled ? " on " + x.settled : "") +
      "</p><pre>" +
      esc(x.notes) +
      "</pre>" +
      btn("edit" + i, "Edit / record payment") +
      (active(x)
        ? btn("draft" + i, "Compose reminder", "primary") +
          btn("log" + i, "Log follow-up")
        : "") +
      "<h3>Follow-up history</h3><p>Next · " +
      ((active(x) && x.next) || "Unscheduled") +
      "</p>" +
      x.log
        .map(
          (l) =>
            "<p>" +
            esc([l.date, l.channel, l.template, l.note].join(" · ")) +
            "</p>",
        )
        .join("") +
      btn("delete" + i, "Delete invoice", "danger"),
  );
}
function compose(x, i) {
  let n = days(day, x.due);
  show(
    "Draft reminder",
    field("tone", "Tone", n < 7 ? "Warm" : "Direct", [
      "Warm",
      "Direct",
      "Formal",
    ]) +
      `<div class="address"><b>${esc(x.client)}</b> · Invoice ${esc(x.number)}<br>${[x.email, x.phone].filter(Boolean).map(esc).join(" · ") || "No contact details yet."}</div>` +
      (!x.email && !x.phone ? btn("edit" + i, "Add email or phone") : "") +
      field("body", "Review and edit message", "", "area", 'rows="7"') +
      (x.payment || data.settings.payment
        ? "<p>Check the " +
          (x.payment ? "invoice" : "business") +
          " payment link in the message before sharing.</p>"
        : "") +
      "<p>Your chosen app receives the recipient and draft, including links. Email adds the invoice subject. Copy uses your clipboard. No automatic sending or logging.</p>" +
      '<div id="feedback" role="status"></div><div class="methods">' +
      (x.email
        ? btn("mail" + i, "Email", "primary") + btn("gmail" + i, "Gmail")
        : "") +
      (x.phone
        ? btn("whatsapp" + i, "WhatsApp", x.email ? "" : "primary")
        : "") +
      btn("copy", "Copy text", x.email || x.phone ? "" : "primary") +
      "</div>" +
      "<details><summary>Change reminder template</summary>" +
      field("stage", "Template", stage(n), stages) +
      "<p>Changing tone or template replaces edits. Formal wording is not legal advice.</p></details>" +
      "<details><summary>Invoice details &amp; follow-up</summary>" +
      btn("view" + i, "View invoice") +
      btn("edit" + i, "Edit contact details") +
      btn("log" + i, "Log follow-up") +
      "</details>",
  );
  function refresh() {
    $("feedback").textContent = "";
    get("body").value = draft(
      x,
      day,
      data.settings,
      get("stage").value,
      get("tone").value,
      false,
    );
  }
  get("body").oninput = () => {
    $("feedback").textContent = "";
  };
  let previous, generated;
  function regenerate() {
    if (
      previous &&
      get("body").value !== generated &&
      !confirm("Replace your edits with a new draft?")
    ) {
      get("tone").value = previous.tone;
      get("stage").value = previous.stage;
      return;
    }
    refresh();
    previous = { tone: get("tone").value, stage: get("stage").value };
    generated = get("body").value;
  }
  get("stage").onchange = get("tone").onchange = regenerate;
  regenerate();
}
function download(ext, str, prefix = "") {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([str], {
      type: ext === "ics" ? "text/calendar" : "application/octet-stream",
    }),
  );
  a.download = "InvoiceChase-" + prefix + day + "." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function files() {
  show(
    "Import & export",
    "<p>Exports are unencrypted. Store privately. Ledger CSV includes contacts and payment links. Accounting CSV omits them and private notes. Import compatibility is unverified. JSON preserves the complete ledger and settings. Calendar entries share dates only and may sync.</p>" +
      btn("json", "Backup JSON") +
      btn("csv", "Export CSV") +
      btn("accounting", "Accounting CSV") +
      btn("ics", "Calendar .ics") +
      "<h3>Review a file</h3><p>CSV adds invoices. JSON replaces all records and preferences. Back up first.</p><code>number,client,amount,currency,issue,due</code>" +
      field(
        "file",
        "CSV or JSON · up to 16 MB",
        "",
        "file",
        'accept=".csv,.json"',
      ),
  );
  get("file").onchange = async (event) => {
    const picker = event.target;
    try {
      let f = picker.files[0];
      if (!f || f.size > 16000000) throw Error("Choose a smaller file");
      let text = await f.text(),
        replace = /\.json$/i.test(f.name),
        rows = replace ? [] : parse(text);
      let next = validate(
        replace ? JSON.parse(text) : { ...data, rows: [...data.rows, ...rows] },
      );
      if (!modal.open || !picker.isConnected) return;
      if (replace) rows = next.rows;
      show(
        "Review " + rows.length + " invoices",
        "<p>" +
          (replace
            ? "Replace entire ledger including settings"
            : "Append to ledger") +
          '</p><div class="review">' +
          rows
            .map(
              (x) =>
                "<details><summary>" +
                esc(
                  x.number +
                    " · " +
                    x.client +
                    " · " +
                    x.currency +
                    " " +
                    x.amount +
                    " · " +
                    x.due,
                ) +
                "</summary><pre>" +
                esc(JSON.stringify(x, null, 2)) +
                "</pre></details>",
            )
            .join("") +
          "</div>",
        replace ? "Replace all data" : "Import invoices",
        () => commit(next),
      );
    } catch (e) {
      if (!modal.open || !picker.isConnected) return;
      picker.value = "";
      fail(
        e instanceof SyntaxError ||
          e instanceof TypeError ||
          e instanceof RangeError
          ? "This file is incomplete or has an invalid format. Select a valid CSV or InvoiceChase JSON backup. No invoices were changed."
          : e,
      );
    }
  };
}
function clients() {
  let groups = Object.groupBy(data.rows, (x) => x.client);
  show(
    "Client history",
    Object.entries(groups)
      .map(([c, rows]) => {
        let paid = rows.filter((x) => x.settled);
        return (
          "<details><summary>" +
          esc(c) +
          " · " +
          rows.length +
          "</summary><p>Outstanding · " +
          (Object.entries(summary(rows, day))
            .map(([c, g]) => money(g.total, c))
            .join(" / ") || "None") +
          "</p><p>" +
          paid.length +
          " settled · Average days late " +
          (paid.length
            ? (
                paid.reduce(
                  (n, x) => n + Math.max(0, days(x.settled, x.due)),
                  0,
                ) / paid.length
              ).toFixed(1)
            : "—") +
          "</p>" +
          rows
            .map((x) =>
              btn(
                "view" + data.rows.indexOf(x),
                x.number +
                  " · " +
                  status(x, day) +
                  " · received " +
                  money(cents(x.paid), x.currency) +
                  " " +
                  x.settled,
              ),
            )
            .join("") +
          "</details>"
        );
      })
      .join("") || "Add an invoice to see client history.",
  );
}
function settings() {
  let s = data.settings;
  show(
    "Settings",
    field("business", "Business name", s.business) +
      field("signature", "Sign-off", s.signature) +
      field(
        "payment",
        "Default HTTPS payment link (optional)",
        s.payment,
        "url",
      ) +
      "<section>" +
      field("currency", "Default currency", s.currency, currencies) +
      field("terms", "Net days", s.terms, ["7", "14", "30"]) +
      field(
        "cadence",
        "Days between chases",
        s.cadence,
        "number",
        'required min="1" max="99"',
      ) +
      "</section><p>Best effort while open. One generic alert daily for due, overdue or scheduled follow-ups.</p>" +
      btn(
        "alerts",
        localStorage.alerts === "yes" ? "Disable alerts" : "Enable alerts",
      ),
    "Save settings",
    (settings) => commit({ ...data, settings }),
  );
}
document.onclick = async (e) => {
  let k = e.target.closest("button")?.dataset.key;
  if (!k) return;
  let i = Number(k.match(/\d+$/)?.[0]),
    x = data.rows[i];
  try {
    switch (k.replace(/\d+$/, "")) {
      case "menu":
        return show(
          "Menu",
          '<div class="menu">' +
            btn("clients", "Clients") +
            btn("files", "Import & export") +
            btn("settings", "Settings") +
            "</div>",
        );
      case "filter": {
        const filters = $("filters");
        filters.hidden = !filters.hidden;
        e.target
          .closest("button")
          .setAttribute("aria-expanded", String(!filters.hidden));
        if (!filters.hidden) filters.elements.q.focus();
        return;
      }
      case "reset":
        $("filters").reset();
        page = 0;
        render(false);
        document.querySelector("[data-key=filter]").focus();
        return;
      case "next":
        return compose(x, i);
      case "close":
        return modal.close();
      case "add":
        return edit(-1);
      case "edit":
        return edit(i, x);
      case "view":
        return view(x, i);
      case "delete":
        return show(
          "Delete " + x.number + "?",
          "This removes its chase history too.",
          "Confirm deletion",
          () => update(i),
        );
      case "draft":
        return compose(x, i);
      case "log":
        return show(
          "Log a follow-up",
          field("date", "Contact date", day, "date", "required") +
            field(
              "template",
              "Template",
              get("stage")?.value || stage(days(day, x.due)),
              [...stages, "Custom"],
            ) +
            field("channel", "Channel", "Email", [
              "Email",
              "Phone",
              "Message",
              "Other",
            ]) +
            field("note", "Response or note", "", "area") +
            field(
              "next",
              "Next follow-up",
              shift(day, +data.settings.cadence),
              "date",
            ),
          "Save follow-up",
          ({ next, ...l }) => update(i, { ...x, next, log: [l, ...x.log] }),
        );
      case "bucket": {
        const filters = $("filters").elements;
        $("filters").hidden = false;
        document
          .querySelector("[data-key=filter]")
          .setAttribute("aria-expanded", "true");
        $("aging").open = false;
        $("filters").reset();
        filters.aging.value = bands[i];
        filters.currency.value = e.target.closest("button").dataset.currency;
        page = 0;
        render(false);
        filters.aging.focus();
        return;
      }
      case "copy":
        try {
          await navigator.clipboard.writeText(get("body").value);
          return ($("feedback").textContent = "Copied");
        } catch {
          get("body").focus();
          get("body").select();
          return ($("feedback").textContent =
            "Clipboard unavailable. Copy the selected text manually.");
        }
      case "mail":
      case "gmail":
      case "whatsapp": {
        const kind = k.replace(/\d+$/, "");
        const feedback = $("feedback");
        try {
          const url = handoff(kind, x, get("body").value);
          feedback.textContent =
            "Draft requested. Opening is unconfirmed. If nothing appears, use Copy text. No chase recorded.";
          feedback.scrollIntoView({ block: "nearest" });
          if (url.length > 7500) throw Error("Draft too long for a link.");
          window.open(url, "_blank", "noopener,noreferrer");
        } catch (error) {
          feedback.textContent = error.message + " Use Copy text instead.";
        }
        return;
      }
      case "clients":
        return clients();
      case "settings":
        return settings();
      case "alerts":
        if (localStorage.alerts === "yes") localStorage.alerts = "no";
        else if (
          window.Notification &&
          (await Notification.requestPermission()) === "granted"
        ) {
          localStorage.alerts = "yes";
          notify();
        } else return fail("Permission denied or unsupported.");
        e.target.textContent =
          localStorage.alerts === "yes" ? "Disable alerts" : "Enable alerts";
        return;
      case "files":
        return files();
      case "json":
        return download(k, JSON.stringify(data));
      case "accounting":
        return download("csv", accounting(data.rows, day), "Accounting-");
      case "csv":
        return download(k, csv(data.rows));
      case "ics":
        return download(k, calendar(data.rows));
      case "more":
      case "prev":
        page += k === "more" ? 1 : -1;
        render(false);
        $("list").querySelector("button")?.focus();
    }
  } catch (e) {
    fail(e);
  }
};
if (location.protocol !== "file:" && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => ($("notice").textContent = "Offline cache unavailable"));
