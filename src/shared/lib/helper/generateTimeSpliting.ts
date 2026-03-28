export const getHalfHourlyTimeOptions = () => {
  const options: { label: string; value: string }[] = [];

  for (let hour = 8; hour < 17; hour++) {
   
    const hourStr = hour.toString().padStart(2, "0");
    options.push({
      label: `${hourStr}:00`,
      value: `${hourStr}:00`,
    });

 
    options.push({
      label: `${hourStr}:30`,
      value: `${hourStr}:30`,
    });
  }

  return options;
};