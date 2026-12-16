/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useEffect, useState } from "react";
import { InputNumber } from "rsuite";
import { FormComponentWrapper, toDraft, toFormNumber } from "../..";
import type { INumberField, TFormNumberField } from "../..";

export interface PFormNumberField extends TFormNumberField {
  /** The unique identifier for the form field. */
  id: string;
  /** The name of the form field. */
  name?: string;
  /** `"integer"` rejects decimal input. Defaults to `"number"`. */
  type?: INumberField["type"];
  /** The current value. Numeric strings are accepted and shown as typed. */
  value?: number | string | null;
  /** Called with the parsed number, or `null` when the input is cleared. */
  onChange?: (value: number | null) => void;
  /** Error text to display when form fails validation. */
  errorText?: string;
}

/** A numeric form input built on RSuite's `InputNumber`. */
export function FormNumberField(props: PFormNumberField) {
  const {
    id,
    type = "number",
    value,
    onChange,
    placeholder,
    readOnly,
    required,
    min,
    max,
    step,
    unit,
    scrollable = false,
  } = props;

  const [draft, setDraft] = useState(() => toDraft(value));

  useEffect(() => {
    setDraft((current) =>
      toFormNumber(current) === toFormNumber(value) ? current : toDraft(value),
    );
  }, [value]);

  const handleChange = (next: string | number | null) => {
    const text = next === null ? "" : String(next);
    if (type === "integer" && text.includes(".")) {
      return;
    }
    setDraft(text);

    const parsed = toFormNumber(text);
    if (parsed !== toFormNumber(value)) {
      onChange?.(parsed);
    }
  };

  return (
    <FormComponentWrapper {...props} value={toFormNumber(value)}>
      <InputNumber
        id={id}
        value={draft}
        onChange={handleChange}
        placeholder={placeholder}
        readOnly={readOnly}
        required={required}
        min={min}
        max={max}
        step={step ?? 1}
        postfix={unit}
        scrollable={scrollable}
      />
    </FormComponentWrapper>
  );
}
