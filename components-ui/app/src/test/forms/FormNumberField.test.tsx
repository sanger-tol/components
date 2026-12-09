/*
SPDX-FileCopyrightText: 2026 Genome Research Ltd.

SPDX-License-Identifier: MIT
*/

import { useState, type ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import { FormNumberField } from "../../tol-ui/src/forms/fields/FormNumberField";
import { toFormNumber } from "../../tol-ui/src/forms/utils/number";

vi.mock("../../tol-ui/src", async () => {
  const { toDraft, toFormNumber } = await import("../../tol-ui/src/forms/utils/number");
  return {
    toDraft,
    toFormNumber,
    FormComponentWrapper: ({ children }: { children: ReactNode }) => (
      <div>{children}</div>
    ),
  };
});

/** Holds the value like a form does, so each change is fed back in. */
function ControlledNumberField(props: {
  onChange: (value: number | null) => void;
}) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <FormNumberField
      id="size"
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange(next);
      }}
    />
  );
}

describe("FormNumberField", () => {
  test("reports numbers and keeps partial input as typed", () => {
    const onChange = vi.fn();
    render(<ControlledNumberField onChange={onChange} />);
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "-" } });
    expect(input).toHaveValue("-");
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "-0." } });
    expect(input).toHaveValue("-0.");
    expect(onChange).toHaveBeenLastCalledWith(-0);

    fireEvent.change(input, { target: { value: "-0.5" } });
    expect(onChange).toHaveBeenLastCalledWith(-0.5);

    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  test("shows zero and numeric strings from stored data", () => {
    const { rerender } = render(<FormNumberField id="size" value={0} />);
    expect(screen.getByRole("textbox")).toHaveValue("0");

    rerender(<FormNumberField id="size" value="733.50" />);
    expect(screen.getByRole("textbox")).toHaveValue("733.50");
  });

  test("integer fields reject decimals", () => {
    const onChange = vi.fn();
    render(
      <FormNumberField
        id="count"
        type="integer"
        value={4}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "4.5" } });
    expect(input).toHaveValue("4");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("clamps to the configured range on blur", () => {
    const onChange = vi.fn();
    render(
      <FormNumberField
        id="lat"
        min={-90}
        max={90}
        value={null}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "95" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(90);
  });
});

test.each([
  [0, 0],
  ["0.75", 0.75],
  ["", null],
  ["  ", null],
  ["abc", null],
  [null, null],
  [undefined, null],
  [Number.NaN, null],
])("toFormNumber(%j) is %j", (value, expected) => {
  expect(toFormNumber(value)).toBe(expected);
});
