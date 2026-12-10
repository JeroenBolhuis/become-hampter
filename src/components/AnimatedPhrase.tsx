interface AnimatedPhraseProps {
  text: string
  startDelayMs?: number
  stepMs?: number
  className?: string
}

function splitWordsWithOffsets(text: string): Array<{ word: string; offset: number }> {
  const result: Array<{ word: string; offset: number }> = []
  let offset = 0
  for (const word of text.split(' ')) {
    result.push({ word, offset })
    offset += word.length + 1
  }
  return result
}

export function AnimatedPhrase({
  text,
  startDelayMs = 0,
  stepMs = 24,
  className,
}: AnimatedPhraseProps) {
  const words = splitWordsWithOffsets(text)

  return (
    <span aria-hidden="true" className={className}>
      {words.map(({ word, offset }, wordIdx) => (
        <span key={`${word}-${wordIdx}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((char, idx) => (
            <span
              key={idx}
              className="animate-letter-in"
              style={{
                animationDelay: `${startDelayMs + (offset + idx) * stepMs}ms`,
              }}
            >
              {char}
            </span>
          ))}
          {wordIdx < words.length - 1 ? '\u00A0' : null}
        </span>
      ))}
    </span>
  )
}
