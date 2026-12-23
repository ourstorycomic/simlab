// Keep original progress/settings keys intact within an account-specific namespace.
export function scopedBookStorage(storage, owner) {
  const prefix = `simlab:native-physics:${encodeURIComponent(owner || "guest")}:`;
  const get = storage.getItem.bind(storage),
    set = storage.setItem.bind(storage);
  const remove = storage.removeItem.bind(storage),
    key = storage.key.bind(storage);
  const keys = () =>
    Array.from({ length: storage.length }, (_, i) => key(i)).filter((k) =>
      k?.startsWith(prefix),
    );
  return {
    get length() {
      return keys().length;
    },
    getItem(name) {
      return get(prefix + String(name));
    },
    setItem(name, value) {
      set(prefix + String(name), String(value));
    },
    removeItem(name) {
      remove(prefix + String(name));
    },
    clear() {
      for (const name of keys()) remove(name);
    },
    key(index) {
      const name = keys()[index];
      return name ? name.slice(prefix.length) : null;
    },
  };
}

export function archivedPhysicsAccess(snapshot) {
  const access = snapshot?.responses?.["/api/access/vat-li"];
  if (
    access?.subject !== "vat-li" ||
    access.price !== 0 ||
    access.reason !== "free" ||
    access.full !== true ||
    access.userId !== ""
  ) {
    throw new Error(
      "Bản lưu không xác nhận quyền đọc miễn phí cho sách Vật lí.",
    );
  }
  return access;
}
