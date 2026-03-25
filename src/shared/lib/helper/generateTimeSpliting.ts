export const getHalfHourlyTimeOptions = () => {
  const options: { picture: string; value: string }[] = [];

  for (let hour = 8; hour < 17; hour++) {
   
    const hourStr = hour.toString().padStart(2, "0");
    options.push({
      picture: `${hourStr}:00`,
      value: `${hourStr}:00`,
    });

 
    options.push({
      picture: `${hourStr}:30`,
      value: `${hourStr}:30`,
    });
  }

  return options;
};