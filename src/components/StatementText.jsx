/**
 * A gradient statement's sentence (see useStatements). The visible text is split into lines
 * and animated, so screen readers skip it and read one plain copy instead.
 */
export default function StatementText({ className, children }) {
  return (
    <>
      <p className={className} data-statement-text aria-hidden="true">
        {children}
      </p>
      <p className="visually-hidden">{children}</p>
    </>
  )
}
