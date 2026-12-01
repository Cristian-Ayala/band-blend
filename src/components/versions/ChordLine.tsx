export default function ChordLine({ line }: { line: string }) {
  let chordsLine = "";
  let lyricsLine = "";
  let i = 0;

  while (i < line.length) {
    const end = line[i] === "[" ? line.indexOf("]", i) : -1;
    if (end !== -1) {
      const chord = line.slice(i + 1, end);
      if (chord) {
        const chordColumn = Math.max(
          lyricsLine.length,
          chordsLine.length ? chordsLine.length + 1 : 0,
        );
        chordsLine = chordsLine.padEnd(chordColumn, " ") + chord;
      }
      i = end + 1;
    } else {
      lyricsLine += line[i];
      i++;
    }
  }

  const hasLyrics = lyricsLine.trim().length > 0;
  if (!hasLyrics) {
    chordsLine = line
      .replace(/(\[[^\]]+\])(?=\[[^\]]+\])/g, "$1 ")
      .replace(/\[([^\]]*)\]/g, "$1");
  } else if (chordsLine.length < lyricsLine.length) {
    chordsLine = chordsLine.padEnd(lyricsLine.length, " ");
  } else if (chordsLine.length > lyricsLine.length) {
    lyricsLine = lyricsLine.padEnd(chordsLine.length, " ");
  }

  return (
    <pre
      style={{
        fontFamily: "monospace",
        margin: 0,
        background: "none",
        color: "inherit",
      }}
    >
      <span style={{ color: "#4FC3F7" }}>{chordsLine}</span>
      {hasLyrics && `\n${lyricsLine}`}
    </pre>
  );
}
