import { useState } from "react";
import { Autocomplete, TextField } from "@mui/material";
import { numberCheck } from "../lib/helper/numberCheck";

// TODO: Extend the default props
interface TagInputProps {
  label?: string;
  type: "string" | "number";
  placeholder?: string;
  value: string[];
  required?: boolean;
  limitTags?: number;
  disabled?: boolean;
  maxLength?: number;
  onChange?: (tags: string[]) => void;
}

export function TagInputUI({
  value,
  type,
  label = "برچسب",
  placeholder = "علمی...",
  required,
  limitTags = 3,
  disabled,
  maxLength,
  onChange,
}: TagInputProps) {
  const [tags, setTags] = useState<string[]>(value);

  const handleChange = (_: React.SyntheticEvent, selectedTags: string[]) => {
    let filteredTags: string[] = selectedTags;
    if (maxLength) {
      filteredTags = selectedTags.filter((tag) => tag.length <= maxLength);
    }
    if (type === "number") {
      filteredTags = filteredTags.reduce((result, tag) => {
        let processedValue = "";
        numberCheck(tag, (validTag) => {
          processedValue = validTag;
        });
        if (processedValue) return result.concat(tag);

        return result;
      }, [] as string[]);
    }

    setTags(filteredTags);

    if (onChange) onChange(filteredTags);
  };

  return (
    <Autocomplete
      disabled={disabled}
      multiple
      size="small"
      options={tags}
      value={tags}
      freeSolo
      autoSelect
      onChange={handleChange}
      limitTags={limitTags}
      renderInput={(params) => (
        <TextField
          {...params}
          required={required}
          label={label}
          inputProps={{
            ...params.inputProps,
            maxLength,
            typeof: "tel",
            inputMode: "numeric",
            pattern: "[0-9]*",
          }}
          placeholder={placeholder}
          value={tags}
          onChange={(v) => v}
        />
      )}
    />
  );
}
