'use client';

import { Highlight, themes } from 'prism-react-renderer';

interface Props {
  code: string;
  language?: string;
  title?: string;
}

export default function CodeBlock({ code, language = 'rust', title }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/60 bg-[#0d1117]">
      {title && (
        <div className="flex items-center gap-2 border-b border-border/40 px-4 py-2">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red/60" />
            <span className="h-3 w-3 rounded-full bg-gold/60" />
            <span className="h-3 w-3 rounded-full bg-green/60" />
          </div>
          <span className="ml-2 font-mono text-xs text-gray-500">{title}</span>
        </div>
      )}
      <Highlight theme={themes.nightOwl} code={code.trim()} language={language}>
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className="overflow-x-auto p-4 text-[13px] leading-relaxed"
            style={{ ...style, background: 'transparent' }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                <span className="mr-4 inline-block w-8 select-none text-right text-gray-600">
                  {i + 1}
                </span>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
