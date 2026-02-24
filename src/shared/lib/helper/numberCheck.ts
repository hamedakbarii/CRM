const numberCheck = (
  value: string,
  func: (v: string) => void,
  considerDot = false
) => {
  const isValid = considerDot ? /^[0-9.]*$/.test(value) : /^\d*$/.test(value);

  if (isValid) func(value);
};

export { numberCheck };
