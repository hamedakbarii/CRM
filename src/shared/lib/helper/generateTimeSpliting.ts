export const getHalfHourlyTimeOptions = () => {
  const options: { label: string; value: string }[] = [];

  for (let hour = 8; hour <= 16; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const hourStr = hour.toString().padStart(2, "0");
      const minuteStr = minute.toString().padStart(2, "0");

      options.push({
        label: `${hourStr}:${minuteStr}`,
        value: `${hourStr}:${minuteStr}`,
      });
    }
  }

  return options;
};
