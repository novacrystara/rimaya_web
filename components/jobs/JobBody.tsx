/**
 * Renders a job description from the small markup used in `content/jobs/`:
 * `## heading`, `### smaller heading`, `- bullet`, `  - nested bullet`,
 * `**bold**`, and an empty line between paragraphs. Nothing else, on purpose —
 * it isn't HTML, so nothing typed in a job can inject any.
 */
export default function JobBody({ text }: { text: string }) {
  return (
    <div className="text-[13px] leading-[1.5] text-[#344054]">
      {text.split(/\n\s*\n/).map((block, i) => {
        const b = block.trim();
        if (b.startsWith("### ")) {
          return <h3 key={i} className="job-heading mb-2 mt-4 text-xl font-medium">{b.slice(4)}</h3>;
        }
        if (b.startsWith("## ")) {
          return <h2 key={i} className="job-heading mb-2 mt-4 text-2xl font-medium">{b.slice(3)}</h2>;
        }
        if (b.startsWith("- ")) {
          return (
            <ul key={i} className="mb-4 list-disc pl-[22px]">
              {block.split("\n").filter((l) => l.trim()).map((line, j) => (
                <li key={j} className={/^\s+- /.test(line) ? "ml-[22px] list-[circle]" : undefined}>
                  <Inline text={line.trim().replace(/^- /, "")} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="mb-4 whitespace-pre-line">
            <Inline text={b} />
          </p>
        );
      })}
    </div>
  );
}

function Inline({ text }: { text: string }) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
