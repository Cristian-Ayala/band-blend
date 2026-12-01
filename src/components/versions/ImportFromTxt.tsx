import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import React from "react";
import { SongSection, songSectionTypes } from "../../types/song";

type ImportedSection = Omit<SongSection, "number"> & { number: number | null };

const chordPattern = String.raw`[A-G][#b]?(?:maj|min|m|sus|add|dim|aug|[+°ø-])?\d*(?:[#b]\d+|\([#b]?\d+\))*(?:\/(?:[A-G][#b]?|\d+))?`;
const chordTokenPattern = new RegExp(`^${chordPattern}$`);
const chordLinePattern = new RegExp(`^${chordPattern}(?:\\s+${chordPattern})*$`);
const inlineChordPattern = new RegExp(`\\[${chordPattern}\\]`);
const inlineChordLinePattern = new RegExp(`^(?:\\[${chordPattern}\\]\\s*)+$`);
const sectionAliases = new Map<string, SongSection["type"]>([
  ["verso", "estrofa"],
  ["estribillo", "coro"],
  ["interludio", "instrumental"],
]);

function readHeading(line: string) {
  const bracketed = line.match(/^\[([^[\]]+)\]\s*:?\s*(.*)$/);
  const title = bracketed ? bracketed[1].trim() : line;
  const chords = bracketed?.[2] ?? "";

  if (
    bracketed &&
    (chordTokenPattern.test(title) ||
      (chords && !inlineChordLinePattern.test(chords)))
  ) {
    return null;
  }

  const match = title.match(/^(.+?)\s*(\d+)?(?:\s+final)?:?$/i);
  if (!match) return null;

  const name = match[1].trim().toLowerCase();
  const type =
    sectionAliases.get(name) ??
    songSectionTypes.find(({ code }) => code === name)?.code;
  if (!type && !bracketed) return null;

  return {
    type: type ?? "otro",
    number: match[2] ? Number(match[2]) : null,
    chords,
  } as const;
}

function combineChordsAndLyrics(chordLine: string, lyrics: string): string {
  let offset = 0;
  let content = "";
  for (const match of chordLine.matchAll(/\S+/g)) {
    const position = match.index ?? 0;
    content += lyrics.slice(offset, position) + `[${match[0]}]`;
    offset = position;
  }
  return content + lyrics.slice(offset);
}

function parseSections(text: string): ImportedSection[] {
  const lines = text
    .split(/\r\n?|\n/)
    .map((line) => line.replace(/\\[ \t]*$/, ""));
  const sections: ImportedSection[] = [];
  let heading: ReturnType<typeof readHeading> = null;
  let content: string[] = [];

  function appendSection() {
    while (content[content.length - 1] === "") content.pop();
    if (heading && content.length) {
      sections.push({
        id: String(sections.length + 1),
        type: heading.type,
        number: heading.number,
        content: content.join("\n") + "\n",
      });
    }
  }

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index].trim();
    const nextHeading = readHeading(line);
    if (nextHeading) {
      appendSection();
      heading = nextHeading;
      content = nextHeading.chords ? [nextHeading.chords] : [];
      continue;
    }

    if (!heading || (!line && !content.length)) continue;

    if (chordLinePattern.test(line)) {
      const nextLine = lines[index + 1]?.trim();
      if (
        nextLine &&
        !readHeading(nextLine) &&
        !chordLinePattern.test(nextLine) &&
        !inlineChordPattern.test(nextLine)
      ) {
        content.push(combineChordsAndLyrics(lines[index], lines[index + 1]));
        index++;
      } else {
        content.push(line.replace(/\S+/g, "[$&]"));
      }
    } else {
      content.push(line);
    }
  }

  appendSection();
  return sections;
}

interface ImportFromTxtProps {
  open: boolean;
  onClose: () => void;
  onImportChrodsFromText: (sections: ImportedSection[]) => void;
}

const ImportFromTxt: React.FC<ImportFromTxtProps> = ({
  open,
  onClose,
  onImportChrodsFromText,
}) => {
  const [text, setText] = React.useState("");
  const [importError, setImportError] = React.useState(false);

  const handleImport = () => {
    const sections = parseSections(text);
    if (!sections.length) {
      setImportError(true);
      return;
    }

    setImportError(false);
    setText("");
    onImportChrodsFromText(sections);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Importar desde TXT</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Contenido"
          type="text"
          fullWidth
          multiline
          minRows={6}
          value={text}
          error={importError}
          helperText={
            importError
              ? "Agrega un encabezado como [Coro] seguido de letra o acordes."
              : "Pega el texto con encabezados como [Coro] y acordes como Te doy gl[C]oria."
          }
          onChange={(e) => {
            setText(e.target.value);
            setImportError(false);
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleImport} variant="contained" color="primary">
          Importar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImportFromTxt;
