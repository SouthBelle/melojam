function mjIcon(name) {
  return '<svg class="mj-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#mj-i-' + name + '"></use></svg>';
}

function mjIconText(element, name, label, position) {
  element.textContent = label;
  if (!name) return;
  if (position === "after") {
    element.insertAdjacentHTML("beforeend", " " + mjIcon(name));
  } else {
    element.insertAdjacentHTML("afterbegin", mjIcon(name) + " ");
  }
}
