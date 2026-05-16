export const decodeHtml = (html: string) => {
  if (typeof window === "undefined") return html; // SSR safety

  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value
    .replace(/\u00A0/g, " ")   
    .replace(/&nbsp;/g, " ");  
};