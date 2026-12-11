export function submissionBodyToPortableText(
  body: string
) {
  return body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph, index) => ({
      _type: "block",
      _key: `paragraph-${index}`,
      style: "normal",
      markDefs: [],
      children: [
        {
          _type: "span",
          _key: `span-${index}`,
          text: paragraph,
          marks: [],
        },
      ],
    }));
}