import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { TimePicker, TimePickerProps } from "@mui/x-date-pickers/TimePicker";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import { faIR } from "@mui/x-date-pickers/locales";

// @ts-expect-error -- typeError
import "moment/locale/fa";

interface TimePickerUIProps extends TimePickerProps {
  required?: boolean;
  fullWidth?: boolean;
}

export const TimePickerUI = ({
  required,
  fullWidth,
  ...props
}: TimePickerUIProps) => {
  return (
    <LocalizationProvider
      dateAdapter={AdapterMoment}
      localeText={{
        ...faIR.components.MuiLocalizationProvider.defaultProps.localeText,
        okButtonLabel: "تائید",
      }}
    >
      <TimePicker
        {...props}
        ampm={false}
        className="!p-0 !m-0"
        closeOnSelect
        slotProps={{
          textField: {
            className: fullWidth ? "!w-full" : "!w-fit",
            required,
            sx: {
              "& .MuiFormLabel-asterisk": {
                color: "#fb2c36",
              },
              ".MuiPickersSectionList-root": {
                height: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "end",
                margin: 0,
              },
            },
          },
        }}
      />
    </LocalizationProvider>
  );
};
