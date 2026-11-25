import type { Option } from "@/lib/listening/schema";
import AnswerInput from "./AnswerInput";
import OptionSelect from "./OptionSelect";

const SPLIT = /(\{\{\d+\}\})/;

/** Renders text with inline blanks for each {{n}}; keeps line breaks. With options, blanks are dropdowns. */
export default function BlankText({ text, options }: { text: string; options?: Option[] }) {
  return (
    <span className="whitespace-pre-line leading-[2.6]">
      {text.split(SPLIT).map((chunk, i) => {
        const m = chunk.match(/^\{\{(\d+)\}\}$/);
        if (!m) return chunk;
        const n = Number(m[1]);
        return options ? <OptionSelect key={i} n={n} options={options} /> : <AnswerInput key={i} n={n} />;
      })}
    </span>
  );
}
