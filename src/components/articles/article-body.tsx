import React from "react";
import Markdoc, { type Node } from "@markdoc/markdoc";

/**
 * Renders the article text written in Keystatic (Markdoc) as plain, styled HTML.
 * Styling lives in globals.css under .article-body.
 */
// Markdoc wraps documents in <article> by default; the page already is an <article>,
// so render the document's children directly.
const config = { nodes: { document: { ...Markdoc.nodes.document, render: undefined } } };

export function ArticleBody({ node, lang }: { node: Node; lang: string }) {
  const errors = Markdoc.validate(node, config);
  if (errors.length) console.error("[article] Markdoc validation issues:", errors.map((e) => e.error.message));
  const content = Markdoc.transform(node, config);
  return (
    <div className="article-body" lang={lang}>
      {Markdoc.renderers.react(content, React)}
    </div>
  );
}
