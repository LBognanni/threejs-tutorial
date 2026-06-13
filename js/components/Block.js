function Block({ block }) {
  if (!block.code) {
    return (
      <section className="block">
        <div className="prose">{block.content}</div>
      </section>
    );
  }
  return <LabBlock block={block} />;
}
