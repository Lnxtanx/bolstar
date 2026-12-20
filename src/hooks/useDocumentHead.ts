import { useEffect } from "react";

interface DocumentHeadOptions {
  title?: string;
  description?: string;
  robots?: string;
  canonical?: string;
}

const BASE_TITLE = "BolStar";

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function useDocumentHead({
  title,
  description,
  robots,
  canonical,
}: DocumentHeadOptions = {}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${BASE_TITLE}`
      : `${BASE_TITLE} | Speak English at Work in Your Own Language`;
    document.title = fullTitle;
    if (description) {
      setMeta("name", "description", description);
      setMeta("property", "og:description", description);
      setMeta("name", "twitter:description", description);
    }
    if (robots) {
      setMeta("name", "robots", robots);
    }
    if (canonical) {
      setCanonical(canonical);
    }
  }, [title, description, robots, canonical]);
}
