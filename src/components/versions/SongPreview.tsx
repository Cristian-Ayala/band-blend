import React from "react";
import {
  SongSection,
  getSongSectionColor,
  songSectionTypes,
} from "../../types/song";
import ChordLine from "./ChordLine";

interface SongPreviewProps {
  songData: SongSection[];
  showChords: boolean;
}

const sectionTypesHiddenWithoutChords = new Set<SongSection["type"]>([
  "intro",
  "instrumental",
  "solo",
]);

const SongPreview: React.FC<SongPreviewProps> = ({ songData, showChords }) => {
  const visibleSections = showChords
    ? songData
    : songData.filter(
        (section) => !sectionTypesHiddenWithoutChords.has(section.type),
      );

  const processLinesWithChords = (text: string) => {
    return text.split("\n").map((line) => {
      const hasChords = /\[([^\]]+)\]/.test(line);
      return { line, hasChords };
    });
  };

  const getSectionLabel = (type: SongSection["type"]) => {
    return songSectionTypes.find(({ code }) => code === type)?.label ?? "Sección";
  };

  const getSectionNumber = (section: SongSection, index: number) => {
    if (section.number) {
      return section.number;
    }
    return visibleSections.slice(0, index + 1).filter((s) => s.type === section.type)
      .length;
  };

  return (
    <div className="song-preview mt-4 border border-gray-700 rounded-lg p-3 bg-gray-800">
      {visibleSections.map((section, index) => (
        <div
          key={section.id}
          className={`p-3 mb-3 rounded-lg transition-colors duration-200 ${getSongSectionColor(
            section,
          )}`}
        >
          <div className="text-sm font-medium text-gray-400 mb-2">
            {getSectionLabel(section.type)} {getSectionNumber(section, index)}
          </div>

          {section.content.trim() && (
            <div className="text-gray-200 text-sm">
              {processLinesWithChords(section.content).map((lineInfo, idx) => {
                if (lineInfo.hasChords && showChords) {
                  return <ChordLine key={idx} line={lineInfo.line} />;
                } else if (lineInfo.hasChords && !showChords) {
                  return (
                    <div key={idx} className="chord-font whitespace-pre">
                      {lineInfo.line.replace(/\[([^\]]+)\]/g, "")}
                    </div>
                  );
                } else {
                  return (
                    <div key={idx} className="chord-font whitespace-pre">
                      {lineInfo.line.trim() ? lineInfo.line : <br />}
                    </div>
                  );
                }
              })}
            </div>
          )}
        </div>
      ))}

      {visibleSections.length === 0 && (
        <div className="text-center p-4 text-gray-400 text-sm">
          {songData.length === 0
            ? "No hay secciones para mostrar. Agrega una sección para comenzar."
            : "No hay secciones visibles con los acordes ocultos."}
        </div>
      )}
    </div>
  );
};

export default SongPreview;
