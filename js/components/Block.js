function Block({ block }) {
  if (!block.code) {
    return (
      <section className="block">
        <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />
      </section>
    );
  }
  return <LabBlock block={block} />;
}
