export function JsonLd({ data, id }: { data: unknown; id?: string }) {
  if (!data) return null;
  return (
    <script
      id={id}
      type="application/ld+json"
      // JSON.stringify امن است؛ داده از پایگاه داده و بدون HTML خام تولید می‌شود
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
