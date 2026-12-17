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
const btn = (key, label, cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-key="' +
  key +
  '">' +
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
  read.onsuccess = () => {
    let record = read.result;
    revision = record?.revision || 0;
    data = validate(
      record?.data || { version: 2, settings: defaults, rows: [] },
    );
    $("actions").innerHTML =
      btn("clients", "Clients") +
      btn("files", "Import & export") +
      btn("settings", "Settings");
    $("new").innerHTML = btn("add", "＋ New invoice", "primary");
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
      ]);
    $("filters").onsubmit = (e) => e.preventDefault();
    $("filters").oninput = () => {
      page = 0;
      render();
    };
    render();
    notify();
    setInterval(() => {
      if (day !== today()) {
        day = today();
        render();
      }
      notify();
    }, 60000);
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
    data = next;
    modal.close();
    render();
    $("notice").textContent = "Saved locally";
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
function render() {
  let { rows } = data;
  $("date").textContent = new Date(day + "T12:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  let groups = summary(rows, day);
  $("metrics").innerHTML =
    Object.entries(groups)
      .map(
        ([c, g]) =>
          `<article><h2><span>Outstanding</span> ${money(g.total, c)}</h2>
  <p><b>${g.count} overdue</b> &nbsp; ${money(g.late, c)} <span>${g.soon} due this week &nbsp; ${money(g.week, c)}</span></p>
  <div class="timeline" aria-label="Aging in ${c}" role="group">${bands
    .map(
      (b, i) => `
  <button type="button" data-key="bucket${i}" data-currency="${c}" title="Filter this age in ${c}">
  <span>${b}${i ? " days" : ""}</span><strong>${money(g.buckets[i], c).slice(4)}</strong>
  <progress aria-hidden="true" max="${g.total}" value="${g.buckets[i]}"></progress></button>`,
    )
    .join("")}</div></article>`,
      )
      .join("") ||
    "<article><h2>No open balances</h2><p>Enter a sent invoice to start tracking due dates.</p></article>";
  let {
    q,
    status: st,
    aging,
    currency,
    sort,
  } = Object.fromEntries(new FormData($("filters")));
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
        (x.number + " " + x.client)
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
  result.sort(({ x: a }, { x: b }) =>
    sort === "Client"
      ? a.client.localeCompare(b.client)
      : sort === "Balance ↓"
        ? a.currency.localeCompare(b.currency) || balance(b) - balance(a)
        : sort === "Newest issue"
          ? b.issue.localeCompare(a.issue)
          : a.due.localeCompare(b.due),
  );
  page = Math.min(page, Math.max(0, Math.ceil(result.length / 12) - 1));
  $("count").textContent = result.length + " invoices";
  $("list").innerHTML =
    result
      .slice(page * 12, page * 12 + 12)
      .map(({ x, i }) => {
        let s = status(x, day),
          n = days(day, x.due);
        return (
          '<button class="row" data-key="view' +
          i +
          '"><span><b>' +
          esc(x.client) +
          "</b><small>" +
          esc(x.number) +
          "</small></span><span>" +
          x.due +
          "<small>" +
          (active(x)
            ? n > 0
              ? n + " days late"
              : n
                ? "In " + -n + " days"
                : "Today"
            : "Due date") +
          '</small></span><span><em class="' +
          s.split(" ")[0] +
          '">' +
          s +
          "</em><small>" +
          (active(x) && x.next ? "Chase " + x.next : "") +
          "</small></span><span><b>" +
          money(s === "Paid" ? cents(x.amount) : balance(x), x.currency) +
          "</b><small>" +
          (s === "Paid"
            ? "Received"
            : active(x) && cents(x.paid)
              ? "Partial · remaining"
              : s === "Written off"
                ? "Written off"
                : "Balance") +
          "</small></span></button>"
        );
      })
      .join("") ||
    "<p>No invoices here yet. Add one, import a CSV or adjust your filters.</p>";
  $("pages").innerHTML =
    (page ? btn("prev", "Previous") : "") +
    ((page + 1) * 12 < result.length ? btn("more", "Next page") : "");
}
function fail(e) {
  $(modal.open ? "error" : "notice").textContent = e.message || e;
}
function show(title, body, submit, action) {
  modal.classList.toggle("letter", title === "Reminder letter");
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
      field("currency", "Currency", x?.currency || s.currency, currencies) +
      field(
        "amount",
        "Invoice total",
        x?.amount,
        "text",
        'required inputmode="decimal"',
      ) +
      field("issue", "Issued", x?.issue || day, "date", "required") +
      field("due", "Due", x?.due || shift(day, +s.terms), "date", "required") +
      field("state", "State", x?.state, ["Sent", "Draft", "Written off"]) +
      field(
        "paid",
        "Total paid so far",
        x?.paid || "0",
        "text",
        'required inputmode="decimal"',
      ) +
      field("settled", "Paid in full on", x?.settled, "date") +
      field("next", "Next chase", x?.next, "date") +
      field("email", "Client email (optional)", x?.email, "email") +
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
      field("notes", "Private notes", x?.notes, "area"),
    "Save invoice",
    (v) => {
      if (!balance(v) && !v.settled) v.settled = day;
      update(i, {
        ...v,
        client: v.client.trim(),
        number: v.number.trim(),
        log: x?.log || [],
      });
    },
  );
  if (!x)
    get("issue").onchange = () => {
      if (get("issue").value)
        get("due").value = shift(get("issue").value, +s.terms);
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
          btn("log" + i, "Log chase")
        : "") +
      "<h3>Chase history</h3><p>Next · " +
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
    "Reminder letter",
    `<div class="address">To <b>${esc(x.client)}</b><br>${esc(x.email || "Add email on invoice for mail drafts")}<br>${esc(x.phone || "Add phone on invoice for WhatsApp")}<br>Subject · Invoice ${esc(x.number)}</div><section>` +
      field("stage", "Template", stage(n), stages) +
      field("tone", "Tone", n < 7 ? "Warm" : "Direct", [
        "Warm",
        "Direct",
        "Formal",
      ]) +
      "</section><p>Changing either option replaces edits. Check placeholders and dates. Formal wording is not legal advice.</p>" +
      (x.payment || data.settings.payment
        ? '<p class="link">Review ' +
          (x.payment ? "invoice" : "business") +
          " link · " +
          esc(x.payment || data.settings.payment) +
          " · Remove from the draft if inappropriate.</p>"
        : "") +
      field("body", "Editable draft", "", "area", 'rows="10"') +
      "<p>Copy uses your clipboard. Choosing a draft hands the recipient and edited text, including any link, to your mail app, Gmail or WhatsApp. Email also includes the subject. Web addresses may remain in history. Nothing is sent to the client or logged here.</p>" +
      '<div role="status" id="feedback"></div>' +
      btn("copy", "Copy text") +
      (x.email
        ? btn("mail" + i, "Email draft (mailto)") +
          btn("gmail" + i, "Gmail draft")
        : "") +
      (x.phone ? btn("whatsapp" + i, "WhatsApp draft") : "") +
      btn("log" + i, "Log chase"),
  );
  function refresh() {
    $("feedback").textContent = "";
    get("body").value = draft(
      x,
      day,
      data.settings,
      get("stage").value,
      get("tone").value,
    );
  }
  get("stage").onchange = get("tone").onchange = refresh;
  refresh();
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
  get("file").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f || f.size > 16000000) throw Error("Choose a smaller file");
      let text = await f.text(),
        replace = /\.json$/i.test(f.name),
        rows = replace ? [] : parse(text);
      let next = validate(
        replace ? JSON.parse(text) : { ...data, rows: [...data.rows, ...rows] },
      );
      if (!modal.open || !e.target.isConnected) return;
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
      fail(e);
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
          "Log a chase",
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
              "Next chase",
              shift(day, +data.settings.cadence),
              "date",
            ),
          "Save chase",
          ({ next, ...l }) => update(i, { ...x, next, log: [l, ...x.log] }),
        );
      case "bucket": {
        const filters = $("filters").elements;
        filters.aging.value = bands[i];
        filters.currency.value = e.target.closest("button").dataset.currency;
        page = 0;
        render();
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
        render();
        $("list").firstElementChild.focus();
    }
  } catch (e) {
    fail(e);
  }
};
if (location.protocol !== "file:" && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => ($("notice").textContent = "Offline cache unavailable"));
