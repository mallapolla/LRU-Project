let cache = null;

/* =======================
   TOAST MESSAGE
======================= */
function showToast(msg, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = msg;
  document.getElementById("toastContainer").appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

/* =======================
   DATA STRUCTURES
======================= */

class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class DoublyLinkedList {
  constructor() {
    this.head = new Node(null, null);
    this.tail = new Node(null, null);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  addFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  moveToFront(node) {
    this.remove(node);
    this.addFront(node);
  }

  removeLast() {
    const node = this.tail.prev;
    if (node === this.head) return null;
    this.remove(node);
    return node;
  }

  getItems() {
    const arr = [];
    let cur = this.head.next;
    while (cur !== this.tail) {
      arr.push(cur);
      cur = cur.next;
    }
    return arr;
  }
}

/* =======================
   LRU CACHE
======================= */

class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
    this.list = new DoublyLinkedList();
  }

  get(key) {
    if (!this.map.has(key)) {
      showToast(`GET ${key} → Cache Miss`, "warning");
      return -1;
    }

    const node = this.map.get(key);
    this.list.moveToFront(node);
    renderCache(key);
    showToast(`GET ${key} → ${node.value}`, "success");
    return node.value;
  }

  put(key, value) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.value = value;
      this.list.moveToFront(node);
      showToast(`Updated key ${key}`, "info");
    } else {
      if (this.map.size === this.capacity) {
        const removed = this.list.removeLast();
        this.map.delete(removed.key);
        showToast(`Evicted LRU key ${removed.key}`, "warning");
      }

      const node = new Node(key, value);
      this.list.addFront(node);
      this.map.set(key, node);
      showToast(`Inserted key ${key}`, "success");
    }

    renderCache(key);
  }
}

/* =======================
   VALIDATION
======================= */

// Allows ONLY alphabets and numbers
function isAlphaNumeric(str) {
  return /^[a-zA-Z0-9]+$/.test(str);
}

/* =======================
   UI FUNCTIONS
======================= */

function createCache() {
  const cap = parseInt(document.getElementById("capacity").value);

  if (!cap || cap <= 0) {
    showToast("Enter a valid capacity", "error");
    return;
  }

  cache = new LRUCache(cap);
  renderCache();
  showToast(`Cache created with capacity ${cap}`, "success");
}

function putItem() {
  if (!cache) {
    showToast("Create cache first", "error");
    return;
  }

  const key = document.getElementById("putKey").value.trim();
  const value = document.getElementById("putValue").value.trim();

  if (!key || !value) {
    showToast("Key and Value cannot be empty", "error");
    return;
  }

  if (!isAlphaNumeric(key)) {
    showToast("Key must be alphabet or numeric only", "error");
    return;
  }

  if (!isAlphaNumeric(value)) {
    showToast("Value must be alphabet or numeric only", "error");
    return;
  }

  cache.put(key, value);
}

function getItem() {
  if (!cache) {
    showToast("Create cache first", "error");
    return;
  }

  const key = document.getElementById("getKey").value.trim();

  if (!key) {
    showToast("Enter a key", "error");
    return;
  }

  if (!isAlphaNumeric(key)) {
    showToast("Key must be alphabet or numeric only", "error");
    return;
  }

  cache.get(key);
}

/* =======================
   RENDER CACHE
======================= */

function renderCache(activeKey) {
  const container = document.getElementById("cacheDisplay");
  container.innerHTML = "";

  if (!cache) return;

  const items = cache.list.getItems();

  items.forEach((node, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "cache-node";

    const div = document.createElement("div");
    div.className = "cache-item";

    if (index === 0) div.classList.add("active"); // MRU
    if (index === items.length - 1) div.classList.add("lru"); // LRU
    if (node.key === activeKey) div.classList.add("highlight");

    div.innerHTML = `
      <strong>Key:</strong> ${node.key}<br>
      <strong>Value:</strong> ${node.value}
    `;

    wrapper.appendChild(div);

    if (index < items.length - 1) {
      const arrow = document.createElement("div");
      arrow.className = "arrow";
      wrapper.appendChild(arrow);
    }

    container.appendChild(wrapper);
  });
}