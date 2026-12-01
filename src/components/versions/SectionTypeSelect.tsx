import React from "react";
import { SongSection, songSectionTypes } from "../../types/song";

interface SectionTypeSelectProps {
  value: SongSection["type"];
  onChange: (value: SongSection["type"]) => void;
}

const SectionTypeSelect: React.FC<SectionTypeSelectProps> = ({
  value,
  onChange,
}) => {
  return (
    <select
      className="px-2 py-1 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
      value={value}
      onChange={(e) => onChange(e.target.value as SongSection["type"])}
    >
      {songSectionTypes.map((type) => (
        <option key={type.code} value={type.code}>
          {type.label}
        </option>
      ))}
    </select>
  );
};

export default SectionTypeSelect;
