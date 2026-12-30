import { Fragment } from 'react';
import { Text, type TextStyle } from 'react-native';

const TOKEN_RE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`)/g;

export type TextSegment = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
};

/**
 * Parses lightweight inline markdown (**bold**, *bold*, _italic_, `code`) and
 * strips raw heading/bullet markers so AI replies never render literal asterisks.
 */
export function parseInlineMarkdown(input: string): TextSegment[] {
  const normalized = input
    .split('\n')
    .map((line) =>
      line
        .replace(/^#{1,6}\s+/, '')
        .replace(/^(\s*)[*-]\s+/, '$1• ')
    )
    .join('\n');

  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of normalized.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      const plain = normalized.slice(lastIndex, start).replace(/\*{1,2}/g, '');
      if (plain) segments.push({ text: plain });
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      segments.push({ text: token.slice(1, -1), bold: true });
    } else if (token.startsWith('_') && token.endsWith('_')) {
      segments.push({ text: token.slice(1, -1), italic: true });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ text: token.slice(1, -1), code: true });
    }

    lastIndex = start + token.length;
  }

  if (lastIndex < normalized.length) {
    const tail = normalized.slice(lastIndex).replace(/\*{1,2}/g, '');
    if (tail) segments.push({ text: tail });
  }

  return segments;
}

export function FormattedAiText({
  text,
  style,
}: {
  text: string;
  style?: TextStyle;
}) {
  const segments = parseInlineMarkdown(text);
  return (
    <Text selectable style={style}>
      {segments.map((seg, idx) => (
        <Fragment key={idx}>
          {seg.bold ? (
            <Text style={{ fontWeight: '700' }}>{seg.text}</Text>
          ) : seg.italic ? (
            <Text style={{ fontStyle: 'italic' }}>{seg.text}</Text>
          ) : seg.code ? (
            <Text style={{ fontWeight: '600' }}>{seg.text}</Text>
          ) : (
            seg.text
          )}
        </Fragment>
      ))}
    </Text>
  );
}
