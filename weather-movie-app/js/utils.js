export const showMessage = (element, text, type = "error") => {
  element.textContent = text;
  element.className = `message ${type}`;
};

export const clearMessage = (element) => {
  element.textContent = "";
  element.className = "message";
};
