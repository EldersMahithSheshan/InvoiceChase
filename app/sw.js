const prefix = "InvoiceChase:" + self.registration.scope;
const name = prefix + "LIvm+gsfFiefOCWa+VjFMRMpbNbPHMQnBYOh88Po31s=";
const url = new URL("index.html", self.registration.scope).href;
self.oninstall = (e) =>
  e.waitUntil(
    caches.open(name).then((c) => c.add(new Request(url, { cache: "reload" }))),
  );
self.onactivate = (e) =>
  e.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith(prefix) && k !== name)
              .map((k) => caches.delete(k)),
          ),
        ),
    ]),
  );
self.onfetch = (e) => {
  if (
    e.request.mode === "navigate" &&
    [url, self.registration.scope].includes(e.request.url)
  )
    e.respondWith(
      caches
        .open(name)
        .then((c) => c.match(url))
        .then((r) => r || fetch(e.request)),
    );
};
