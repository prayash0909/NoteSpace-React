import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading,
  List,
  ListOrdered,
  Link,
  Table,
  CodeXml,
} from "lucide-react";

interface MarkdownEditorProps {
  content: string;
  onChange: (value: string) => void;
}

export default function MarkdownEditor({
  content,
  onChange,
}: MarkdownEditorProps) {
  const [showPreview, setShowPreview] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wrapSelection = (prefix: string, suffix: string = prefix) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.slice(start, end);
    const placeholder = "text";

    const insertedText = selectedText || placeholder;
    const replacement = `${prefix}${insertedText}${suffix}`;

    const newContent =
      content.slice(0, start) + replacement + content.slice(end);

    onChange(newContent);

    requestAnimationFrame(() => {
      textarea.focus();

      const selectionStart = start + prefix.length;
      const selectionEnd = selectionStart + insertedText.length;

      textarea.setSelectionRange(selectionStart, selectionEnd);
    });
  };

  const formatLine = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const lineStart = content.lastIndexOf("\n", start - 1) + 1;
    const nextNewLine = content.indexOf("\n", end);
    const lineEnd = nextNewLine === -1 ? content.length : nextNewLine;

    const selectedLines = content.slice(lineStart, lineEnd);

    const formattedLines = selectedLines
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");

    const newContent =
      content.slice(0, lineStart) + formattedLines + content.slice(lineEnd);

    onChange(newContent);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + formattedLines.length);
    });
  };

  // Insert code block
  const insertCodeBlock = () => {
    wrapSelection("```\n", "\n```");
  };

  // Insert Markdown table
  const insertTable = () => {
    const table = [
      "| Column 1 | Column 2 |",
      "| --- | --- |",
      "| Data 1 | Data 2 |",
      "| Data 3 | Data 4 |",
    ].join("\n");

    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const newContent = content.slice(0, start) + table + content.slice(end);

    onChange(newContent);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + table.length, start + table.length);
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(event.ctrlKey || event.metaKey)) return;

    const key = event.key.toLowerCase();

    if (key === "b") {
      event.preventDefault();
      wrapSelection("**");
    } else if (key === "i") {
      event.preventDefault();
      wrapSelection("*");
    } else if (key === "u") {
      event.preventDefault();
      wrapSelection("<u>", "</u>");
    }
  };

  return (
    <div className="flex min-h-[500px] flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-700">
        <div>
          <h2 className="font-semibold">Markdown Editor</h2>
          <p className="text-xs text-slate-400">
            Write your thoughts using Markdown
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((previous) => !previous)}
          className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
        >
          {showPreview ? "Hide Preview" : "Show Preview"}
        </button>
      </div>

      {/* Formatting Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-[#191c23]">
        <button
          type="button"
          title="Bold (Ctrl+B)"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => wrapSelection("**")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Bold size={18} />
        </button>

        <button
          type="button"
          title="Italic (Ctrl+I)"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => wrapSelection("*")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Italic size={18} />
        </button>

        <button
          type="button"
          title="Underline (Ctrl+U)"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => wrapSelection("<u>", "</u>")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <span className="font-bold underline">U</span>
        </button>

        <button
          type="button"
          title="Strikethrough"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => wrapSelection("~~")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Strikethrough size={18} />
        </button>

        <button
          type="button"
          title="Inline code"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => wrapSelection("`")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Code size={18} />
        </button>

        <div className="mx-1 h-6 border-l border-slate-300 dark:border-slate-600" />

        <button
          type="button"
          title="Heading"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => formatLine("## ")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Heading size={18} />
        </button>

        <button
          type="button"
          title="Bullet list"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => formatLine("- ")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <List size={18} />
        </button>

        <button
          type="button"
          title="Numbered list"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => formatLine("1. ")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <ListOrdered size={18} />
        </button>

        <button
          type="button"
          title="Insert link"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => wrapSelection("[", "](https://example.com)")}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Link size={18} />
        </button>

        <div className="mx-1 h-6 border-l border-slate-300 dark:border-slate-600" />

        {/* Code Block */}
        <button
          type="button"
          title="Insert code block"
          onMouseDown={(event) => event.preventDefault()}
          onClick={insertCodeBlock}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <CodeXml size={18} />
        </button>

        {/* Table */}
        <button
          type="button"
          title="Insert table"
          onMouseDown={(event) => event.preventDefault()}
          onClick={insertTable}
          className="rounded-lg p-2 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Table size={18} />
        </button>
      </div>

      {/* Editor and Preview */}
      <div
        className={`grid flex-1 gap-5 ${
          showPreview ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
        }`}
      >
        <div className="flex flex-col">
          <label className="mb-2 text-sm font-semibold text-slate-500">
            Markdown
          </label>

          <textarea
            ref={textareaRef}
            value={content}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              "# Start writing...\n\n**Bold text**\n\n- First item\n- Second item"
            }
            className="min-h-[400px] w-full flex-1 resize-y rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm leading-7 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-[#191c23]"
          />
        </div>

        {showPreview && (
          <div className="min-w-0">
            <label className="mb-2 block text-sm font-semibold text-slate-500">
              Live Preview
            </label>

            <div className="prose prose-slate min-h-[400px] max-w-none overflow-auto rounded-xl border border-slate-200 bg-white p-5 dark:prose-invert dark:border-slate-700 dark:bg-[#191c23]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSanitize]}
              >
                {content || "*Your preview will appear here...*"}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
