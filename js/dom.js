export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, String(value));
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function linkify(text) {
  const fragment = document.createDocumentFragment();
  const source = String(text || "");
  const pattern = /https?:\/\/[^\s<>"]+/g;
  let last = 0;
  let match = pattern.exec(source);
  while (match) {
    if (match.index > last) fragment.append(source.slice(last, match.index));
    let url = match[0];
    let trail = "";
    while (/[),.;]$/.test(url)) {
      trail = url.slice(-1) + trail;
      url = url.slice(0, -1);
    }
    const link = document.createElement("a");
    link.href = url;
    link.textContent = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    fragment.append(link);
    if (trail) fragment.append(trail);
    last = match.index + match[0].length;
    match = pattern.exec(source);
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
}

export function copyBlock(className, text) {
  const node = el("div", { class: className });
  node.append(linkify(text));
  return node;
}
